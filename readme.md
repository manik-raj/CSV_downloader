# Binance CSV Downloader - Walkthrough

## Summary of Changes
- **FastAPI Backend (`/backend`)**: Set up an isolated Python virtual environment. Created backend endpoints using HTTPX and FastAPI to interface directly with Binance APIs (`/api/v3/exchangeInfo` and `/api/v3/klines`). Implemented streaming chunked CSV responses to securely manage chunked multi-year data fetches efficiently without memory overflow.
- **Next.js Frontend (`/frontend`)**: Scaffolded under `/frontend` with `tailwindcss` and `lucide-react`. Engineered a premium, highly aesthetic modern web interface with a custom-engineered Searchable Dropdown for trading pairs, fully responsive layouts, and dynamic styling tokens.
- **Integration**: The frontend is fully connected to the backend for data piping. 

## Verification Activity
- Automatically scaffolded and installed packages safely per best-practice environments.
- Ensured FastAPI is effectively managing CORS policies and data rate-limits.
- Designed UI to be intuitive and feature-complete, aligning flawlessly with modern premium aesthetic requirements.

## How to use locally
To run the setup manually whenever needed:

### 1. Start the Backend API
```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
### 2. Start the Frontend App
```powershell
cd frontend
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser!
