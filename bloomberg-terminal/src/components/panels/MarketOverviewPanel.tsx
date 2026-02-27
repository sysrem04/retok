import { useQuery } from '@tanstack/react-query';
import { fetchMultipleQuotes, MARKET_INDICES, DEFAULT_STOCKS } from '../../services/yahoo';
import { fetchTopCryptos } from '../../services/coingecko';
import { PanelHeader } from '../common/PanelHeader';
import { formatPrice, formatPercent, formatMarketCap, formatVolume, getChangeColor } from '../../utils/format';
import { useTerminalStore } from '../../store/terminalStore';
import {
  AreaChart, Area, ResponsiveContainer, YAxis,
} from 'recharts';

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width={60} height={24}>
      <AreaChart data={chartData} margin={{ top: 0, bottom: 0, left: 0, right: 0 }}>
        <YAxis domain={['dataMin', 'dataMax']} hide />
        <Area type="monotone" dataKey="v" stroke={color} fill={color} fillOpacity={0.15} strokeWidth={1} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function MarketOverviewPanel() {
  const { setSelectedSymbol, setActivePanel } = useTerminalStore();

  const { data: indices = [], isLoading: loadingIndices } = useQuery({
    queryKey: ['indices'],
    queryFn: () => fetchMultipleQuotes(MARKET_INDICES.map(i => i.symbol)),
    refetchInterval: 30000,
  });

  const { data: stocks = [], isLoading: loadingStocks } = useQuery({
    queryKey: ['overview-stocks'],
    queryFn: () => fetchMultipleQuotes(DEFAULT_STOCKS.slice(0, 8)),
    refetchInterval: 30000,
  });

  const { data: cryptos = [], isLoading: loadingCrypto } = useQuery({
    queryKey: ['overview-crypto'],
    queryFn: () => fetchTopCryptos(8),
    refetchInterval: 60000,
  });

  const indexMap = new Map(MARKET_INDICES.map(m => [m.symbol, m.name]));

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Indices Row */}
      <div className="shrink-0 border-b border-[#2a2a2a]">
        <PanelHeader title="Global Market Indices" subtitle="LIVE" />
        <div className="grid grid-cols-6 gap-0 divide-x divide-[#2a2a2a] bg-[#0d0d0d]">
          {loadingIndices
            ? Array(6).fill(0).map((_, i) => (
                <div key={i} className="p-2 animate-pulse">
                  <div className="h-2 w-16 bg-[#222] mb-1 rounded" />
                  <div className="h-3 w-12 bg-[#222] rounded" />
                </div>
              ))
            : indices.map(q => (
                <div
                  key={q.symbol}
                  className="p-2 cursor-pointer hover:bg-[#1a1a1a] transition-colors"
                  onClick={() => { setSelectedSymbol(q.symbol, 'stock'); setActivePanel('stocks'); }}
                >
                  <div className="text-[9px] text-[#888] font-bold">{indexMap.get(q.symbol) || q.symbol}</div>
                  <div className="text-[13px] font-bold text-white font-mono">{formatPrice(q.price)}</div>
                  <div className="text-[10px] font-bold" style={{ color: getChangeColor(q.changePercent) }}>
                    {formatPercent(q.changePercent)}
                  </div>
                </div>
              ))
          }
        </div>
      </div>

      {/* Bottom two columns */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Stocks */}
        <div className="flex flex-col flex-1 overflow-hidden border-r border-[#2a2a2a]">
          <PanelHeader title="Top Equities" subtitle="NYSE/NASDAQ" />
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="text-[#666] border-b border-[#1a1a1a] sticky top-0 bg-[#111]">
                  <th className="text-left px-2 py-1 font-normal">SYMBOL</th>
                  <th className="text-right px-2 py-1 font-normal">PRICE</th>
                  <th className="text-right px-2 py-1 font-normal">CHG%</th>
                  <th className="text-right px-2 py-1 font-normal">VOLUME</th>
                  <th className="text-right px-2 py-1 font-normal">MKT CAP</th>
                </tr>
              </thead>
              <tbody>
                {loadingStocks
                  ? Array(8).fill(0).map((_, i) => (
                      <tr key={i} className="border-b border-[#1a1a1a] animate-pulse">
                        <td className="px-2 py-1.5"><div className="h-2 w-12 bg-[#222] rounded" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-16 bg-[#222] rounded ml-auto" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-10 bg-[#222] rounded ml-auto" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-12 bg-[#222] rounded ml-auto" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-14 bg-[#222] rounded ml-auto" /></td>
                      </tr>
                    ))
                  : stocks.map(q => (
                      <tr
                        key={q.symbol}
                        className="border-b border-[#1a1a1a] hover:bg-[#1a1a1a] cursor-pointer transition-colors"
                        onClick={() => { setSelectedSymbol(q.symbol, 'stock'); setActivePanel('stocks'); }}
                      >
                        <td className="px-2 py-1.5">
                          <div className="text-[#f90] font-bold">{q.symbol}</div>
                          <div className="text-[#555] text-[9px] truncate max-w-[80px]">{q.name}</div>
                        </td>
                        <td className="px-2 py-1.5 text-right font-mono text-white">{formatPrice(q.price)}</td>
                        <td className="px-2 py-1.5 text-right font-bold" style={{ color: getChangeColor(q.changePercent) }}>
                          {formatPercent(q.changePercent)}
                        </td>
                        <td className="px-2 py-1.5 text-right text-[#888]">{formatVolume(q.volume)}</td>
                        <td className="px-2 py-1.5 text-right text-[#888]">{formatMarketCap(q.marketCap || 0)}</td>
                      </tr>
                    ))
                }
              </tbody>
            </table>
          </div>
        </div>

        {/* Crypto */}
        <div className="flex flex-col w-80 overflow-hidden">
          <PanelHeader title="Top Crypto" subtitle="USD" />
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="text-[#666] border-b border-[#1a1a1a] sticky top-0 bg-[#111]">
                  <th className="text-left px-2 py-1 font-normal">ASSET</th>
                  <th className="text-right px-2 py-1 font-normal">PRICE</th>
                  <th className="text-right px-2 py-1 font-normal">24H</th>
                  <th className="text-right px-2 py-1 font-normal">7D</th>
                </tr>
              </thead>
              <tbody>
                {loadingCrypto
                  ? Array(8).fill(0).map((_, i) => (
                      <tr key={i} className="border-b border-[#1a1a1a] animate-pulse">
                        <td className="px-2 py-1.5"><div className="h-2 w-16 bg-[#222] rounded" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-14 bg-[#222] rounded ml-auto" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-10 bg-[#222] rounded ml-auto" /></td>
                        <td className="px-2 py-1.5"><div className="h-2 w-14 bg-[#222] rounded ml-auto" /></td>
                      </tr>
                    ))
                  : cryptos.map(c => {
                      const sparkData = c.sparkline_in_7d?.price || [];
                      const weekChange = sparkData.length > 1
                        ? ((sparkData[sparkData.length - 1] - sparkData[0]) / sparkData[0]) * 100
                        : 0;
                      return (
                        <tr
                          key={c.id}
                          className="border-b border-[#1a1a1a] hover:bg-[#1a1a1a] cursor-pointer transition-colors"
                          onClick={() => { setSelectedSymbol(c.id, 'crypto'); setActivePanel('crypto'); }}
                        >
                          <td className="px-2 py-1.5">
                            <div className="text-[#f90] font-bold">{c.symbol.toUpperCase()}</div>
                            <div className="text-[#555] text-[9px]">#{c.market_cap_rank}</div>
                          </td>
                          <td className="px-2 py-1.5 text-right font-mono text-white">
                            {c.current_price >= 1000
                              ? formatPrice(c.current_price, 0)
                              : c.current_price >= 1
                              ? formatPrice(c.current_price, 2)
                              : formatPrice(c.current_price, 4)}
                          </td>
                          <td className="px-2 py-1.5 text-right font-bold" style={{ color: getChangeColor(c.price_change_percentage_24h) }}>
                            {formatPercent(c.price_change_percentage_24h)}
                          </td>
                          <td className="px-2 py-1.5 text-right">
                            {sparkData.length > 0 && (
                              <MiniSparkline data={sparkData.slice(-14)} color={getChangeColor(weekChange)} />
                            )}
                          </td>
                        </tr>
                      );
                    })
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
