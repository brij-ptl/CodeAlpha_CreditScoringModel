"""Train FinSphere's credit-risk model and save the complete artifact as model.pkl."""

import warnings
from datetime import datetime
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score, precision_score, recall_score, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
from xgboost import XGBClassifier

warnings.filterwarnings("ignore")
MODEL_PATH = Path(__file__).with_name("model.pkl")
RAW_FEATURES = ["age", "monthly_income", "employment_status_encoded", "monthly_expenses", "savings", "investments", "existing_loans", "debt", "loan_amount", "credit_utilization", "payment_history_score", "late_payments", "credit_history_length"]
ENGINEERED_FEATURES = ["debt_to_income_ratio", "savings_to_income_ratio", "loan_burden_ratio", "financial_stability_score", "credit_utilization_pct", "spending_score", "income_consistency_score", "financial_discipline_score"]
ALL_FEATURES = RAW_FEATURES + ENGINEERED_FEATURES


def assign_risk_label(row: pd.Series) -> int:
    score = row["payment_history_score"] / 100 * 25
    score += max(0, 1 - row["credit_utilization"] / 100) * 20
    score += max(0, 1 - row["debt"] / (row["monthly_income"] * 12)) * 15 if row["monthly_income"] > 0 else 0
    score += min(1, row["savings"] / (row["monthly_income"] * 12)) * 10 if row["monthly_income"] > 0 else 0
    score += max(0, 1 - row["late_payments"] / 20) * 10
    score += min(1, row["credit_history_length"] / 240) * 8
    score += 7 if row["employment_status_encoded"] >= 2 else 3.5 if row["employment_status_encoded"] == 1 else 0
    if row["investments"] > 0:
        score += min(1, row["investments"] / (row["monthly_income"] * 6 + 1)) * 5
    return 4 if score >= 78 else 3 if score >= 62 else 2 if score >= 45 else 1 if score >= 28 else 0


def generate_synthetic_data(n_samples: int = 5000, random_state: int = 42) -> pd.DataFrame:
    rng = np.random.RandomState(random_state)
    age = rng.normal(38, 10, n_samples).clip(21, 70).astype(int)
    employment = rng.choice([0, 1, 2, 3], size=n_samples, p=[.05, .05, .65, .25])
    income = rng.lognormal(mean=8.5, sigma=.6, size=n_samples) * np.where(employment == 0, .1, np.where(employment == 1, .5, np.where(employment == 3, 1.2, 1)))
    income = income.clip(500, 50000).round(2)
    expenses = (income * (rng.beta(4, 3, n_samples) * .55 + .4)).round(2)
    surplus = income - expenses
    savings = (surplus * rng.exponential(12, n_samples).clip(0, 60)).clip(0).round(2)
    investments = np.where(rng.random(n_samples) > .4, (income * rng.exponential(6, n_samples)).clip(0, 500000), 0).round(2)
    existing_loans = np.where(rng.random(n_samples) > .3, (income * rng.exponential(12, n_samples)).clip(1000, 500000), 0).round(2)
    debt = (existing_loans * rng.beta(2, 3, n_samples) + income * rng.exponential(2, n_samples) * (rng.random(n_samples) > .5)).clip(0).round(2)
    loan_amount = (income * rng.exponential(6, n_samples)).clip(0, 300000).round(2)
    debt_factor = np.minimum(debt / (income * 12 + 1), 1)
    utilization = (rng.beta(2, 5, n_samples) * 100 + debt_factor * 30).clip(0, 100).round(1)
    payment = (rng.beta(5, 2, n_samples) * 100 - debt_factor * 20).clip(0, 100).astype(int)
    late_payments = (rng.poisson(3, n_samples) + ((100 - payment) / 20).astype(int)).clip(0, 30)
    history = ((age - 18) * rng.uniform(.3, 1., n_samples) * 12).clip(0, 360).astype(int)
    frame = pd.DataFrame({"age": age, "monthly_income": income, "employment_status_encoded": employment, "monthly_expenses": expenses, "savings": savings, "investments": investments, "existing_loans": existing_loans, "debt": debt, "loan_amount": loan_amount, "credit_utilization": utilization, "payment_history_score": payment, "late_payments": late_payments, "credit_history_length": history})
    frame["risk_label"] = frame.apply(assign_risk_label, axis=1)
    return frame


