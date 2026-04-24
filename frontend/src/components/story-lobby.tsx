import { Clock3, Lock, Play, Search, ShieldEllipsis } from 'lucide-react';
import { useDeferredValue, useState, useTransition } from 'react';

import type { StoryCard } from '../types/content';

interface StoryLobbyProps {
  cards: StoryCard[];
  activeStoryId: string | null;
  loading: boolean;
  onSelectStory: (storyId: string) => Promise<void>;
}

export function StoryLobby({ cards, activeStoryId, loading, onSelectStory }: StoryLobbyProps) {
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [isPending, startTransition] = useTransition();

  const filteredCards = cards.filter((card) => {
    const haystack = `${card.title} ${card.domain} ${card.role} ${card.moldPrimary}`.toLowerCase();
    return haystack.includes(deferredQuery.trim().toLowerCase());
  });

  const playableCount = cards.filter((card) => card.availableInMvp).length;

  return (
    <section className="paper-panel overflow-hidden">
      <div className="border-b border-ink/10 px-6 py-6">
        <div className="mb-4 flex items-center gap-3 text-ink/70">
          <span className="rounded-full border border-ink/10 bg-white/70 p-2">
            <ShieldEllipsis className="h-4 w-4" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.28em]">内容矩阵</p>
        </div>
        <h2 className="font-display text-4xl leading-none text-ink">故事池</h2>
        <p className="mt-3 text-sm leading-6 text-ink/72">
          当前已经落地 {playableCount} 条可试玩样板剧情，其他内容按首季排期保留在卡池中。
        </p>
        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/75 px-4 py-3">
          <Search className="h-4 w-4 text-ink/45" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full border-none bg-transparent text-sm text-ink outline-none placeholder:text-ink/45"
            placeholder="搜索场域、身份或模具"
          />
        </div>
      </div>

      <div className="max-h-[72vh] space-y-4 overflow-y-auto px-5 py-5">
        {filteredCards.map((card) => {
          const isActive = card.id === activeStoryId;
          const isPlayable = card.availableInMvp;

          return (
            <article
              key={card.id}
              className={`rounded-[24px] border px-5 py-5 transition-colors ${
                isActive
                  ? 'border-rust/45 bg-rust/6 shadow-card'
                  : 'border-ink/10 bg-white/72 hover:border-ink/20'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-ink/46">
                    {card.domain}
                  </p>
                  <h3 className="mt-2 font-display text-3xl leading-none text-ink">{card.title}</h3>
                  <p className="mt-2 text-sm font-semibold text-ink/70">{card.role}</p>
                </div>
                <span
                  className={`metric-chip ${
                    isPlayable ? 'border-pine/20 bg-pine/10 text-pine' : 'border-ink/10 text-ink/45'
                  }`}
                >
                  {isPlayable ? '可试玩' : '排期中'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-6 text-ink/70">{card.tagline}</p>

              <div className="mt-4 grid gap-2 text-xs text-ink/66">
                <div className="rounded-2xl bg-white/80 px-3 py-3">
                  <p className="font-bold uppercase tracking-[0.16em] text-ink/45">第一次妥协</p>
                  <p className="mt-1 leading-5">{card.firstCompromise}</p>
                </div>
                <div className="flex items-center justify-between rounded-2xl bg-white/80 px-3 py-3">
                  <div className="flex items-center gap-2">
                    <Clock3 className="h-3.5 w-3.5 text-ink/45" />
                    <span>{card.estimatedMinutes} 分钟</span>
                  </div>
                  <span className="font-mono text-[11px] text-ink/50">{card.moldPrimary}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <p className="text-xs text-ink/54">结局显影: {card.endingLabel}</p>
                <button
                  type="button"
                  onClick={() =>
                    startTransition(() => {
                      void onSelectStory(card.id);
                    })
                  }
                  disabled={!isPlayable || loading || isPending}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    isPlayable
                      ? 'bg-ink text-white hover:bg-ink/90 disabled:opacity-60'
                      : 'cursor-not-allowed border border-ink/10 bg-white text-ink/40'
                  }`}
                >
                  {isPlayable ? <Play className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                  {isPlayable ? '开始试玩' : '已排期'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

