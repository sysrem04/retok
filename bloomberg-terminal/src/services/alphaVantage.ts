import axios from 'axios';

// Alpha Vantage free tier (25 req/day)
// Users can provide their own API key via env or settings
const AV_BASE = 'https://www.alphavantage.co/query';

export function getApiKey(): string {
  return localStorage.getItem('av_api_key') || import.meta.env.VITE_ALPHA_VANTAGE_KEY || 'demo';
}

export async function fetchForexRate(fromCurrency: string, toCurrency: string) {
  const apikey = getApiKey();
  try {
    const { data } = await axios.get(AV_BASE, {
      params: {
        function: 'CURRENCY_EXCHANGE_RATE',
        from_currency: fromCurrency,
        to_currency: toCurrency,
        apikey,
      },
    });
    const rate = data?.['Realtime Currency Exchange Rate'];
    if (!rate) return null;
    return {
      from: fromCurrency,
      to: toCurrency,
      rate: parseFloat(rate['5. Exchange Rate']),
      lastRefreshed: rate['6. Last Refreshed'],
      bidPrice: parseFloat(rate['8. Bid Price']),
      askPrice: parseFloat(rate['9. Ask Price']),
    };
  } catch {
    return null;
  }
}

export async function fetchForexRates() {
  const pairs = [
    { from: 'USD', to: 'EUR' },
    { from: 'USD', to: 'GBP' },
    { from: 'USD', to: 'JPY' },
    { from: 'USD', to: 'CHF' },
    { from: 'USD', to: 'CAD' },
    { from: 'USD', to: 'AUD' },
    { from: 'EUR', to: 'GBP' },
    { from: 'GBP', to: 'JPY' },
  ];

  // Only fetch one at a time to avoid rate limits on free tier
  const results = await Promise.allSettled(
    pairs.slice(0, 3).map(p => fetchForexRate(p.from, p.to))
  );
  
  return results
    .filter(r => r.status === 'fulfilled' && r.value !== null)
    .map(r => (r as PromiseFulfilledResult<ReturnType<typeof fetchForexRate> extends Promise<infer U> ? U : never>).value);
}

// Fallback mock forex data when API limit is hit
export const MOCK_FOREX = [
  { from: 'USD', to: 'EUR', rate: 0.9234, change: -0.0012 },
  { from: 'USD', to: 'GBP', rate: 0.7891, change: 0.0023 },
  { from: 'USD', to: 'JPY', rate: 149.32, change: 0.45 },
  { from: 'USD', to: 'CHF', rate: 0.8821, change: -0.0008 },
  { from: 'USD', to: 'CAD', rate: 1.3612, change: 0.0034 },
  { from: 'USD', to: 'AUD', rate: 1.5234, change: 0.0021 },
  { from: 'EUR', to: 'GBP', rate: 0.8546, change: -0.0015 },
  { from: 'GBP', to: 'JPY', rate: 189.23, change: 0.87 },
];
