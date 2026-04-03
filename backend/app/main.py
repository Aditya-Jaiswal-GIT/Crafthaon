import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .api.v1.routes import router

# load .env for development convenience
load_dotenv()

# create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Crafthaon × PlanSphere API")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:5174").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# include API router (this registers /v1/* routes)
app.include_router(router)

@app.get("/health")
def health_check():
    return {"message": "PlanSphere API running"}
