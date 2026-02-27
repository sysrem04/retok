import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TopBar } from './components/common/TopBar';
import { TickerTape } from './components/common/TickerTape';
import { StatusBar } from './components/panels/StatusBar';
import { MarketOverviewPanel } from './components/panels/MarketOverviewPanel';
import { StocksView } from './components/panels/StocksView';
import { CryptoView } from './components/panels/CryptoView';
import { NewsPanel } from './components/panels/NewsPanel';
import { WatchlistPanel } from './components/panels/WatchlistPanel';
import { ForexPanel } from './components/panels/ForexPanel';
import { useTerminalStore } from './store/terminalStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function Terminal() {
  const { activePanel } = useTerminalStore();

  return (
    <div className="flex flex-col h-screen bg-[#0a0a0a] overflow-hidden">
      {/* Top Navigation Bar */}
      <TopBar />

      {/* Ticker Tape */}
      <TickerTape />

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden bg-[#111] terminal-border">
        {activePanel === 'overview' && <MarketOverviewPanel />}
        {activePanel === 'stocks' && <StocksView />}
        {activePanel === 'crypto' && <CryptoView />}
        {activePanel === 'forex' && <ForexPanel />}
        {activePanel === 'news' && <NewsPanel />}
        {activePanel === 'watchlist' && (
          <div className="flex h-full overflow-hidden">
            <div className="w-80 shrink-0 border-r border-[#2a2a2a]">
              <WatchlistPanel />
            </div>
            <div className="flex-1 overflow-hidden">
              <NewsPanel />
            </div>
          </div>
        )}
      </main>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Terminal />
    </QueryClientProvider>
  );
}

export default App;
