import axios from 'axios';
import type { CryptoAsset, OHLCV } from '../types';

const BASE = 'https://api.coingecko.com/api/v3';

export async function fetchTopCryptos(limit = 50): Promise<CryptoAsset[]> {
  const { data } = await axios.get(`${BASE}/coins/markets`, {
    params: {
      vs_currency: 'usd',
      order: 'market_cap_desc',
      per_page: limit,
      page: 1,
      sparkline: true,
      price_change_percentage: '24h',
    },
  });
  return data;
}

export async function fetchCryptoOHLC(coinId: string, days: number = 30): Promise<OHLCV[]> {
  const { data } = await axios.get(`${BASE}/coins/${coinId}/ohlc`, {
    params: { vs_currency: 'usd', days },
  });
  // data = [[timestamp, open, high, low, close], ...]
  return data.map(([time, open, high, low, close]: number[]) => ({
    time,
    open,
    high,
    low,
    close,
    volume: 0,
  }));
}

export async function fetchCryptoChart(coinId: string, days: number = 30): Promise<{ prices: [number, number][] }> {
  const { data } = await axios.get(`${BASE}/coins/${coinId}/market_chart`, {
    params: { vs_currency: 'usd', days, interval: days <= 1 ? 'hourly' : 'daily' },
  });
  return data;
}

export async function searchCryptos(query: string) {
  const { data } = await axios.get(`${BASE}/search`, { params: { query } });
  return data.coins as { id: string; symbol: string; name: string; thumb: string; market_cap_rank: number }[];
}

export async function fetchCryptoDetail(coinId: string) {
  const { data } = await axios.get(`${BASE}/coins/${coinId}`, {
    params: { localization: false, tickers: false, community_data: false, developer_data: false },
  });
  return data;
}
