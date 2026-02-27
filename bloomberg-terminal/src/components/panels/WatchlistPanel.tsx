import { useQuery } from '@tanstack/react-query';
import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { useTerminalStore } from '../../store/terminalStore';
import { fetchMultipleQuotes } from '../../services/yahoo';
import { fetchTopCryptos } from '../../services/coingecko';
import { PanelHeader } from '../common/PanelHeader';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { formatPrice, formatPercent, getChangeColor } from '../../utils/format';

export function WatchlistPanel() {
  const { watchlist, removeFromWatchlist, setSelectedSymbol, setActivePanel } = useTerminalStore();

  const stockSymbols = watchlist.filter(w => w.type === 'stock').map(w => w.symbol);
  const cryptoIds = watchlist.filter(w => w.type === 'crypto').map(w => w.symbol);

  const { data: stockQuotes = [], isLoading: loadingStocks } = useQuery({
    queryKey: ['watchlist-stocks', stockSymbols.join(',')],
    queryFn: () => fetchMultipleQuotes(stockSymbols),
    enabled: stockSymbols.length > 0,
    refetchInterval: 15000,
  });

  const { data: allCryptos = [], isLoading: loadingCrypto } = useQuery({
    queryKey: ['watchlist-crypto'],
    queryFn: () => fetchTopCryptos(100),
    enabled: cryptoIds.length > 0,
    refetchInterval: 60000,
  });

  const cryptoQuotes = allCryptos.filter(c => cryptoIds.includes(c.id));
  const isLoading = loadingStocks || loadingCrypto;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <PanelHeader title={`Watchlist (${watchlist.length})`} subtitle="LIVE PRICES" />

      {isLoading && watchlist.length > 0 ? (
        <LoadingSpinner />
      ) : watchlist.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-[#444] text-[11px] flex-col gap-2">
          <div className="text-[#333] text-[32px]">★</div>
          <div>Your watchlist is empty</div>
          <div className="text-[9px] text-[#333]">Click the star icon on any asset to add it here</div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {/* Stocks */}
          {stockQuotes.length > 0 && (
            <>
              <div className="px-2 py-1 text-[9px] text-[#555] font-bold bg-[#0d0d0d] border-b border-[#1a1a1a]">
                EQUITIES ({stockQuotes.length})
              </div>
              {stockQuotes.map(q => (
                <div
                  key={q.symbol}
                  className="flex items-center gap-2 px-2 py-2 border-b border-[#1a1a1a] hover:bg-[#1a1a1a] cursor-pointer group transition-colors"
                  onClick={() => { setSelectedSymbol(q.symbol, 'stock'); setActivePanel('stocks'); }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      {q.changePercent >= 0
                        ? <TrendingUp size={9} color="#00d084" />
                        : <TrendingDown size={9} color="#ff3b3b" />}
                      <span className="text-[#f90] text-[11px] font-bold">{q.symbol}</span>
                    </div>
                    <div className="text-[#555] text-[9px] truncate">{q.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-[11px] font-mono font-bold">{formatPrice(q.price)}</div>
                    <div className="text-[10px] font-bold" style={{ color: getChangeColor(q.changePercent) }}>
                      {formatPercent(q.changePercent)}
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); removeFromWatchlist(q.symbol); }}
                    className="opacity-0 group-hover:opacity-100 text-[#444] hover:text-[#ff3b3b] transition-all cursor-pointer"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </>
          )}

          {/* Stocks without quotes */}
          {stockSymbols.filter(s => !stockQuotes.find(q => q.symbol === s)).map(sym => (
            <div key={sym} className="flex items-center gap-2 px-2 py-2 border-b border-[#1a1a1a] group">
              <div className="flex-1">
                <span className="text-[#f90] text-[11px] font-bold">{sym}</span>
                <div className="text-[#333] text-[9px]">Loading...</div>
              </div>
              <button
                onClick={() => removeFromWatchlist(sym)}
                className="opacity-0 group-hover:opacity-100 text-[#444] hover:text-[#ff3b3b] transition-all cursor-pointer"
              >
                <X size={11} />
              </button>
            </div>
          ))}

          {/* Crypto */}
          {cryptoQuotes.length > 0 && (
            <>
              <div className="px-2 py-1 text-[9px] text-[#555] font-bold bg-[#0d0d0d] border-b border-[#1a1a1a]">
                CRYPTO ({cryptoQuotes.length})
              </div>
              {cryptoQuotes.map(c => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 px-2 py-2 border-b border-[#1a1a1a] hover:bg-[#1a1a1a] cursor-pointer group transition-colors"
                  onClick={() => { setSelectedSymbol(c.id, 'crypto'); setActivePanel('crypto'); }}
                >
                  <div className="flex items-center gap-1.5 flex-1 min-w-0">
                    <img src={c.image} alt="" className="w-5 h-5 rounded-full shrink-0" onError={e => (e.currentTarget.style.display = 'none')} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        {c.price_change_percentage_24h >= 0
                          ? <TrendingUp size={9} color="#00d084" />
                          : <TrendingDown size={9} color="#ff3b3b" />}
                        <span className="text-[#f90] text-[11px] font-bold">{c.symbol.toUpperCase()}</span>
                      </div>
                      <div className="text-[#555] text-[9px] truncate">{c.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white text-[11px] font-mono font-bold">
                      ${c.current_price >= 1000
                        ? c.current_price.toLocaleString('en-US', { maximumFractionDigits: 0 })
                        : formatPrice(c.current_price)}
                    </div>
                    <div className="text-[10px] font-bold" style={{ color: getChangeColor(c.price_change_percentage_24h) }}>
                      {formatPercent(c.price_change_percentage_24h)}
                    </div>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); removeFromWatchlist(c.id); }}
                    className="opacity-0 group-hover:opacity-100 text-[#444] hover:text-[#ff3b3b] transition-all cursor-pointer"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </>
          )}

          {/* Crypto without quotes */}
          {cryptoIds.filter(id => !cryptoQuotes.find(c => c.id === id)).map(id => (
            <div key={id} className="flex items-center gap-2 px-2 py-2 border-b border-[#1a1a1a] group">
              <div className="flex-1">
                <span className="text-[#f90] text-[11px] font-bold">{id}</span>
                <div className="text-[#333] text-[9px]">Loading...</div>
              </div>
              <button
                onClick={() => removeFromWatchlist(id)}
                className="opacity-0 group-hover:opacity-100 text-[#444] hover:text-[#ff3b3b] transition-all cursor-pointer"
              >
                <X size={11} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
