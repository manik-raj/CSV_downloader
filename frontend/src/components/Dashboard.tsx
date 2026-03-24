"use client";

import { useState, useEffect, useRef } from "react";
import { fetchTradingPairs } from "@/lib/api";
import { Search, ChevronDown, Download, Calendar, Activity, AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

const INTERVALS = [
  { label: "1 Minute", value: "1m" },
  { label: "5 Minutes", value: "5m" },
  { label: "15 Minutes", value: "15m" },
  { label: "30 Minutes", value: "30m" },
  { label: "1 Hour", value: "1h" },
  { label: "2 Hours", value: "2h" },
  { label: "4 Hours", value: "4h" },
  { label: "1 Day", value: "1d" },
  { label: "1 Week", value: "1w" },
  { label: "1 Month", value: "1M" },
];

export default function Dashboard() {
  const [pairs, setPairs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedPair, setSelectedPair] = useState<string>("BTCUSDT");
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [interval, setInterval] = useState("1d");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function loadPairs() {
      try {
        const data = await fetchTradingPairs();
        setPairs(data);
        if (!data.includes("BTCUSDT") && data.length > 0) setSelectedPair(data[0]);
      } catch (err) {
        setError("Network Error: Make sure backend is running.");
      } finally {
        setLoading(false);
      }
    }
    loadPairs();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredPairs = pairs.filter((p) => p.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleDownload = () => {
    const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
    let url = `${BACKEND_URL}/api/binance/download?symbol=${selectedPair}&interval=${interval}`;
    if (startDate) url += `&start_date=${startDate}`;
    if (endDate) url += `&end_date=${endDate}`;
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-slate-200 flex flex-col justify-center p-6 md:p-12 font-sans selection:bg-blue-500/30">
      <div className="w-full max-w-5xl mx-auto space-y-6">
        
        {/* Header */}
        <header className="flex items-center gap-6 mb-2">
          <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 shadow-[0_0_30px_-5px_rgba(59,130,246,0.2)]">
            <Activity className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-sm">
              Binance <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Explorer</span>
            </h1>
            <p className="text-slate-400 text-lg font-medium mt-1">
              Instantly download high-quality historical candlestick CSV data. 
            </p>
          </div>
        </header>

        {error && (
          <div className="p-4 bg-red-950/50 border border-red-500/30 text-red-400 rounded-xl flex items-center gap-3 shadow-lg">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Main Card */}
        <div className="bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-visible">
          {/* Subtle gradient background element */}
          <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 relative z-10">
            
            {/* Pair Dropdown */}
            <div className="space-y-2 z-50">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Trading Pair</label>
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="w-full flex items-center justify-between p-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-600 focus:border-blue-500 transition-all text-left shadow-inner"
                >
                  <span className="text-base font-bold text-white tracking-wide">
                    {loading ? "Loading pairs..." : selectedPair}
                  </span>
                  <ChevronDown className={cn("w-5 h-5 text-slate-500 transition-transform duration-300", dropdownOpen && "rotate-180")} />
                </button>

                {dropdownOpen && (
                  <div className="absolute z-50 w-full mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-3 border-b border-slate-700 flex items-center gap-2 bg-slate-900">
                      <Search className="w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search pairs (e.g., ETHUSDT)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-transparent border-none text-white focus:outline-none focus:ring-0 placeholder-slate-500 font-medium text-sm"
                        autoFocus
                      />
                    </div>
                    <ul className="max-h-60 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-600">
                      {filteredPairs.length > 0 ? (
                        filteredPairs.map((pair) => (
                          <li key={pair}>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPair(pair);
                                setDropdownOpen(false);
                                setSearchQuery("");
                              }}
                              className={cn(
                                "w-full text-left p-2.5 rounded-lg hover:bg-slate-700 transition-colors text-sm font-semibold",
                                selectedPair === pair ? "bg-blue-500/20 text-blue-400" : "text-slate-300"
                              )}
                            >
                              {pair}
                            </button>
                          </li>
                        ))
                      ) : (
                        <li className="p-4 text-center text-slate-500 font-medium">No pairs found</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Interval Selection */}
            <div className="space-y-2 z-40">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Candle Size</label>
              <div className="relative group">
                <select
                  value={interval}
                  onChange={(e) => setInterval(e.target.value)}
                  className="w-full appearance-none p-4 pl-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-base font-bold text-white hover:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-inner [color-scheme:dark]"
                >
                  {INTERVALS.map((int) => (
                    <option key={int.value} value={int.value}>
                      {int.label} ({int.value})
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500 group-hover:text-slate-400 transition-colors">
                  <ChevronDown className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* From Date */}
            <div className="space-y-2 z-30">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-base text-white hover:border-slate-600 transition-colors focus:outline-none focus:border-blue-500 shadow-inner [color-scheme:dark] block"
              />
            </div>

            {/* To Date */}
            <div className="space-y-2 z-30">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">To Date (Optional)</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-base text-white hover:border-slate-600 transition-colors focus:outline-none focus:border-blue-500 shadow-inner [color-scheme:dark] block"
              />
            </div>
            
            {/* Warning Message spanning 2 columns safely */}
            <div className="col-span-1 md:col-span-2">
              <p className="text-sm text-slate-400 bg-slate-950/50 p-4 rounded-xl border border-slate-800/80 leading-relaxed font-medium mt-2">
                Leave dates empty to download the entire available trading history. 
                <span className="text-amber-500/90 ml-1 block mt-1 sm:inline sm:mt-0">Warning: Requesting years of 1-minute candles will take a significant amount of time to fetch.</span>
              </p>
            </div>
            
          </div>

          {/* Action Area */}
          <div className="mt-8 pt-6 border-t border-slate-800/50 relative z-10">
            <button
              onClick={handleDownload}
              disabled={loading}
              className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl font-bold text-lg shadow-[0_4px_14px_0_rgba(37,99,235,0.39)] hover:shadow-[0_6px_20px_rgba(37,99,235,0.23)] hover:-translate-y-0.5 transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Download className="w-5 h-5" />
              {loading ? "Connecting to Backend..." : "Download CSV Data"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
