########################
# IMPORTS
########################

import json
import os
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Optional

import joblib
import numpy as np
import pandas as pd

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from jose import JWTError, jwt
from passlib.context import CryptContext

from pydantic import BaseModel, EmailStr, Field

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    create_engine,
    func,
)

from sqlalchemy.orm import (
    Session,
    declarative_base,
    relationship,
    sessionmaker,
)
########################
# CONFIGURATION
########################

APP_NAME = os.getenv("APP_NAME", "FinSphere")
APP_VERSION = os.getenv("APP_VERSION", "1.0.0")
DEBUG = os.getenv("DEBUG", "true").lower() in {"1", "true", "yes", "on"}
BASE_DIR = Path(__file__).resolve().parent
DATABASE_URL = f"sqlite:///{BASE_DIR}/finsphere.db"
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "finsphere-super-secret-key-change-in-production")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
JWT_EXPIRATION_MINUTES = int(os.getenv("JWT_EXPIRATION_MINUTES", "1440"))
CORS_ORIGINS = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001").split(",") if origin.strip()]
MODEL_PATH = Path(__file__).with_name("model.pkl")


########################
# DATABASE
########################

# DATABASE_URL is now defined in CONFIGURATION section

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=DEBUG
)

SessionLocal = sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False
)

Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, autoincrement=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    phone = Column(String(20), nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)
    financial_profiles = relationship("FinancialProfile", back_populates="user", cascade="all, delete-orphan")
    transactions = relationship("Transaction", back_populates="user", cascade="all, delete-orphan")
    loans = relationship("Loan", back_populates="user", cascade="all, delete-orphan")
    credit_history = relationship("CreditHistory", back_populates="user", cascade="all, delete-orphan")
    predictions = relationship("Prediction", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")
    chat_history = relationship("ChatHistory", back_populates="user", cascade="all, delete-orphan")


class FinancialProfile(Base):
    __tablename__ = "financial_profiles"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    age = Column(Integer, nullable=False)
    occupation = Column(String(100), nullable=True)
    employment_status = Column(String(50), nullable=False)
    monthly_income = Column(Float, nullable=False)
    monthly_expenses = Column(Float, nullable=False)
    savings = Column(Float, nullable=False, default=0)
    investments = Column(Float, nullable=False, default=0)
    existing_loans = Column(Float, nullable=False, default=0)
    debt = Column(Float, nullable=False, default=0)
    loan_amount = Column(Float, nullable=True, default=0)
    credit_utilization = Column(Float, nullable=False, default=0)
    payment_history_score = Column(Integer, nullable=False, default=50)
    late_payments = Column(Integer, nullable=False, default=0)
    credit_history_length = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now(), nullable=False)
    user = relationship("User", back_populates="financial_profiles")


class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    type = Column(String(50), nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String(100), nullable=False)
    description = Column(String(500), nullable=True)
    transaction_date = Column(DateTime, nullable=False)
    user = relationship("User", back_populates="transactions")


class Loan(Base):
    __tablename__ = "loans"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    loan_type = Column(String(100), nullable=False)
    principal = Column(Float, nullable=False)
    interest_rate = Column(Float, nullable=False)
    tenure_months = Column(Integer, nullable=False)
    emi = Column(Float, nullable=False)
    status = Column(String(50), nullable=False, default="active")
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=True)
    user = relationship("User", back_populates="loans")


class CreditHistory(Base):
    __tablename__ = "credit_history"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    credit_score = Column(Integer, nullable=False)
    risk_category = Column(String(50), nullable=False)
    approval_probability = Column(Float, nullable=False)
    factors_json = Column(Text, nullable=True)
    recorded_at = Column(DateTime, server_default=func.now(), nullable=False)
    user = relationship("User", back_populates="credit_history")


