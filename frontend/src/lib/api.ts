const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function fetchTradingPairs(): Promise<string[]> {
  const res = await fetch(`${BACKEND_URL}/api/binance/pairs`);
  if (!res.ok) {
    throw new Error('Failed to fetch trading pairs');
  }
  const data = await res.json();
  return data.symbols || [];
}
