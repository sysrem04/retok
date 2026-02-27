import { useQuery } from '@tanstack/react-query';
import { fetchMultipleQuotes } from '../../services/yahoo';
import { MOCK_FOREX } from '../../services/alphaVantage';
import { PanelHeader } from '../common/PanelHeader';
import { formatPrice, formatPercent, getChangeColor } from '../../utils/format';


// Yahoo Finance FX symbols
const FX_SYMBOLS = ['EURUSD=X', 'GBPUSD=X', 'JPYUSD=X', 'CHFUSD=X', 'CADUSD=X', 'AUDUSD=X', 'NZDUSD=X'];
const BOND_SYMBOLS = ['^TNX', '^TYX', '^FVX', '^IRX'];
const COMMODITY_SYMBOLS = ['GC=F', 'SI=F', 'CL=F', 'NG=F'];

export function ForexPanel() {
  const { data: fxQuotes = [] } = useQuery({
    queryKey: ['fx-quotes'],
    queryFn: () => fetchMultipleQuotes(FX_SYMBOLS),
    refetchInterval: 30000,
  });

  const { data: bondQuotes = [] } = useQuery({
    queryKey: ['bond-quotes'],
    queryFn: () => fetchMultipleQuotes(BOND_SYMBOLS),
    refetchInterval: 30000,
  });

  const { data: commQuotes = [] } = useQuery({
    queryKey: ['commodity-quotes'],
    queryFn: () => fetchMultipleQuotes(COMMODITY_SYMBOLS),
    refetchInterval: 30000,
  });

  const fxData = fxQuotes.length > 0
    ? fxQuotes.map(q => ({
        pair: q.symbol.replace('=X', '').replace(/(.{3})(.{3})/, '$1/$2'),
        rate: q.price,
        change: q.change,
        changePercent: q.changePercent,
        high: q.high,
        low: q.low,
      }))
    : MOCK_FOREX.map(f => ({
        pair: `${f.from}/${f.to}`,
        rate: f.rate,
        change: f.change,
        changePercent: (f.change / f.rate) * 100,
        high: f.rate + Math.abs(f.change) * 2,
        low: f.rate - Math.abs(f.change) * 2,
      }));

  // Heat map data for FX
  const allChanges = fxData.map(f => Math.abs(f.changePercent));
  const maxChange = Math.max(...allChanges, 0.1);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left Column */}
        <div className="flex flex-col flex-1 overflow-hidden border-r border-[#2a2a2a]">
          {/* FX Rates */}
          <div className="flex flex-col flex-1 overflow-hidden border-b border-[#2a2a2a]">
            <PanelHeader title="Foreign Exchange" subtitle="SPOT RATES" />
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-[10px]">
                <thead className="sticky top-0 bg-[#111]">
                  <tr className="text-[#555] border-b border-[#1a1a1a]">
                    <th className="text-left px-2 py-1 font-normal">PAIR</th>
                    <th className="text-right px-2 py-1 font-normal">RATE</th>
                    <th className="text-right px-2 py-1 font-normal">CHG</th>
                    <th className="text-right px-2 py-1 font-normal">HIGH</th>
                    <th className="text-right px-2 py-1 font-normal">LOW</th>
                    <th className="text-right px-2 py-1 font-normal">HEAT</th>
                  </tr>
                </thead>
                <tbody>
                  {fxData.map(f => {
                    const intensity = Math.min(Math.abs(f.changePercent) / maxChange, 1);
                    const heatColor = f.changePercent >= 0
                      ? `rgba(0, 208, 132, ${intensity * 0.4})`
                      : `rgba(255, 59, 59, ${intensity * 0.4})`;
                    return (
                      <tr
                        key={f.pair}
                        className="border-b border-[#1a1a1a] hover:bg-[#1a1a1a] transition-colors"
                        style={{ background: heatColor }}
                      >
                        <td className="px-2 py-1.5">
                          <span className="text-[#f90] font-bold">{f.pair}</span>
                        </td>
                        <td className="px-2 py-1.5 text-right font-mono text-white font-bold">
                          {formatPrice(f.rate, 4)}
                        </td>
                        <td className="px-2 py-1.5 text-right font-bold" style={{ color: getChangeColor(f.changePercent) }}>
                          {formatPercent(f.changePercent)}
                        </td>
                        <td className="px-2 py-1.5 text-right text-[#888]">{formatPrice(f.high, 4)}</td>
                        <td className="px-2 py-1.5 text-right text-[#888]">{formatPrice(f.low, 4)}</td>
                        <td className="px-2 py-1.5">
                          <div className="flex items-center gap-0.5 justify-end">
                            {Array(5).fill(0).map((_, i) => (
                              <div
                                key={i}
                                className="w-1.5 h-3 rounded-sm"
                                style={{
                                  background: i / 5 < intensity
                                    ? (f.changePercent >= 0 ? '#00d084' : '#ff3b3b')
                                    : '#1a1a1a',
                                }}
                              />
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Treasuries */}
          <div className="flex flex-col h-36 overflow-hidden">
            <PanelHeader title="US Treasuries" subtitle="YIELD %" />
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-[10px]">
                <thead className="sticky top-0 bg-[#111]">
                  <tr className="text-[#555] border-b border-[#1a1a1a]">
                    <th className="text-left px-2 py-1 font-normal">TENOR</th>
                    <th className="text-right px-2 py-1 font-normal">YIELD</th>
                    <th className="text-right px-2 py-1 font-normal">CHG</th>
                  </tr>
                </thead>
                <tbody>
                  {bondQuotes.length > 0 ? bondQuotes.map(q => (
                    <tr key={q.symbol} className="border-b border-[#1a1a1a] hover:bg-[#1a1a1a]">
                      <td className="px-2 py-1 text-[#f90] font-bold">{q.name || q.symbol}</td>
                      <td className="px-2 py-1 text-right font-mono text-white">{formatPrice(q.price, 3)}%</td>
                      <td className="px-2 py-1 text-right font-bold" style={{ color: getChangeColor(q.changePercent) }}>
                        {formatPercent(q.changePercent)}
                      </td>
                    </tr>
                  )) : (
                    [{ label: '13W', yield: 5.22 }, { label: '5Y', yield: 4.31 }, { label: '10Y', yield: 4.78 }, { label: '30Y', yield: 4.95 }].map(b => (
                      <tr key={b.label} className="border-b border-[#1a1a1a]">
                        <td className="px-2 py-1 text-[#f90] font-bold">{b.label}</td>
                        <td className="px-2 py-1 text-right font-mono text-white">{b.yield}%</td>
                        <td className="px-2 py-1 text-right text-[#555]">—</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Commodities */}
        <div className="flex flex-col w-64 overflow-hidden shrink-0">
          <PanelHeader title="Commodities" subtitle="FUTURES" />
          <div className="overflow-y-auto flex-1">
            <table className="w-full text-[10px]">
              <thead className="sticky top-0 bg-[#111]">
                <tr className="text-[#555] border-b border-[#1a1a1a]">
                  <th className="text-left px-2 py-1 font-normal">ASSET</th>
                  <th className="text-right px-2 py-1 font-normal">PRICE</th>
                  <th className="text-right px-2 py-1 font-normal">CHG%</th>
                </tr>
              </thead>
              <tbody>
                {commQuotes.length > 0 ? commQuotes.map(q => (
                  <tr key={q.symbol} className="border-b border-[#1a1a1a] hover:bg-[#1a1a1a]">
                    <td className="px-2 py-1.5">
                      <div className="text-[#f90] font-bold">{q.symbol}</div>
                      <div className="text-[#555] text-[9px]">{q.name}</div>
                    </td>
                    <td className="px-2 py-1.5 text-right font-mono text-white">{formatPrice(q.price)}</td>
                    <td className="px-2 py-1.5 text-right font-bold" style={{ color: getChangeColor(q.changePercent) }}>
                      {formatPercent(q.changePercent)}
                    </td>
                  </tr>
                )) : (
                  [
                    { sym: 'GOLD', price: 2318.50, chg: 0.42 },
                    { sym: 'SILVER', price: 27.34, chg: -0.18 },
                    { sym: 'CRUDE OIL', price: 82.45, chg: -1.23 },
                    { sym: 'NAT GAS', price: 1.89, chg: 2.34 },
                    { sym: 'WHEAT', price: 562.25, chg: -0.55 },
                    { sym: 'CORN', price: 445.75, chg: 0.28 },
                    { sym: 'COPPER', price: 4.23, chg: 0.92 },
                    { sym: 'PLATINUM', price: 978.20, chg: -0.31 },
                  ].map(c => (
                    <tr key={c.sym} className="border-b border-[#1a1a1a] hover:bg-[#1a1a1a]">
                      <td className="px-2 py-1.5 text-[#f90] font-bold">{c.sym}</td>
                      <td className="px-2 py-1.5 text-right font-mono text-white">{formatPrice(c.price)}</td>
                      <td className="px-2 py-1.5 text-right font-bold" style={{ color: getChangeColor(c.chg) }}>
                        {formatPercent(c.chg)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* FX Heat Map Label */}
          <div className="border-t border-[#2a2a2a] p-2">
            <div className="text-[9px] text-[#555] font-bold mb-1">FX VOLATILITY HEATMAP</div>
            <div className="grid grid-cols-2 gap-1">
              {fxData.slice(0, 6).map(f => {
                const intensity = Math.min(Math.abs(f.changePercent) / maxChange, 1);
                const bg = f.changePercent >= 0
                  ? `rgba(0, 208, 132, ${0.1 + intensity * 0.6})`
                  : `rgba(255, 59, 59, ${0.1 + intensity * 0.6})`;
                return (
                  <div
                    key={f.pair}
                    className="p-1 text-center text-[9px] font-bold rounded"
                    style={{ background: bg, color: '#fff' }}
                  >
                    <div>{f.pair}</div>
                    <div>{formatPercent(f.changePercent)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