class Prediction(Base):
    __tablename__ = "predictions"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    predicted_score = Column(Integer, nullable=False)
    risk_category = Column(String(50), nullable=False)
    approval_probability = Column(Float, nullable=False)
    risk_percentage = Column(Float, nullable=False)
    positive_factors_json = Column(Text, nullable=True)
    negative_factors_json = Column(Text, nullable=True)
    feature_importance_json = Column(Text, nullable=True)
    model_used = Column(String(100), nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    user = relationship("User", back_populates="predictions")


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(50), nullable=False, default="info")
    is_read = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    user = relationship("User", back_populates="notifications")


class ChatHistory(Base):
    __tablename__ = "chat_history"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    role = Column(String(20), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, server_default=func.now(), nullable=False)
    user = relationship("User", back_populates="chat_history")


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


########################
# MODEL LOADING
########################

RAW_FEATURES = ["age", "monthly_income", "employment_status_encoded", "monthly_expenses", "savings", "investments", "existing_loans", "debt", "loan_amount", "credit_utilization", "payment_history_score", "late_payments", "credit_history_length"]
ENGINEERED_FEATURES = ["debt_to_income_ratio", "savings_to_income_ratio", "loan_burden_ratio", "financial_stability_score", "credit_utilization_pct", "spending_score", "income_consistency_score", "financial_discipline_score"]
ALL_FEATURES = RAW_FEATURES + ENGINEERED_FEATURES
RISK_LABELS = {0: "High Risk", 1: "Risky", 2: "Fair", 3: "Good", 4: "Excellent"}
SCORE_RANGES = {0: (300, 449), 1: (450, 579), 2: (580, 669), 3: (670, 749), 4: (750, 900)}
FEATURE_DISPLAY_NAMES = {"age": "Age", "monthly_income": "Monthly Income", "employment_status_encoded": "Employment Status", "monthly_expenses": "Monthly Expenses", "savings": "Savings", "investments": "Investments", "existing_loans": "Existing Loans", "debt": "Total Debt", "loan_amount": "Loan Amount", "credit_utilization": "Credit Utilization", "payment_history_score": "Payment History", "late_payments": "Late Payments", "credit_history_length": "Credit History Length", "debt_to_income_ratio": "Debt-to-Income Ratio", "savings_to_income_ratio": "Savings-to-Income Ratio", "loan_burden_ratio": "Loan Burden Ratio", "financial_stability_score": "Financial Stability", "credit_utilization_pct": "Credit Utilization %", "spending_score": "Spending Score", "income_consistency_score": "Income Consistency", "financial_discipline_score": "Financial Discipline"}


class CreditPredictor:
    def __init__(self):
        self.model = self.scaler = self.metadata = None

    def load(self):
        if not MODEL_PATH.exists():
            raise FileNotFoundError(f"Trained model not found at {MODEL_PATH}. Run 'python train_model.py' first.")
        artifact = joblib.load(MODEL_PATH)
        self.model, self.scaler = artifact["model"], artifact["scaler"]
        self.metadata = artifact.get("metadata", {})

    def ensure_loaded(self):
        if self.model is None:
            self.load()

    def predict(self, profile: dict) -> dict:
        self.ensure_loaded()
        row = {feature: profile.get(feature, 0) for feature in RAW_FEATURES}
        features = compute_engineered_features(pd.DataFrame([row]))[ALL_FEATURES].values
        risk_label = int(self.model.predict(self.scaler.transform(features))[0])
        probabilities = self.model.predict_proba(self.scaler.transform(features))[0]
        weighted_score = sum(probability * sum(SCORE_RANGES[index]) / 2 for index, probability in enumerate(probabilities))
        low, high = SCORE_RANGES[risk_label]
        score = int(np.clip(weighted_score, max(300, low - 30), min(900, high + 30)))
        approval = float(np.clip(1 / (1 + np.exp(-(score - 600) / 80)), 0.02, 0.99))
        return {"predicted_score": score, "risk_category": RISK_LABELS[risk_label], "risk_label": risk_label, "approval_probability": round(approval, 4), "risk_percentage": round(float(np.clip((900 - score) / 6, 0, 100)), 2), "class_probabilities": {RISK_LABELS[index]: round(float(probability), 4) for index, probability in enumerate(probabilities)}, "model_used": self.metadata.get("model_name", "Unknown")}


predictor = CreditPredictor()