def compute_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    result = df.copy(); annual_income = result["monthly_income"] * 12
    result["debt_to_income_ratio"] = np.where(annual_income > 0, (result["debt"] / annual_income).clip(0, 5), 5.).round(4)
    result["savings_to_income_ratio"] = np.where(result["monthly_income"] > 0, (result["savings"] / result["monthly_income"]).clip(0, 60), 0.).round(4)
    result["loan_burden_ratio"] = np.where(annual_income > 0, (result["existing_loans"] / annual_income).clip(0, 10), 10.).round(4)
    assets, liabilities = result["savings"] + result["investments"], result["debt"] + result["existing_loans"]
    result["financial_stability_score"] = np.minimum(np.where(liabilities > 0, assets / (liabilities + 1), np.minimum(assets / 10000, 5)) * 20, 100).round(2)
    result["credit_utilization_pct"] = result["credit_utilization"].clip(0, 100).round(2)
    result["spending_score"] = np.where(result["monthly_income"] > 0, (result["monthly_expenses"] / result["monthly_income"] * 100).clip(0, 150), 150.).round(2)
    result["income_consistency_score"] = result["employment_status_encoded"].map({0: 10, 1: 50, 2: 100, 3: 70}).fillna(10).astype(float)
    result["financial_discipline_score"] = (result["payment_history_score"] * .5 + np.maximum(0, 25 - result["late_payments"] * 2.5) + np.maximum(0, 25 - (result["spending_score"] - 50) * .5)).clip(0, 100).round(2)
    return result


def get_models() -> dict:
    return {"Logistic Regression": LogisticRegression(max_iter=1000, multi_class="multinomial", solver="lbfgs", random_state=42), "Decision Tree": DecisionTreeClassifier(max_depth=10, min_samples_split=10, random_state=42), "Random Forest": RandomForestClassifier(n_estimators=200, max_depth=15, min_samples_split=5, random_state=42, n_jobs=-1), "XGBoost": XGBClassifier(n_estimators=200, max_depth=8, learning_rate=.1, subsample=.8, colsample_bytree=.8, random_state=42, eval_metric="mlogloss")}


def evaluate_model(model, X_test: np.ndarray, y_test: np.ndarray) -> dict:
    predicted, probabilities = model.predict(X_test), model.predict_proba(X_test)
    try: roc_auc = roc_auc_score(y_test, probabilities, multi_class="ovr", average="weighted")
    except ValueError: roc_auc = 0.
    return {"accuracy": accuracy_score(y_test, predicted), "precision": precision_score(y_test, predicted, average="weighted", zero_division=0), "recall": recall_score(y_test, predicted, average="weighted", zero_division=0), "f1_score": f1_score(y_test, predicted, average="weighted", zero_division=0), "roc_auc": roc_auc, "confusion_matrix": confusion_matrix(y_test, predicted).tolist(), "classification_report": classification_report(y_test, predicted, zero_division=0, output_dict=True)}


def train_and_evaluate(n_samples: int = 5000) -> dict:
    frame = compute_engineered_features(generate_synthetic_data(n_samples))
    X_train, X_test, y_train, y_test = train_test_split(frame[ALL_FEATURES].values, frame["risk_label"].values, test_size=.2, random_state=42, stratify=frame["risk_label"].values)
    scaler = StandardScaler(); X_train, X_test = scaler.fit_transform(X_train), scaler.transform(X_test)
    results = {}
    for name, model in get_models().items():
        model.fit(X_train, y_train); results[name] = {"model": model, "metrics": evaluate_model(model, X_test, y_test)}
    best_name = max(results, key=lambda name: results[name]["metrics"]["roc_auc"])
    best = results[best_name]
    metadata = {"model_name": best_name, "trained_at": datetime.now().isoformat(), "n_samples": n_samples, "n_features": len(ALL_FEATURES), "feature_names": ALL_FEATURES, "metrics": {name: {key: value for key, value in data["metrics"].items() if key != "classification_report"} for name, data in results.items()}, "best_model": best_name, "best_metrics": {key: best["metrics"][key] for key in ("accuracy", "precision", "recall", "f1_score", "roc_auc")}}
    joblib.dump({"model": best["model"], "scaler": scaler, "metadata": metadata}, MODEL_PATH)
    return {"best_model_name": best_name, "best_model": best["model"], "scaler": scaler, "results": {name: data["metrics"] for name, data in results.items()}, "feature_names": ALL_FEATURES}


if __name__ == "__main__":
    result = train_and_evaluate()
    print(f"Training complete. Best model: {result['best_model_name']}")
    print(f"Saved: {MODEL_PATH}")
