import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchNews, NEWS_CATEGORIES } from '../../services/news';
import { PanelHeader } from '../common/PanelHeader';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { formatTime } from '../../utils/format';
import { ExternalLink } from 'lucide-react';

const SENTIMENT_COLOR = {
  positive: '#00d084',
  negative: '#ff3b3b',
  neutral: '#f90',
};

export function NewsPanel() {
  const [category, setCategory] = useState('ALL');
  const [expanded, setExpanded] = useState<string | null>(null);

  const { data: news = [], isLoading } = useQuery({
    queryKey: ['news', category],
    queryFn: () => fetchNews(category),
    refetchInterval: 120000,
  });

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Category Filter */}
      <PanelHeader
        title="Financial News Feed"
        subtitle="LIVE"
        actions={
          <div className="flex gap-0">
            {NEWS_CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-1.5 py-0.5 text-[9px] font-bold cursor-pointer transition-colors ${
                  category === cat
                    ? 'bg-[#f90] text-black'
                    : 'text-[#555] hover:text-[#ccc]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        }
      />

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="flex-1 overflow-y-auto">
          {news.map((item) => (
            <div
              key={item.id}
              className={`border-b border-[#1a1a1a] transition-colors ${
                expanded === item.id ? 'bg-[#131313]' : 'hover:bg-[#131313]'
              }`}
            >
              <div
                className="p-2 cursor-pointer"
                onClick={() => setExpanded(expanded === item.id ? null : item.id)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span
                        className="text-[9px] font-bold px-1 py-0.5 rounded"
                        style={{
                          background: `${SENTIMENT_COLOR[item.sentiment || 'neutral']}22`,
                          color: SENTIMENT_COLOR[item.sentiment || 'neutral'],
                        }}
                      >
                        {item.category}
                      </span>
                      <span className="text-[#444] text-[9px]">{item.source}</span>
                      <span className="text-[#333] text-[9px]">{formatTime(item.publishedAt)}</span>
                    </div>
                    <div className="text-[11px] text-[#ddd] leading-tight font-medium line-clamp-2">
                      {item.title}
                    </div>
                  </div>
                  {item.sentiment && (
                    <div
                      className="w-1.5 h-1.5 rounded-full shrink-0 mt-1"
                      style={{ background: SENTIMENT_COLOR[item.sentiment] }}
                    />
                  )}
                </div>

                {expanded === item.id && (
                  <div className="mt-2">
                    <p className="text-[10px] text-[#888] leading-relaxed mb-2">{item.summary}</p>
                    <a
                      href={item.url}
                      className="flex items-center gap-1 text-[9px] text-[#f90] hover:text-[#ffb84d] transition-colors"
                      onClick={e => e.stopPropagation()}
                    >
                      <ExternalLink size={9} />
                      Read full article
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