########################
# UTILITY FUNCTIONS
########################

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()
EMPLOYMENT_STATUS_MAP = {"unemployed": 0, "retired": 1, "employed": 2, "self-employed": 3}


def compute_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    result = df.copy()
    annual_income = result["monthly_income"] * 12
    result["debt_to_income_ratio"] = np.where(annual_income > 0, (result["debt"] / annual_income).clip(0, 5), 5.0).round(4)
    result["savings_to_income_ratio"] = np.where(result["monthly_income"] > 0, (result["savings"] / result["monthly_income"]).clip(0, 60), 0.0).round(4)
    result["loan_burden_ratio"] = np.where(annual_income > 0, (result["existing_loans"] / annual_income).clip(0, 10), 10.0).round(4)
    assets, liabilities = result["savings"] + result["investments"], result["debt"] + result["existing_loans"]
    net_worth_ratio = np.where(liabilities > 0, assets / (liabilities + 1), np.minimum(assets / 10000, 5))
    result["financial_stability_score"] = np.minimum(net_worth_ratio * 20, 100).round(2)
    result["credit_utilization_pct"] = result["credit_utilization"].clip(0, 100).round(2)
    result["spending_score"] = np.where(result["monthly_income"] > 0, (result["monthly_expenses"] / result["monthly_income"] * 100).clip(0, 150), 150.0).round(2)
    result["income_consistency_score"] = result["employment_status_encoded"].map({0: 10, 1: 50, 2: 100, 3: 70}).fillna(10).astype(float)
    result["financial_discipline_score"] = (result["payment_history_score"] * .5 + np.maximum(0, 25 - result["late_payments"] * 2.5) + np.maximum(0, 25 - (result["spending_score"] - 50) * .5)).clip(0, 100).round(2)
    return result


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def create_access_token(user_id: int, email: str) -> str:
    return jwt.encode({"sub": str(user_id), "email": email, "exp": datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRATION_MINUTES)}, JWT_SECRET_KEY, algorithm=JWT_ALGORITHM)


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: Session = Depends(get_db)) -> User:
    try:
        user_id = int(jwt.decode(credentials.credentials, JWT_SECRET_KEY, algorithms=[JWT_ALGORITHM]).get("sub", 0))
    except (JWTError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    if not user.is_active:
        raise HTTPException(status_code=403, detail="User account is deactivated")
    return user


def profile_to_dict(profile: FinancialProfile) -> dict:
    return {"age": profile.age, "monthly_income": profile.monthly_income, "employment_status_encoded": EMPLOYMENT_STATUS_MAP.get(profile.employment_status, 2), "monthly_expenses": profile.monthly_expenses, "savings": profile.savings, "investments": profile.investments, "existing_loans": profile.existing_loans, "debt": profile.debt, "loan_amount": profile.loan_amount or 0, "credit_utilization": profile.credit_utilization, "payment_history_score": profile.payment_history_score, "late_payments": profile.late_payments, "credit_history_length": profile.credit_history_length}


def explain_prediction(profile: dict, risk_label: int) -> dict:
    """Return the original SHAP response shape, falling back cleanly if SHAP is unavailable."""
    try:
        import shap
        predictor.ensure_loaded()
        values = compute_engineered_features(pd.DataFrame([{key: profile.get(key, 0) for key in RAW_FEATURES}]))[ALL_FEATURES].values
        model_type = type(predictor.model).__name__
        input_values = values if model_type in {"RandomForestClassifier", "XGBClassifier", "DecisionTreeClassifier"} else predictor.scaler.transform(values)
        shap_values = shap.TreeExplainer(predictor.model).shap_values(input_values) if model_type in {"RandomForestClassifier", "XGBClassifier", "DecisionTreeClassifier"} else None
        if shap_values is None:
            raise RuntimeError("SHAP explanation unavailable for this model")
        if isinstance(shap_values, list):
            contributions = shap_values[risk_label][0]
        elif shap_values.ndim == 3:
            contributions = shap_values[0, :, risk_label]
        else:
            contributions = shap_values[0]
        items = [{"feature": feature, "display_name": FEATURE_DISPLAY_NAMES[feature], "shap_value": float(contributions[index]), "feature_value": float(values[0][index])} for index, feature in enumerate(ALL_FEATURES)]
        items.sort(key=lambda item: abs(item["shap_value"]), reverse=True)
        total = sum(abs(item["shap_value"]) for item in items) + 1e-10
        positive, negative = [], []
        for item in items:
            factor = {"factor": item["display_name"], "impact": round(abs(item["shap_value"]) / total * 100, 1), "value": item["feature_value"], "raw_shap": round(item["shap_value"], 4)}
            (positive if item["shap_value"] > 0 else negative if item["shap_value"] < 0 else []).append(factor)
        summary = " | ".join(part for part in ["Your score benefits from: " + ", ".join(f"{item['factor']} (+{item['impact']}%)" for item in positive[:3]) if positive else "", "Areas to improve: " + ", ".join(f"{item['factor']} (-{item['impact']}%)" for item in negative[:3]) if negative else ""] if part) or "No significant factors identified."
        return {"positive_factors": positive[:6], "negative_factors": negative[:6], "feature_importance": {item["display_name"]: round(abs(item["shap_value"]) / total, 4) for item in items}, "summary": summary, "all_contributions": items}
    except Exception:
        return {"positive_factors": [], "negative_factors": [], "feature_importance": {}, "summary": "Explanation unavailable."}


def simulate_scenario(base_profile: dict, modifications: dict) -> dict:
    current, modified = predictor.predict(base_profile), predictor.predict({**base_profile, **modifications})
    return {"current": {"score": current["predicted_score"], "risk_category": current["risk_category"], "approval_probability": current["approval_probability"], "risk_percentage": current["risk_percentage"]}, "simulated": {"score": modified["predicted_score"], "risk_category": modified["risk_category"], "approval_probability": modified["approval_probability"], "risk_percentage": modified["risk_percentage"]}, "deltas": {"score": modified["predicted_score"] - current["predicted_score"], "approval_probability": round(modified["approval_probability"] - current["approval_probability"], 4), "risk_percentage": round(modified["risk_percentage"] - current["risk_percentage"], 2), "risk_category_changed": current["risk_category"] != modified["risk_category"]}, "modifications_applied": modifications, "explanation": explain_prediction({**base_profile, **modifications}, modified["risk_label"])}


def run_preset_scenarios(profile: dict) -> list[dict]:
    presets = [("Increase salary by 20%", "What if your monthly income increases by 20%?", {"monthly_income": profile.get("monthly_income", 5000) * 1.2}), ("Pay off 50% of debt", "What if you pay off half of your outstanding debt?", {"debt": profile.get("debt", 0) * .5}), ("Double your savings", "What if you double your current savings?", {"savings": profile.get("savings", 0) * 2}), ("Reduce credit utilization to 20%", "What if you bring your credit utilization down to 20%?", {"credit_utilization": 20.0}), ("Miss 3 more payments", "What if you miss 3 more payments this year?", {"late_payments": profile.get("late_payments", 0) + 3, "payment_history_score": max(0, profile.get("payment_history_score", 50) - 15)}), ("Take a new $25,000 loan", "What if you take a new $25,000 personal loan?", {"existing_loans": profile.get("existing_loans", 0) + 25000, "debt": profile.get("debt", 0) + 25000, "loan_amount": 25000})]
    return [{"name": name, "description": description, "result": simulate_scenario(profile, changes)} for name, description, changes in presets]


def generate_coach_response(message: str, profile: Optional[dict]) -> str:
    if profile is None:
        return "I'd love to help, but I need your financial profile first. Please complete your financial profile in the Settings page, then come back for personalized advice!"
    prediction = predictor.predict(profile)
    text = message.lower()
    if any(term in text for term in ["improve", "increase", "boost", "raise", "better score", "higher score", "fix score"]):
        advice = []
        if profile.get("credit_utilization", 0) > 30: advice.append(f"Reduce your credit utilization from {profile['credit_utilization']:.0f}% to below 30%.")
        if profile.get("late_payments", 0): advice.append(f"Set up automatic payments; you have {profile['late_payments']} late payments on record.")
        if profile.get("savings", 0) / max(profile.get("monthly_income", 1), 1) < 3: advice.append("Build an emergency fund of at least 3–6 months of expenses.")
        if not advice: advice.append("Maintain your strong financial habits and payment record.")
        return f"## Personalized Recommendations\n\nYour current score is **{prediction['predicted_score']}** ({prediction['risk_category']}).\n\n" + "\n\n".join(advice)
    if any(term in text for term in ["afford", "loan", "emi", "mortgage"]):
        amounts = re.findall(r'[₹$]?\s*(\d[\d,]*)', message)
        amount = float(amounts[0].replace(',', '')) if amounts else 25000
        rate, months = .07 / 12, 60
        emi = amount * rate * (1 + rate) ** months / ((1 + rate) ** months - 1)
        total = profile.get("existing_loans", 0) * .02 + emi
        ratio = total / max(profile.get("monthly_income", 0), 1) * 100
        verdict = "Affordable" if ratio <= 40 else "Not recommended"
        return f"## Loan Affordability Analysis\n\n**Loan Amount:** ₹{amount:,.0f}\n**Estimated Monthly EMI:** ₹{emi:,.0f}\n**EMI-to-income ratio:** {ratio:.1f}%\n\n**Verdict: {verdict}.**"
    return f"## Your Financial Health Summary\n\n**Credit Score:** {prediction['predicted_score']} ({prediction['risk_category']})\n**Approval Probability:** {prediction['approval_probability'] * 100:.1f}%\n\nAsk me how to improve your credit score, loan affordability, or credit card management."


########################
# SCHEMAS
########################

class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    full_name: str = Field(..., min_length=2, max_length=255)
    phone: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int; email: str; full_name: str; phone: Optional[str]; is_active: bool; created_at: datetime
    model_config = {"from_attributes": True}

class TokenResponse(BaseModel):
    access_token: str; token_type: str = "bearer"; user: UserResponse

class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=255); phone: Optional[str] = Field(None, max_length=20)

