import { CryptoPanel } from './CryptoPanel';
import { ChartPanel } from './ChartPanel';
export function CryptoView() {

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Chart on top */}
      <div className="h-56 border-b border-[#2a2a2a] shrink-0">
        <ChartPanel />
      </div>
      {/* Crypto table below */}
      <div className="flex-1 overflow-hidden">
        <CryptoPanel />
      </div>
    </div>
  );
}
