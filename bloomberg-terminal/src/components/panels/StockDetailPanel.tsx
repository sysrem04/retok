import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Plus, Star } from 'lucide-react';
import { fetchQuote, DEFAULT_STOCKS } from '../../services/yahoo';
import { LoadingSpinner } from '../common/LoadingSpinner';
import {
  formatPrice, formatPercent, formatMarketCap, formatVolume, getChangeColor,
} from '../../utils/format';
import { useTerminalStore } from '../../store/terminalStore';

export function StockDetailPanel() {
  const { selectedSymbol, setSelectedSymbol, addToWatchlist } = useTerminalStore();

  const { data: quote, isLoading } = useQuery({
    queryKey: ['stock-detail', selectedSymbol],
    queryFn: () => fetchQuote(selectedSymbol),
    refetchInterval: 15000,
    staleTime: 10000,
  });

  const handleSymbolClick = (sym: string) => setSelectedSymbol(sym, 'stock');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Quick select row */}
      <div className="shrink-0 flex gap-0 overflow-x-auto border-b border-[#2a2a2a] bg-[#0d0d0d]">
        {DEFAULT_STOCKS.map(s => (
          <button
            key={s}
            onClick={() => handleSymbolClick(s)}
            className={`px-2 py-1.5 text-[10px] font-bold shrink-0 border-r border-[#1a1a1a] transition-colors cursor-pointer ${
              selectedSymbol === s
                ? 'bg-[#1a1400] text-[#f90]'
                : 'text-[#555] hover:text-[#ccc] hover:bg-[#1a1a1a]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : !quote ? (
        <div className="flex-1 flex items-center justify-center text-[#555] text-[11px] flex-col gap-2">
          <div>No data for <span className="text-[#f90]">{selectedSymbol}</span></div>
          <div className="text-[9px] text-[#333]">Yahoo Finance may be unavailable or symbol not found</div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[#f90] text-[18px] font-black">{quote.symbol}</span>
                <button
                  onClick={() => addToWatchlist({ symbol: quote.symbol, type: 'stock' })}
                  className="text-[#555] hover:text-[#f90] transition-colors cursor-pointer"
                >
                  <Star size={12} />
                </button>
              </div>
              <div className="text-[#888] text-[11px]">{quote.name}</div>
            </div>
            <div className="text-right">
              <div className="text-white text-[22px] font-bold font-mono">{formatPrice(quote.price)}</div>
              <div className="flex items-center gap-1 justify-end">
                {quote.changePercent >= 0 ? <TrendingUp size={12} color="#00d084" /> : <TrendingDown size={12} color="#ff3b3b" />}
                <span className="text-[13px] font-bold" style={{ color: getChangeColor(quote.changePercent) }}>
                  {formatPercent(quote.changePercent)}
                </span>
                <span className="text-[11px]" style={{ color: getChangeColor(quote.change) }}>
                  ({quote.change >= 0 ? '+' : ''}{formatPrice(quote.change)})
                </span>
              </div>
            </div>
          </div>

          {/* Key Stats Grid */}
          <div className="grid grid-cols-2 gap-1">
            {[
              { label: 'OPEN', value: formatPrice(quote.open) },
              { label: 'PREV CLOSE', value: formatPrice(quote.previousClose) },
              { label: 'DAY HIGH', value: formatPrice(quote.high) },
              { label: 'DAY LOW', value: formatPrice(quote.low) },
              { label: 'VOLUME', value: formatVolume(quote.volume) },
              { label: 'MKT CAP', value: formatMarketCap(quote.marketCap || 0) },
            ].map(stat => (
              <div key={stat.label} className="bg-[#0d0d0d] border border-[#1a1a1a] p-1.5">
                <div className="text-[#555] text-[9px] font-bold">{stat.label}</div>
                <div className="text-white text-[11px] font-mono font-bold">{stat.value}</div>
              </div>
            ))}
          </div>

          {/* Day Range Bar */}
          <div className="bg-[#0d0d0d] border border-[#1a1a1a] p-2">
            <div className="text-[#555] text-[9px] font-bold mb-1">52W / DAY RANGE</div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-[#ff3b3b] font-mono">{formatPrice(quote.low)}</span>
              <div className="flex-1 h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#f90] rounded-full"
                  style={{
                    width: quote.high !== quote.low
                      ? `${((quote.price - quote.low) / (quote.high - quote.low)) * 100}%`
                      : '50%',
                  }}
                />
              </div>
              <span className="text-[10px] text-[#00d084] font-mono">{formatPrice(quote.high)}</span>
            </div>
          </div>

          {/* Add to Watchlist */}
          <button
            onClick={() => addToWatchlist({ symbol: quote.symbol, type: 'stock' })}
            className="w-full flex items-center justify-center gap-1 py-1.5 border border-[#333] text-[10px] text-[#888] hover:text-[#f90] hover:border-[#f90] transition-colors cursor-pointer bg-transparent"
          >
            <Plus size={10} />
            Add to Watchlist
          </button>
        </div>
      )}
    </div>
  );
}
