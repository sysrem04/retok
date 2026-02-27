import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchTopCryptos, fetchCryptoDetail } from '../../services/coingecko';
import { PanelHeader } from '../common/PanelHeader';
import { LoadingSpinner } from '../common/LoadingSpinner';
import {
  formatPrice, formatPercent, formatMarketCap, formatVolume, getChangeColor,
} from '../../utils/format';
import { useTerminalStore } from '../../store/terminalStore';
import { Star, Plus } from 'lucide-react';
import {
  AreaChart, Area, ResponsiveContainer, YAxis,
} from 'recharts';

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }));
  return (
    <ResponsiveContainer width={80} height={28}>
      <AreaChart data={chartData} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
        <YAxis domain={['dataMin', 'dataMax']} hide />
        <Area type="monotone" dataKey="v" stroke={color} fill={color} fillOpacity={0.1} strokeWidth={1.2} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function CryptoPanel() {
  const { selectedSymbol, setSelectedSymbol, addToWatchlist } = useTerminalStore();
  const [limit, setLimit] = useState(50);

  const { data: cryptos = [], isLoading } = useQuery({
    queryKey: ['crypto-list', limit],
    queryFn: () => fetchTopCryptos(limit),
    refetchInterval: 60000,
    staleTime: 30000,
  });

  const { data: detail } = useQuery({
    queryKey: ['crypto-detail', selectedSymbol],
    queryFn: () => fetchCryptoDetail(selectedSymbol),
    enabled: !!selectedSymbol,
    staleTime: 60000,
  });

  const selectedCrypto = cryptos.find(c => c.id === selectedSymbol);

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left: Table */}
      <div className="flex flex-col flex-1 overflow-hidden border-r border-[#2a2a2a]">
        <PanelHeader
          title={`Crypto Markets — Top ${limit}`}
          subtitle="COINGECKO"
          actions={
            <div className="flex gap-1">
              {[20, 50, 100].map(n => (
                <button
                  key={n}
                  onClick={() => setLimit(n)}
                  className={`px-1 text-[9px] cursor-pointer transition-colors ${
                    limit === n ? 'text-[#f90]' : 'text-[#555] hover:text-[#ccc]'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          }
        />
        {isLoading ? <LoadingSpinner /> : (
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-[10px]">
              <thead className="sticky top-0 z-10 bg-[#111]">
                <tr className="text-[#555] border-b border-[#1a1a1a]">
                  <th className="text-right px-2 py-1 font-normal w-6">#</th>
                  <th className="text-left px-2 py-1 font-normal">ASSET</th>
                  <th className="text-right px-2 py-1 font-normal">PRICE</th>
                  <th className="text-right px-2 py-1 font-normal">24H</th>
                  <th className="text-right px-2 py-1 font-normal">7D</th>
                  <th className="text-right px-2 py-1 font-normal">MKT CAP</th>
                  <th className="text-right px-2 py-1 font-normal">VOLUME</th>
                  <th className="text-center px-2 py-1 font-normal">7D CHART</th>
                  <th className="px-2 py-1 font-normal w-6"></th>
                </tr>
              </thead>
              <tbody>
                {cryptos.map(c => {
                  const spark = c.sparkline_in_7d?.price || [];
                  const weekPct = spark.length > 1
                    ? ((spark[spark.length - 1] - spark[0]) / spark[0]) * 100
                    : 0;
                  const isSelected = c.id === selectedSymbol;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedSymbol(c.id, 'crypto')}
                      className={`border-b border-[#1a1a1a] cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#1a1400]' : 'hover:bg-[#1a1a1a]'
                      }`}
                    >
                      <td className="px-2 py-1 text-right text-[#444]">{c.market_cap_rank}</td>
                      <td className="px-2 py-1">
                        <div className="flex items-center gap-1.5">
                          <img src={c.image} alt={c.symbol} className="w-4 h-4 rounded-full" onError={e => (e.currentTarget.style.display = 'none')} />
                          <div>
                            <div className={`font-bold ${isSelected ? 'text-[#f90]' : 'text-white'}`}>{c.symbol.toUpperCase()}</div>
                            <div className="text-[#555] text-[9px] truncate max-w-[80px]">{c.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-1 text-right font-mono text-white">
                        ${c.current_price >= 1000
                          ? c.current_price.toLocaleString('en-US', { maximumFractionDigits: 0 })
                          : c.current_price >= 1
                          ? formatPrice(c.current_price)
                          : formatPrice(c.current_price, 6)}
                      </td>
                      <td className="px-2 py-1 text-right font-bold" style={{ color: getChangeColor(c.price_change_percentage_24h) }}>
                        {formatPercent(c.price_change_percentage_24h)}
                      </td>
                      <td className="px-2 py-1 text-right font-bold" style={{ color: getChangeColor(weekPct) }}>
                        {formatPercent(weekPct)}
                      </td>
                      <td className="px-2 py-1 text-right text-[#888]">{formatMarketCap(c.market_cap)}</td>
                      <td className="px-2 py-1 text-right text-[#888]">{formatMarketCap(c.total_volume)}</td>
                      <td className="px-2 py-1">
                        {spark.length > 0 && (
                          <Sparkline data={spark.slice(-14)} color={getChangeColor(weekPct)} />
                        )}
                      </td>
                      <td className="px-2 py-1">
                        <button
                          onClick={e => { e.stopPropagation(); addToWatchlist({ symbol: c.id, type: 'crypto' }); }}
                          className="text-[#333] hover:text-[#f90] transition-colors cursor-pointer"
                        >
                          <Star size={10} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Right: Detail */}
      {(selectedCrypto || detail) && (
        <div className="w-64 flex flex-col overflow-hidden shrink-0">
          <PanelHeader title="Asset Detail" />
          <div className="flex-1 overflow-y-auto p-2 space-y-2">
            {selectedCrypto && (
              <>
                <div className="flex items-center gap-2">
                  <img src={selectedCrypto.image} alt="" className="w-8 h-8 rounded-full" />
                  <div>
                    <div className="text-[#f90] text-[15px] font-black">{selectedCrypto.symbol.toUpperCase()}</div>
                    <div className="text-[#888] text-[10px]">{selectedCrypto.name}</div>
                  </div>
                </div>
                <div className="text-white text-[20px] font-bold font-mono">
                  ${selectedCrypto.current_price >= 1000
                    ? selectedCrypto.current_price.toLocaleString('en-US', { maximumFractionDigits: 0 })
                    : formatPrice(selectedCrypto.current_price)}
                </div>
                <div className="font-bold text-[13px]" style={{ color: getChangeColor(selectedCrypto.price_change_percentage_24h) }}>
                  {formatPercent(selectedCrypto.price_change_percentage_24h)} (24h)
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {[
                    { label: 'MARKET CAP', value: formatMarketCap(selectedCrypto.market_cap) },
                    { label: '24H VOLUME', value: formatMarketCap(selectedCrypto.total_volume) },
                    { label: '24H HIGH', value: formatPrice(selectedCrypto.high_24h) },
                    { label: '24H LOW', value: formatPrice(selectedCrypto.low_24h) },
                    { label: 'RANK', value: `#${selectedCrypto.market_cap_rank}` },
                    { label: 'SUPPLY', value: formatVolume(selectedCrypto.circulating_supply) },
                  ].map(stat => (
                    <div key={stat.label} className="flex justify-between items-center py-0.5 border-b border-[#1a1a1a]">
                      <span className="text-[#555] text-[9px] font-bold">{stat.label}</span>
                      <span className="text-[#ccc] text-[10px] font-mono">{stat.value}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => addToWatchlist({ symbol: selectedCrypto.id, type: 'crypto' })}
                  className="w-full flex items-center justify-center gap-1 py-1.5 border border-[#333] text-[10px] text-[#888] hover:text-[#f90] hover:border-[#f90] transition-colors cursor-pointer bg-transparent"
                >
                  <Plus size={10} />
                  Add to Watchlist
                </button>
                {detail?.description?.en && (
                  <div>
                    <div className="text-[9px] text-[#555] font-bold mb-1">ABOUT</div>
                    <div className="text-[9px] text-[#666] leading-relaxed line-clamp-6"
                      dangerouslySetInnerHTML={{ __html: detail.description.en.split('. ').slice(0, 3).join('. ') + '.' }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
