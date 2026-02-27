import { useTerminalStore } from '../../store/terminalStore';
import { Wifi, RefreshCw } from 'lucide-react';

export function StatusBar() {
  const { activePanel, selectedSymbol } = useTerminalStore();

  return (
    <div className="h-5 bg-[#0a0a0a] border-t border-[#1a1a1a] flex items-center px-3 gap-4 shrink-0">
      <div className="flex items-center gap-1 text-[#444] text-[9px]">
        <Wifi size={8} className="text-[#00d084]" />
        <span>CONNECTED</span>
      </div>
      <div className="text-[#444] text-[9px] border-l border-[#1a1a1a] pl-4">
        PANEL: <span className="text-[#f90]">{activePanel.toUpperCase()}</span>
      </div>
      <div className="text-[#444] text-[9px] border-l border-[#1a1a1a] pl-4">
        ACTIVE: <span className="text-[#ccc]">{selectedSymbol.toUpperCase()}</span>
      </div>
      <div className="flex-1" />
      <div className="flex items-center gap-1 text-[#333] text-[9px]">
        <RefreshCw size={7} />
        <span>DATA: YAHOO FINANCE • COINGECKO</span>
      </div>
      <div className="text-[#333] text-[9px] border-l border-[#1a1a1a] pl-4">
        v1.0.0 — BLOOMBERG TERMINAL CLONE
      </div>
    </div>
  );
}
