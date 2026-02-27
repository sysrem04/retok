import { ChartPanel } from './ChartPanel';
import { StockDetailPanel } from './StockDetailPanel';
import { NewsPanel } from './NewsPanel';
import { DEFAULT_STOCKS } from '../../services/yahoo';
import { useTerminalStore } from '../../store/terminalStore';
import { useQuery } from '@tanstack/react-query';
import { fetchMultipleQuotes } from '../../services/yahoo';
import { formatPrice, formatPercent, getChangeColor } from '../../utils/format';
import { PanelHeader } from '../common/PanelHeader';

export function StocksView() {
  const { setSelectedSymbol, selectedSymbol } = useTerminalStore();

  const { data: allStocks = [] } = useQuery({
    queryKey: ['all-stocks'],
    queryFn: () => fetchMultipleQuotes(DEFAULT_STOCKS),
    refetchInterval: 30000,
  });

  return (
    <div className="flex h-full overflow-hidden gap-0">
      {/* Left: Stock List */}
      <div className="w-48 flex flex-col overflow-hidden border-r border-[#2a2a2a] shrink-0">
        <PanelHeader title="Equities" subtitle="US Markets" />
        <div className="flex-1 overflow-y-auto">
          {allStocks.map(q => (
            <div
              key={q.symbol}
              onClick={() => setSelectedSymbol(q.symbol, 'stock')}
              className={`flex items-center justify-between px-2 py-1.5 border-b border-[#1a1a1a] cursor-pointer transition-colors ${
                selectedSymbol === q.symbol ? 'bg-[#1a1400]' : 'hover:bg-[#1a1a1a]'
              }`}
            >
              <div>
                <div className={`text-[10px] font-bold ${selectedSymbol === q.symbol ? 'text-[#f90]' : 'text-[#ccc]'}`}>
                  {q.symbol}
                </div>
                <div className="text-[9px] text-[#444] truncate max-w-[80px]">{q.name}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono text-white">{formatPrice(q.price)}</div>
                <div className="text-[9px] font-bold" style={{ color: getChangeColor(q.changePercent) }}>
                  {formatPercent(q.changePercent)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Center: Chart */}
      <div className="flex flex-col flex-1 overflow-hidden border-r border-[#2a2a2a]">
        <ChartPanel />
      </div>

      {/* Right: Detail + News */}
      <div className="w-64 flex flex-col overflow-hidden shrink-0">
        <div className="flex-1 overflow-hidden border-b border-[#2a2a2a]">
          <StockDetailPanel />
        </div>
        <div className="h-48 overflow-hidden">
          <NewsPanel />
        </div>
      </div>
    </div>
  );
}
