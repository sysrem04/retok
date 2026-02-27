import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, BarChart, Bar,
} from 'recharts';
import { fetchChartData } from '../../services/yahoo';
import { fetchCryptoChart } from '../../services/coingecko';
import { PanelHeader } from '../common/PanelHeader';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { formatPrice, getChangeColor } from '../../utils/format';
import { useTerminalStore } from '../../store/terminalStore';

type Range = '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y';

const RANGES: { label: string; value: Range; interval: string; days: number }[] = [
  { label: '1D', value: '1d', interval: '5m', days: 1 },
  { label: '5D', value: '5d', interval: '15m', days: 5 },
  { label: '1M', value: '1mo', interval: '1d', days: 30 },
  { label: '3M', value: '3mo', interval: '1d', days: 90 },
  { label: '6M', value: '6mo', interval: '1wk', days: 180 },
  { label: '1Y', value: '1y', interval: '1wk', days: 365 },
  { label: '5Y', value: '5y', interval: '1mo', days: 1825 },
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a1a] border border-[#333] px-2 py-1 text-[10px]">
      <div className="text-[#888]">{label}</div>
      <div className="text-white font-bold">{formatPrice(payload[0].value)}</div>
    </div>
  );
}

export function ChartPanel() {
  const { selectedSymbol, selectedSymbolType } = useTerminalStore();
  const [range, setRange] = useState<Range>('1mo');

  const selectedRange = RANGES.find(r => r.value === range)!;

  const { data: stockData = [], isLoading: stockLoading } = useQuery({
    queryKey: ['chart-stock', selectedSymbol, range],
    queryFn: () => fetchChartData(selectedSymbol, selectedRange.interval, range),
    enabled: selectedSymbolType === 'stock',
    staleTime: 60000,
  });

  const { data: cryptoData, isLoading: cryptoLoading } = useQuery({
    queryKey: ['chart-crypto', selectedSymbol, range],
    queryFn: () => fetchCryptoChart(selectedSymbol, selectedRange.days),
    enabled: selectedSymbolType === 'crypto',
    staleTime: 60000,
  });

  const isLoading = selectedSymbolType === 'stock' ? stockLoading : cryptoLoading;

  const chartData = selectedSymbolType === 'stock'
    ? stockData.map(d => ({ time: new Date(d.time).toLocaleDateString(), price: d.close, volume: d.volume }))
    : (cryptoData?.prices || []).map(([ts, price]: [number, number]) => ({
        time: new Date(ts).toLocaleDateString(),
        price,
        volume: 0,
      }));

  const firstPrice = chartData[0]?.price || 0;
  const lastPrice = chartData[chartData.length - 1]?.price || 0;
  const priceChange = lastPrice - firstPrice;
  const pctChange = firstPrice > 0 ? (priceChange / firstPrice) * 100 : 0;
  const lineColor = getChangeColor(pctChange);
  const minPrice = Math.min(...chartData.map(d => d.price)) * 0.998;
  const maxPrice = Math.max(...chartData.map(d => d.price)) * 1.002;

  return (
    <div className="flex flex-col h-full">
      <PanelHeader
        title={`${selectedSymbol.toUpperCase()} — Price Chart`}
        subtitle={`${formatPrice(lastPrice)} ${pctChange >= 0 ? '+' : ''}${pctChange.toFixed(2)}%`}
        actions={
          <div className="flex items-center gap-0">
            {RANGES.map(r => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`px-1.5 py-0.5 text-[9px] cursor-pointer transition-colors ${
                  range === r.value
                    ? 'bg-[#f90] text-black font-bold'
                    : 'text-[#666] hover:text-[#ccc]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        }
      />
      {isLoading ? (
        <LoadingSpinner />
      ) : chartData.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-[#555] text-[11px]">
          No chart data available
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Price Chart */}
          <div className="flex-1 min-h-0 px-2 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={lineColor} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={lineColor} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: '#555', fontSize: 9 }}
                  tickLine={false}
                  axisLine={{ stroke: '#2a2a2a' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[minPrice, maxPrice]}
                  tick={{ fill: '#555', fontSize: 9 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={v => formatPrice(v)}
                  width={60}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={firstPrice} stroke="#333" strokeDasharray="3 3" />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={lineColor}
                  strokeWidth={1.5}
                  fill="url(#priceGrad)"
                  dot={false}
                  activeDot={{ r: 3, fill: lineColor }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Volume Chart */}
          {stockData.length > 0 && (
            <div className="h-14 px-2 pb-2 border-t border-[#1a1a1a]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 2, right: 5, left: 0, bottom: 0 }}>
                  <YAxis hide domain={['auto', 'auto']} />
                  <Bar dataKey="volume" fill="#2a2a2a" radius={[1, 1, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
