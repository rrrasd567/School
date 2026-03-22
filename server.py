from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr, constr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt

# Setup paths and load environment
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection settings
mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.environ.get('DB_NAME', 'school_db')

# Initialize MongoDB Client
try:
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    print(f"--- DATABASE CONNECTED: {db_name} ---")
except Exception as e:
    print(f"ERROR: Could not connect to MongoDB. Details: {e}")

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT settings
SECRET_KEY = os.environ.get('SECRET_KEY', 'school-management-vivekanand-vidyapeeth-2026')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440 

security = HTTPBearer()

app = FastAPI(title="Vivekanand Vidyapeeth Mahila API")
api_router = APIRouter(prefix="/api")

# ============= MODELS =============

class UserRole:
    ADMIN = "admin"
    TEACHER = "teacher"

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    password: constr(min_length=6, max_length=72)   # password validation
    role: str = UserRole.TEACHER
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    model_config = ConfigDict(from_attributes=True)

class Token(BaseModel):
    access_token: str
    token_type: str
    user: dict

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# ============= AUTH HELPERS =============

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Session expired")

def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != UserRole.ADMIN:
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

def require_teacher(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != UserRole.TEACHER:
        raise HTTPException(status_code=403, detail="Teacher access required")
    return current_user

# ============= ROUTES =============

@api_router.get("/")
async def health_check():
    return {"status": "online", "school": "Vivekanand Vidyapeeth Mahila"}

@api_router.post("/auth/register", response_model=Token)
async def register(user_data: User):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")
    
    user_dict = user_data.model_dump()
    user_dict["password"] = pwd_context.hash(user_data.password)
    await db.users.insert_one(user_dict)
    
    token = create_access_token(data={"sub": user_data.id})
    return {
        "access_token": token, 
        "token_type": "bearer",
        "user": {"id": user_data.id, "name": user_data.name, "email": user_data.email, "role": user_data.role}
    }

@api_router.post("/auth/login", response_model=Token)
async def login(login_data: LoginRequest):
    user = await db.users.find_one({"email": login_data.email})
    if not user or not pwd_context.verify(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token(data={"sub": user["id"]})
    return {
        "access_token": token, 
        "token_type": "bearer",
        "user": {"id": user["id"], "name": user["name"], "email": user["email"], "role": user["role"]}
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["id"], 
        "name": current_user["name"], 
        "email": current_user["email"], 
        "role": current_user["role"]
    }

# Teacher-only dashboard
@api_router.get("/stats/dashboard")
async def get_stats(current_user: dict = Depends(require_teacher)):
    count = await db.students.count_documents({})
    teachers = await db.users.count_documents({"role": UserRole.TEACHER})
    return {"total_students": count, "total_fees_collected": 0, "active_teachers": teachers, "recent_students": []}

# Admin-only endpoint example
@api_router.get("/admin/overview")
async def admin_overview(current_user: dict = Depends(require_admin)):
    users_count = await db.users.count_documents({})
    return {"total_users": users_count, "message": "Admin overview access granted"}

app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)