class PasswordChangeRequest(BaseModel):
    current_password: str; new_password: str = Field(..., min_length=8, max_length=128)

class FinancialProfileRequest(BaseModel):
    age: int = Field(..., ge=18, le=100); occupation: Optional[str] = None; employment_status: str = Field(..., pattern="^(employed|self-employed|unemployed|retired)$")
    monthly_income: float = Field(..., ge=0); monthly_expenses: float = Field(..., ge=0); savings: float = Field(0, ge=0); investments: float = Field(0, ge=0); existing_loans: float = Field(0, ge=0); debt: float = Field(0, ge=0); loan_amount: Optional[float] = Field(0, ge=0); credit_utilization: float = Field(0, ge=0, le=100); payment_history_score: int = Field(50, ge=0, le=100); late_payments: int = Field(0, ge=0); credit_history_length: int = Field(0, ge=0)

class FinancialProfileResponse(FinancialProfileRequest):
    id: int; user_id: int; created_at: datetime; updated_at: datetime
    model_config = {"from_attributes": True}

class PredictionResponse(BaseModel):
    predicted_score: int; risk_category: str; approval_probability: float; risk_percentage: float; model_used: str; positive_factors: list[dict]; negative_factors: list[dict]; feature_importance: dict; summary: str; created_at: Optional[datetime] = None
    model_config = {"protected_namespaces": ()}

