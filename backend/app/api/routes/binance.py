import httpx
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from datetime import datetime
import asyncio

router = APIRouter()
BINANCE_API_URL = "https://api.binance.com/api/v3"

@router.get("/pairs")
async def get_trading_pairs():
    """
    Fetch all currently trading spot symbols from Binance.
    """
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(f"{BINANCE_API_URL}/exchangeInfo")
            response.raise_for_status()
            data = response.json()
            symbols = [
                symbol["symbol"] for symbol in data.get("symbols", [])
                if symbol["status"] == "TRADING"
            ]
            return {"symbols": symbols}
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to fetch pairs from Binance: {str(e)}")

async def fetch_klines(client: httpx.AsyncClient, symbol: str, interval: str, start_time: int, end_time: int, limit: int = 1000):
    params = {
        "symbol": symbol,
        "interval": interval,
        "startTime": start_time,
        "endTime": end_time,
        "limit": limit
    }
    response = await client.get(f"{BINANCE_API_URL}/klines", params=params)
    response.raise_for_status()
    return response.json()

@router.get("/download")
async def download_csv(
    symbol: str = Query(..., description="Trading pair like BTCUSDT"),
    interval: str = Query(..., description="Candle interval like 1d, 1h, 1m"),
    start_date: str = Query(None, description="Start date in YYYY-MM-DD format"),
    end_date: str = Query(None, description="End date in YYYY-MM-DD format")
):
    """
    Stream a CSV of trading data directly to the user.
    """
    
    start_time_ms = None
    end_time_ms = None
    
    if start_date:
        try:
            dt = datetime.strptime(start_date, "%Y-%m-%d")
            start_time_ms = int(dt.timestamp() * 1000)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid start_date format. Use YYYY-MM-DD.")
            
    if end_date:
        try:
            dt = datetime.strptime(end_date, "%Y-%m-%d")
            dt = dt.replace(hour=23, minute=59, second=59)
            end_time_ms = int(dt.timestamp() * 1000)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid end_date format. Use YYYY-MM-DD.")

    if not end_time_ms:
        end_time_ms = int(datetime.now().timestamp() * 1000)

    if not start_time_ms:
        dt = datetime.strptime("2017-08-01", "%Y-%m-%d")
        start_time_ms = int(dt.timestamp() * 1000)

    async def iterfile():
        yield "Date,Open,High,Low,Close,Volume\n"

        current_start = start_time_ms
        async with httpx.AsyncClient() as client:
            while current_start < end_time_ms:
                try:
                    data = await fetch_klines(client, symbol, interval, current_start, end_time_ms)
                    if not data:
                        break
                    
                    for row in data:
                        open_time = row[0]
                        readable_date = datetime.fromtimestamp(open_time/1000.0).strftime('%Y-%m-%d %H:%M:%S')
                        
                        csv_line = f"{readable_date},{row[1]},{row[2]},{row[3]},{row[4]},{row[5]}\n"
                        yield csv_line
                        
                    last_candle_time = data[-1][0]
                    
                    if current_start == last_candle_time + 1:
                        break
                        
                    current_start = last_candle_time + 1
                    
                    await asyncio.sleep(0.05)
                
                except httpx.HTTPStatusError as e:
                    yield f"Error fetching data: {str(e)}\n"
                    break
                except Exception as e:
                    yield f"Unexpected error: {str(e)}\n"
                    break

    filename = f"{symbol}_{interval}_data.csv"
    
    return StreamingResponse(
        iterfile(),
        media_type="text/csv",
        headers={
            "Content-Disposition": f"attachment; filename={filename}"
        }
    )
