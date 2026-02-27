import { useState, useRef, useEffect } from 'react';
import { Search, Bell, Settings, ChevronRight } from 'lucide-react';
import { useTerminalStore } from '../../store/terminalStore';
import { searchCryptos } from '../../services/coingecko';
import type { ActivePanel } from '../../types';

const NAV_ITEMS: { id: ActivePanel; label: string }[] = [
  { id: 'overview', label: 'MARKETS' },
  { id: 'stocks', label: 'EQUITIES' },
  { id: 'crypto', label: 'CRYPTO' },
  { id: 'forex', label: 'FX/RATES' },
  { id: 'news', label: 'NEWS' },
  { id: 'watchlist', label: 'WATCHLIST' },
];

export function TopBar() {
  const { activePanel, setActivePanel, commandInput, setCommandInput, setSelectedSymbol } = useTerminalStore();
  const [searchResults, setSearchResults] = useState<{ id: string; symbol: string; name: string }[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = async (q: string) => {
    setCommandInput(q);
    if (q.length < 2) { setSearchResults([]); setShowSearch(false); return; }
    setShowSearch(true);
    try {
      const results = await searchCryptos(q);
      setSearchResults(results.slice(0, 6));
    } catch {
      setSearchResults([]);
    }
  };

  const handleSelectResult = (r: { id: string; symbol: string; name: string }) => {
    setSelectedSymbol(r.id, 'crypto');
    setActivePanel('crypto');
    setCommandInput('');
    setShowSearch(false);
    setSearchResults([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && commandInput) {
      // Try as stock symbol first
      const sym = commandInput.toUpperCase();
      setSelectedSymbol(sym, 'stock');
      setActivePanel('stocks');
      setCommandInput('');
      setShowSearch(false);
    }
    if (e.key === 'Escape') {
      setShowSearch(false);
      setCommandInput('');
    }
  };

  return (
    <header className="h-10 bg-[#0f0f0f] border-b border-[#2a2a2a] flex items-center px-3 gap-4 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-1 shrink-0">
        <div className="w-5 h-5 bg-[#f90] flex items-center justify-center text-black font-black text-[10px]">B</div>
        <span className="text-[#f90] font-bold text-[11px] tracking-widest">TERMINAL</span>
      </div>

      {/* Nav */}
      <nav className="flex items-center gap-0 h-full">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            onClick={() => setActivePanel(item.id)}
            className={`h-full px-3 text-[10px] font-bold tracking-wider transition-all border-b-2 cursor-pointer ${
              activePanel === item.id
                ? 'text-[#f90] border-[#f90] bg-[#1a1400]'
                : 'text-[#888] border-transparent hover:text-[#ccc] hover:bg-[#1a1a1a]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search */}
      <div className="relative" ref={searchRef}>
        <div className="flex items-center gap-1 bg-[#1a1a1a] border border-[#333] px-2 h-6 w-52">
          <Search size={10} className="text-[#666]" />
          <input
            type="text"
            value={commandInput}
            onChange={e => handleSearch(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search symbol or command..."
            className="bg-transparent outline-none text-[10px] text-[#ccc] w-full placeholder-[#444]"
          />
          <ChevronRight size={10} className="text-[#f90] shrink-0" />
        </div>
        {showSearch && searchResults.length > 0 && (
          <div className="absolute top-7 left-0 w-52 bg-[#1a1a1a] border border-[#333] z-50 shadow-xl">
            {searchResults.map(r => (
              <div
                key={r.id}
                onClick={() => handleSelectResult(r)}
                className="px-2 py-1.5 flex items-center gap-2 hover:bg-[#2a2a2a] cursor-pointer border-b border-[#222] last:border-0"
              >
                <span className="text-[#f90] text-[10px] font-bold w-16 shrink-0">{r.symbol.toUpperCase()}</span>
                <span className="text-[#aaa] text-[10px] truncate">{r.name}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3 shrink-0">
        <button className="text-[#666] hover:text-[#f90] cursor-pointer">
          <Bell size={13} />
        </button>
        <button className="text-[#666] hover:text-[#f90] cursor-pointer">
          <Settings size={13} />
        </button>
        <div className="text-[#888] text-[10px] font-mono border-l border-[#2a2a2a] pl-3">
          <div>{time.toLocaleTimeString('en-US', { hour12: false })}</div>
          <div className="text-[9px] text-[#555]">
            {time.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
}