class CreditHistoryResponse(BaseModel):
    id: int; credit_score: int; risk_category: str; approval_probability: float; recorded_at: datetime
    model_config = {"from_attributes": True}

class SimulatorRequest(BaseModel): modifications: dict[str, float]
class ChatRequest(BaseModel): message: str = Field(..., min_length=1, max_length=2000)
class ChatResponse(BaseModel): role: str = "assistant"; message: str; created_at: Optional[datetime] = None
class NotificationResponse(BaseModel):
    id: int; title: str; message: str; type: str; is_read: bool; created_at: datetime
    model_config = {"from_attributes": True}


########################
# API ROUTES
########################

app = FastAPI(title=APP_NAME, version=APP_VERSION, description="AI-powered credit scoring & financial analytics platform", docs_url="/docs", redoc_url="/redoc")
app.add_middleware(CORSMiddleware, allow_origins=CORS_ORIGINS, allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
async def startup_event():
    Base.metadata.create_all(bind=engine)

@app.get("/", tags=["Health"])
async def root(): return {"app": APP_NAME, "version": APP_VERSION, "status": "running"}
@app.get("/health", tags=["Health"])
async def health_check(): return {"status": "healthy"}

@app.post("/api/auth/signup", response_model=TokenResponse, status_code=status.HTTP_201_CREATED, tags=["Authentication"])
async def signup(request: SignupRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == request.email).first(): raise HTTPException(400, "Email already registered")
    user = User(email=request.email, password_hash=hash_password(request.password), full_name=request.full_name, phone=request.phone)
    db.add(user); db.commit(); db.refresh(user)
    return TokenResponse(access_token=create_access_token(user.id, user.email), user=UserResponse.model_validate(user))

@app.post("/api/auth/login", response_model=TokenResponse, tags=["Authentication"])
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not verify_password(request.password, user.password_hash): raise HTTPException(401, "Invalid email or password")
    if not user.is_active: raise HTTPException(403, "User account is deactivated")
    return TokenResponse(access_token=create_access_token(user.id, user.email), user=UserResponse.model_validate(user))

@app.get("/api/auth/me", response_model=UserResponse, tags=["Authentication"])
async def get_me(user: User = Depends(get_current_user)): return UserResponse.model_validate(user)

@app.put("/api/auth/me", response_model=UserResponse, tags=["Authentication"])
async def update_me(request: UserUpdateRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if request.full_name is not None: user.full_name = request.full_name
    if request.phone is not None: user.phone = request.phone
    db.commit(); db.refresh(user); return UserResponse.model_validate(user)

@app.post("/api/auth/change-password", tags=["Authentication"])
async def change_password(request: PasswordChangeRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if not verify_password(request.current_password, user.password_hash): raise HTTPException(400, "Current password is incorrect")
    user.password_hash = hash_password(request.new_password); db.commit(); return {"message": "Password changed successfully"}

@app.post("/api/credit/profile", response_model=FinancialProfileResponse, tags=["Credit Scoring"])
async def save_profile(request: FinancialProfileRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first(); data = request.model_dump()
    if profile:
        for key, value in data.items(): setattr(profile, key, value)
    else: profile = FinancialProfile(user_id=user.id, **data); db.add(profile)
    db.commit(); db.refresh(profile); return FinancialProfileResponse.model_validate(profile)

@app.get("/api/credit/profile", response_model=FinancialProfileResponse, tags=["Credit Scoring"])
async def get_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first()
    if not profile: raise HTTPException(404, "Financial profile not found. Please create one first.")
    return FinancialProfileResponse.model_validate(profile)

@app.get("/api/credit/predict", response_model=PredictionResponse, tags=["Credit Scoring"])
async def predict_credit_score(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first()
    if not profile: raise HTTPException(404, "Financial profile not found. Create one first.")
    try: result = predictor.predict(profile_to_dict(profile))
    except FileNotFoundError: raise HTTPException(503, "ML model not trained yet. Contact admin.")
    explanation = explain_prediction(profile_to_dict(profile), result["risk_label"])
    db.add(Prediction(user_id=user.id, predicted_score=result["predicted_score"], risk_category=result["risk_category"], approval_probability=result["approval_probability"], risk_percentage=result["risk_percentage"], positive_factors_json=json.dumps(explanation["positive_factors"]), negative_factors_json=json.dumps(explanation["negative_factors"]), feature_importance_json=json.dumps(explanation["feature_importance"]), model_used=result["model_used"]))
    db.add(CreditHistory(user_id=user.id, credit_score=result["predicted_score"], risk_category=result["risk_category"], approval_probability=result["approval_probability"], factors_json=json.dumps(explanation["summary"])))
    db.commit()
    return PredictionResponse(**{key: result[key] for key in ("predicted_score", "risk_category", "approval_probability", "risk_percentage", "model_used")}, **{key: explanation[key] for key in ("positive_factors", "negative_factors", "feature_importance", "summary")})

@app.get("/api/credit/history", response_model=list[CreditHistoryResponse], tags=["Credit Scoring"])
async def credit_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [CreditHistoryResponse.model_validate(row) for row in db.query(CreditHistory).filter(CreditHistory.user_id == user.id).order_by(CreditHistory.recorded_at.desc()).limit(24).all()]

@app.get("/api/credit/latest", tags=["Credit Scoring"])
async def latest_prediction(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(Prediction).filter(Prediction.user_id == user.id).order_by(Prediction.created_at.desc()).first()
    if not item: raise HTTPException(404, "No predictions found. Run a credit check first.")
    return {"predicted_score": item.predicted_score, "risk_category": item.risk_category, "approval_probability": item.approval_probability, "risk_percentage": item.risk_percentage, "model_used": item.model_used, "positive_factors": json.loads(item.positive_factors_json or "[]"), "negative_factors": json.loads(item.negative_factors_json or "[]"), "feature_importance": json.loads(item.feature_importance_json or "{}"), "created_at": item.created_at.isoformat() if item.created_at else None}

@app.get("/api/analytics/dashboard", tags=["Analytics"])
async def dashboard(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first(); latest = db.query(Prediction).filter(Prediction.user_id == user.id).order_by(Prediction.created_at.desc()).first()
    history = db.query(CreditHistory).filter(CreditHistory.user_id == user.id).order_by(CreditHistory.recorded_at.asc()).limit(12).all(); loans = db.query(Loan).filter(Loan.user_id == user.id, Loan.status == "active").all(); transactions = db.query(Transaction).filter(Transaction.user_id == user.id).order_by(Transaction.transaction_date.desc()).limit(10).all()
    return {"profile": {key: getattr(profile, key) for key in ("monthly_income", "monthly_expenses", "savings", "debt", "credit_utilization", "investments")} if profile else None, "credit_score": {"score": latest.predicted_score if latest else None, "risk_category": latest.risk_category if latest else None, "approval_probability": latest.approval_probability if latest else None, "risk_percentage": latest.risk_percentage if latest else None}, "score_history": [{"score": item.credit_score, "category": item.risk_category, "date": item.recorded_at.strftime("%b %Y") if item.recorded_at else ""} for item in history], "active_loans": [{"id": item.id, "type": item.loan_type, "principal": item.principal, "emi": item.emi, "status": item.status, "interest_rate": item.interest_rate} for item in loans], "recent_transactions": [{"id": item.id, "type": item.type, "amount": item.amount, "category": item.category, "date": item.transaction_date.strftime("%Y-%m-%d") if item.transaction_date else ""} for item in transactions]}

@app.get("/api/analytics/trends", tags=["Analytics"])
async def trends(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    items = db.query(Transaction).filter(Transaction.user_id == user.id, Transaction.transaction_date >= datetime.now() - timedelta(days=180)).order_by(Transaction.transaction_date.asc()).all(); monthly = {}
    for item in items:
        key = item.transaction_date.strftime("%b %Y"); monthly.setdefault(key, {"month": key, "income": 0, "expenses": 0})["income" if item.type == "credit" else "expenses"] += item.amount
    return {"trends": [{**item, "income": round(item["income"], 2), "expenses": round(item["expenses"], 2), "savings": round(item["income"] - item["expenses"], 2)} for item in monthly.values()]}

@app.get("/api/analytics/spending", tags=["Analytics"])
async def spending(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Transaction.category, func.sum(Transaction.amount).label("total")).filter(Transaction.user_id == user.id, Transaction.type == "debit", Transaction.transaction_date >= datetime.now() - timedelta(days=90)).group_by(Transaction.category).all(); result = sorted(({"category": row.category, "amount": round(float(row.total), 2)} for row in rows), key=lambda row: row["amount"], reverse=True); return {"spending_breakdown": result}

@app.get("/api/analytics/loans", tags=["Analytics"])
async def loan_distribution(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    result = {}
    for item in db.query(Loan).filter(Loan.user_id == user.id).all():
        entry = result.setdefault(item.loan_type, {"type": item.loan_type, "total": 0, "count": 0, "active": 0}); entry["total"] += item.principal; entry["count"] += 1; entry["active"] += item.status == "active"
    return {"loan_distribution": list(result.values())}

@app.get("/api/analytics/health-index", tags=["Analytics"])
async def health_index(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first()
    if not profile: return {"health_index": 0, "components": {}}
    income = profile.monthly_income or 1; components = {"savings_ratio": min(100, profile.savings / (income * 6) * 100), "debt_ratio": max(0, 100 - profile.debt / (income * 12) * 100), "utilization_score": max(0, 100 - profile.credit_utilization), "payment_score": profile.payment_history_score, "expense_ratio": max(0, 100 - profile.monthly_expenses / income * 100)}; weights = {"savings_ratio": .2, "debt_ratio": .25, "utilization_score": .2, "payment_score": .25, "expense_ratio": .1}; return {"health_index": round(sum(components[key] * weights[key] for key in components), 1), "components": {key: round(value, 1) for key, value in components.items()}}

@app.post("/api/assistant/chat", response_model=ChatResponse, tags=["AI Assistant"])
async def chat(request: ChatRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first(); message = generate_coach_response(request.message, profile_to_dict(profile) if profile else None); db.add_all([ChatHistory(user_id=user.id, role="user", message=request.message), ChatHistory(user_id=user.id, role="assistant", message=message)]); db.commit(); return ChatResponse(role="assistant", message=message)

@app.get("/api/assistant/history", tags=["AI Assistant"])
async def chat_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(ChatHistory).filter(ChatHistory.user_id == user.id).order_by(ChatHistory.created_at.asc()).limit(100).all(); return {"messages": [{"id": item.id, "role": item.role, "message": item.message, "created_at": item.created_at.isoformat() if item.created_at else None} for item in rows]}

@app.delete("/api/assistant/history", tags=["AI Assistant"])
async def clear_chat_history(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(ChatHistory).filter(ChatHistory.user_id == user.id).delete(); db.commit(); return {"message": "Chat history cleared"}

@app.post("/api/simulator/predict", tags=["Simulator"])
async def simulate(request: SimulatorRequest, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first()
    if not profile: raise HTTPException(404, "Financial profile not found.")
    try: return simulate_scenario(profile_to_dict(profile), request.modifications)
    except FileNotFoundError: raise HTTPException(503, "ML model not available.")

@app.get("/api/simulator/presets", tags=["Simulator"])
async def presets(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(FinancialProfile).filter(FinancialProfile.user_id == user.id).first()
    if not profile: raise HTTPException(404, "Financial profile not found.")
    try: return {"scenarios": run_preset_scenarios(profile_to_dict(profile))}
    except FileNotFoundError: raise HTTPException(503, "ML model not available.")

@app.get("/api/notifications/", response_model=list[NotificationResponse], tags=["Notifications"])
async def notifications(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return [NotificationResponse.model_validate(item) for item in db.query(Notification).filter(Notification.user_id == user.id).order_by(Notification.created_at.desc()).limit(50).all()]

@app.get("/api/notifications/unread-count", tags=["Notifications"])
async def unread_count(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {"unread_count": db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read.is_(False)).count()}

@app.put("/api/notifications/{notification_id}/read", tags=["Notifications"])
async def mark_read(notification_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(Notification).filter(Notification.id == notification_id, Notification.user_id == user.id).first()
    if item: item.is_read = True; db.commit()
    return {"message": "Notification marked as read"}

@app.put("/api/notifications/mark-all-read", tags=["Notifications"])
async def mark_all_read(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.query(Notification).filter(Notification.user_id == user.id, Notification.is_read.is_(False)).update({"is_read": True}); db.commit(); return {"message": "All notifications marked as read"}
