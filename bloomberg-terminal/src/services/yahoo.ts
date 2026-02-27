import axios from 'axios';
import type { Quote, OHLCV } from '../types';

// Yahoo Finance v8 (public, no key needed)
const PROXY = 'https://query1.finance.yahoo.com/v8/finance';
const PROXY2 = 'https://query2.finance.yahoo.com/v8/finance';

export async function fetchQuote(symbol: string): Promise<Quote | null> {
  try {
    const { data } = await axios.get(`${PROXY}/quote`, {
      params: { symbols: symbol, fields: 'symbol,shortName,regularMarketPrice,regularMarketChange,regularMarketChangePercent,regularMarketVolume,marketCap,regularMarketDayHigh,regularMarketDayLow,regularMarketOpen,regularMarketPreviousClose' },
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const result = data?.quoteResponse?.result?.[0];
    if (!result) return null;
    return {
      symbol: result.symbol,
      name: result.shortName || result.symbol,
      price: result.regularMarketPrice,
      change: result.regularMarketChange,
      changePercent: result.regularMarketChangePercent,
      volume: result.regularMarketVolume,
      marketCap: result.marketCap,
      high: result.regularMarketDayHigh,
      low: result.regularMarketDayLow,
      open: result.regularMarketOpen,
      previousClose: result.regularMarketPreviousClose,
    };
  } catch {
    return null;
  }
}

export async function fetchMultipleQuotes(symbols: string[]): Promise<Quote[]> {
  if (symbols.length === 0) return [];
  try {
    const { data } = await axios.get(`${PROXY}/quote`, {
      params: { symbols: symbols.join(',') },
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const results = data?.quoteResponse?.result || [];
    return results.map((r: Record<string, unknown>) => ({
      symbol: r.symbol,
      name: r.shortName || r.symbol,
      price: r.regularMarketPrice,
      change: r.regularMarketChange,
      changePercent: r.regularMarketChangePercent,
      volume: r.regularMarketVolume,
      marketCap: r.marketCap,
      high: r.regularMarketDayHigh,
      low: r.regularMarketDayLow,
      open: r.regularMarketOpen,
      previousClose: r.regularMarketPreviousClose,
    }));
  } catch {
    return [];
  }
}

export async function fetchChartData(symbol: string, interval = '1d', range = '1mo'): Promise<OHLCV[]> {
  try {
    const { data } = await axios.get(`${PROXY2}/chart/${symbol}`, {
      params: { interval, range },
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const chart = data?.chart?.result?.[0];
    if (!chart) return [];
    const timestamps: number[] = chart.timestamp || [];
    const ohlcv = chart.indicators?.quote?.[0] || {};
    return timestamps.map((t: number, i: number) => ({
      time: t * 1000,
      open: ohlcv.open?.[i] ?? 0,
      high: ohlcv.high?.[i] ?? 0,
      low: ohlcv.low?.[i] ?? 0,
      close: ohlcv.close?.[i] ?? 0,
      volume: ohlcv.volume?.[i] ?? 0,
    })).filter(c => c.close > 0);
  } catch {
    return [];
  }
}

// Market indices symbols
export const MARKET_INDICES = [
  { symbol: '^GSPC', name: 'S&P 500' },
  { symbol: '^DJI', name: 'DOW' },
  { symbol: '^IXIC', name: 'NASDAQ' },
  { symbol: '^RUT', name: 'RUSSELL 2K' },
  { symbol: '^VIX', name: 'VIX' },
  { symbol: '^TNX', name: '10Y YIELD' },
];

export const DEFAULT_STOCKS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'BRK-B',
  'JPM', 'V', 'UNH', 'XOM', 'JNJ', 'WMT', 'PG', 'MA',
];
