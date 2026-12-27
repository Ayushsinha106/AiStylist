from passlib.context import CryptContext
from datetime import datetime, timedelta
from jose import jwt, JWTError
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.models.user import User, UserRole
from app.schemas.auth_schemas import TokenData 

SECRET_KEY = "secret-key"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)  



def create_access_token(data: dict):
    to_encode = data.copy()
    to_encode["exp"] = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# --- NEW DEPENDENCIES ---

# This is the standard dependency that checks the token header
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    Decodes the JWT token and fetches the user from the database.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

        # Your auth.py uses "sub" to store the user_id
        user_id_raw = payload.get("sub")
        if user_id_raw is None:
            raise credentials_exception

        try:
            user_id_int = int(user_id_raw)
        except (TypeError, ValueError):
            raise credentials_exception

        # We validate the token data against our TokenData schema
        token_data = TokenData(user_id=str(user_id_raw))

    except JWTError:
        raise credentials_exception

    # Fetch the user from the DB using the integer user_id
    user = db.query(User).filter(User.id == user_id_int).first()
    if user is None:
        raise credentials_exception
    return user


async def get_current_customer(current_user: User = Depends(get_current_user)):
    """
    A dependency that *uses* get_current_user and verifies the
    user's role is 'customer'.
    """
    if current_user.role != UserRole.customer:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Access forbidden: Requires customer role"
        )
    return current_user

async def get_current_retailer(current_user: User = Depends(get_current_user)):
    """
    A dependency that *uses* get_current_user and verifies the
    user's role is 'retailer'.
    """
    if current_user.role != UserRole.retailer:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Access forbidden: Requires retailer role"
        )
    return current_user