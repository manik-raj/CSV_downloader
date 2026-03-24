from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import binance

app = FastAPI(
    title="Binance CSV Downloader API",
    description="API for fetching and streaming historical klines from Binance Spot.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(binance.router, prefix="/api/binance", tags=["Binance"])

@app.get("/")
def root():
    return {"message": "Welcome to the Binance CSV Downloader API"}
