import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ActivePanel, WatchlistItem } from '../types';

interface TerminalStore {
  activePanel: ActivePanel;
  setActivePanel: (panel: ActivePanel) => void;
  
  selectedSymbol: string;
  selectedSymbolType: 'stock' | 'crypto';
  setSelectedSymbol: (symbol: string, type: 'stock' | 'crypto') => void;
  
  watchlist: WatchlistItem[];
  addToWatchlist: (item: WatchlistItem) => void;
  removeFromWatchlist: (symbol: string) => void;
  
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  
  commandInput: string;
  setCommandInput: (cmd: string) => void;
  
  avApiKey: string;
  setAvApiKey: (key: string) => void;
  
  layout: 'default' | 'focused' | 'grid';
  setLayout: (l: 'default' | 'focused' | 'grid') => void;
}

export const useTerminalStore = create<TerminalStore>()(
  persist(
    (set) => ({
      activePanel: 'overview',
      setActivePanel: (panel) => set({ activePanel: panel }),
      
      selectedSymbol: 'AAPL',
      selectedSymbolType: 'stock',
      setSelectedSymbol: (symbol, type) => set({ selectedSymbol: symbol, selectedSymbolType: type }),
      
      watchlist: [
        { symbol: 'AAPL', type: 'stock' },
        { symbol: 'NVDA', type: 'stock' },
        { symbol: 'TSLA', type: 'stock' },
        { symbol: 'bitcoin', type: 'crypto' },
        { symbol: 'ethereum', type: 'crypto' },
      ],
      addToWatchlist: (item) =>
        set((s) => ({
          watchlist: s.watchlist.find(w => w.symbol === item.symbol)
            ? s.watchlist
            : [...s.watchlist, item],
        })),
      removeFromWatchlist: (symbol) =>
        set((s) => ({ watchlist: s.watchlist.filter(w => w.symbol !== symbol) })),
      
      searchQuery: '',
      setSearchQuery: (q) => set({ searchQuery: q }),
      
      commandInput: '',
      setCommandInput: (cmd) => set({ commandInput: cmd }),
      
      avApiKey: '',
      setAvApiKey: (key) => {
        localStorage.setItem('av_api_key', key);
        set({ avApiKey: key });
      },
      
      layout: 'default',
      setLayout: (l) => set({ layout: l }),
    }),
    {
      name: 'bloomberg-terminal',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        watchlist: state.watchlist,
        avApiKey: state.avApiKey,
        layout: state.layout,
      }),
    }
  )
);
