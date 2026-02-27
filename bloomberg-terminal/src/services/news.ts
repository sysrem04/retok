import type { NewsItem } from '../types';

// Mock financial news data (replace with NewsAPI/Finnhub when you have a key)
const MOCK_NEWS: NewsItem[] = [
  {
    id: '1',
    title: 'Fed Signals Cautious Approach to Rate Cuts Amid Persistent Inflation',
    summary: 'Federal Reserve officials indicated they remain data-dependent as core inflation stays above the 2% target, pushing back expectations for rate cuts to later in the year.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    category: 'MACRO',
    sentiment: 'negative',
  },
  {
    id: '2',
    title: 'NVIDIA Posts Record Revenue, AI Chip Demand Shows No Signs of Slowing',
    summary: 'NVIDIA reported quarterly revenue of $22.1B, surpassing analyst estimates by 8%, driven by insatiable demand for H100 and upcoming H200 AI accelerators from hyperscalers.',
    source: 'Bloomberg',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    category: 'TECH',
    sentiment: 'positive',
  },
  {
    id: '3',
    title: 'Bitcoin Breaks $70,000 as Institutional Flows Accelerate via ETFs',
    summary: 'Bitcoin surged past the $70,000 milestone for the first time this cycle as spot Bitcoin ETFs recorded their highest single-day inflows of $1.2B, led by BlackRock\'s IBIT.',
    source: 'CoinDesk',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    category: 'CRYPTO',
    sentiment: 'positive',
  },
  {
    id: '4',
    title: 'Apple Explores Satellite-Based Financial Services in Emerging Markets',
    summary: 'Apple is reportedly in talks with satellite operators to extend Apple Pay and financial services to regions with limited internet infrastructure, targeting 2B unbanked consumers.',
    source: 'FT',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    category: 'TECH',
    sentiment: 'positive',
  },
  {
    id: '5',
    title: 'Oil Prices Slip as OPEC+ Output Cut Compliance Comes Into Question',
    summary: 'Brent crude fell 1.4% on reports that several OPEC+ members are producing above their agreed quotas, raising concerns about the cartel\'s ability to maintain supply discipline.',
    source: 'WSJ',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    category: 'ENERGY',
    sentiment: 'negative',
  },
  {
    id: '6',
    title: 'JPMorgan Upgrades European Banks, Citing Sustained Net Interest Margins',
    summary: 'JPMorgan analysts raised their outlook on European banking sector to overweight, arguing that high-for-longer rate environment will sustain profitability beyond consensus expectations.',
    source: 'JPMorgan Research',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    category: 'FINANCE',
    sentiment: 'positive',
  },
  {
    id: '7',
    title: 'China Manufacturing PMI Contracts for Second Consecutive Month',
    summary: 'China\'s official manufacturing PMI fell to 49.1, below the 50-point expansion threshold for the second straight month, signaling continued weakness in the world\'s second-largest economy.',
    source: 'NBS',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    category: 'MACRO',
    sentiment: 'negative',
  },
  {
    id: '8',
    title: 'Microsoft Azure Growth Reaccelerates to 29%, Beating AI Investment Thesis',
    summary: 'Azure cloud revenue grew 29% year-over-year in Q3, beating estimates of 26% as Microsoft\'s $10B AI infrastructure investments begin to show returns through Copilot enterprise adoption.',
    source: 'CNBC',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    category: 'TECH',
    sentiment: 'positive',
  },
  {
    id: '9',
    title: 'Treasury Yield Curve Steepens as 10Y Approaches 4.8%',
    summary: 'The 10-year Treasury yield climbed to 4.78%, widening the spread with the 2-year to its highest level since 2021, as markets reassess the pace of Fed rate reductions.',
    source: 'Reuters',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    category: 'RATES',
    sentiment: 'neutral',
  },
  {
    id: '10',
    title: 'Ethereum ETF Approval Seen as Likely by Mid-Year, Analysts Say',
    summary: 'Multiple asset management firms say SEC approval of spot Ethereum ETFs is increasingly likely by Q2, which could unlock an additional $10-15B in institutional inflows.',
    source: 'The Block',
    url: '#',
    publishedAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
    category: 'CRYPTO',
    sentiment: 'positive',
  },
];

export async function fetchNews(category?: string): Promise<NewsItem[]> {
  // Simulate API delay
  await new Promise(r => setTimeout(r, 200));
  if (category && category !== 'ALL') {
    return MOCK_NEWS.filter(n => n.category === category);
  }
  return MOCK_NEWS;
}

export const NEWS_CATEGORIES = ['ALL', 'MACRO', 'TECH', 'CRYPTO', 'FINANCE', 'ENERGY', 'RATES'];
