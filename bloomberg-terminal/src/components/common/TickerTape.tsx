import { useQuery } from '@tanstack/react-query';
import { fetchMultipleQuotes } from '../../services/yahoo';
import { formatPrice, formatPercent } from '../../utils/format';

const TAPE_SYMBOLS = ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'TSLA', 'META', 'AMZN', 'SPY', 'QQQ', 'BTC-USD', 'ETH-USD'];

export function TickerTape() {
  const { data: quotes = [] } = useQuery({
    queryKey: ['ticker-tape'],
    queryFn: () => fetchMultipleQuotes(TAPE_SYMBOLS),
    refetchInterval: 30000,
    staleTime: 25000,
  });

  const tickers = quotes.length > 0 ? quotes : TAPE_SYMBOLS.map(s => ({
    symbol: s, name: s, price: 0, change: 0, changePercent: 0,
    volume: 0, high: 0, low: 0, open: 0, previousClose: 0,
  }));

  // Duplicate for seamless loop
  const doubled = [...tickers, ...tickers];

  return (
    <div className="h-7 bg-[#0f0f0f] border-b border-[#2a2a2a] overflow-hidden flex items-center">
      <div className="flex gap-0 animate-[scroll_40s_linear_infinite] whitespace-nowrap">
        {doubled.map((q, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-3 border-r border-[#222] text-[10px]">
            <span className="text-[#ccc] font-bold">{q.symbol}</span>
            <span className="text-white">{q.price > 0 ? formatPrice(q.price) : '—'}</span>
            <span className={q.changePercent >= 0 ? 'text-up' : 'text-down'}>
              {q.price > 0 ? formatPercent(q.changePercent) : ''}
            </span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
