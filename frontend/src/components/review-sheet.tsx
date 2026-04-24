import { motion } from 'framer-motion';
import { BarChart3, Quote, RotateCcw, ScrollText } from 'lucide-react';

import { endingWeight, makeCausalUnit } from '../lib/engine';
import type { Ending, MetricDefinition, Story, TimelineNode } from '../types/content';

interface ReviewSheetProps {
  story: Story;
  ending: Ending;
  history: TimelineNode[];
  publicValues: Record<string, number>;
  privateValues: Record<string, number>;
  onRestart: () => void;
  onBackToLobby: () => void;
}

function MetricColumn({
  title,
  metrics,
  values,
}: {
  title: string;
  metrics: MetricDefinition[];
  values: Record<string, number>;
}) {
  return (
    <div className="rounded-[26px] border border-ink/10 bg-white/75 px-5 py-5">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">{title}</p>
      <div className="mt-4 space-y-4">
        {metrics.map((metric) => {
          const value = values[metric.key] ?? metric.initial;
          return (
            <div key={metric.key}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-semibold text-ink">{metric.label}</span>
                <span className="font-mono text-sm text-ink/66">{value}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-mist/70">
                <div
                  className="h-full rounded-full bg-steel"
                  style={{ width: `${Math.max(6, value)}%`, backgroundColor: metric.color ?? '#345264' }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewSheet({
  story,
  ending,
  history,
  publicValues,
  privateValues,
  onRestart,
  onBackToLobby,
}: ReviewSheetProps) {
  return (
    <section className="paper-panel overflow-hidden">
      <div className="border-b border-ink/10 bg-white/65 px-7 py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-rust">结局复盘</p>
            <h2 className="mt-3 font-display text-[3.4rem] leading-none text-ink">{ending.title}</h2>
            <p className="mt-3 max-w-3xl text-base leading-7 text-ink/76">{ending.epithet}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-ink/90"
            >
              <RotateCcw className="h-4 w-4" />
              再开一局
            </button>
            <button
              type="button"
              onClick={onBackToLobby}
              className="rounded-full border border-ink/12 bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink/24"
            >
              返回故事池
            </button>
          </div>
        </div>
        <p className="mt-6 max-w-4xl text-sm leading-7 text-ink/70">{ending.description}</p>
      </div>

      <div className="grid gap-6 border-b border-ink/10 px-7 py-7 xl:grid-cols-2">
        <MetricColumn title="世界账本" metrics={story.publicAttributes} values={publicValues} />
        <MetricColumn title="人格显影" metrics={story.privateAttributes} values={privateValues} />
      </div>

      <div className="border-b border-ink/10 px-7 py-6">
        <div className="flex items-center gap-3 text-ink/70">
          <ScrollText className="h-4 w-4" />
          <p className="text-xs font-bold uppercase tracking-[0.26em]">完整时间线</p>
        </div>
        <p className="mt-3 text-sm leading-6 text-ink/68">
          全部 {history.length} 次关键选择都会被保留，但音量并不相同。真正刺痛的，不是系统的评语，而是你当时亲手点下的原话。
        </p>
      </div>

      <div className="space-y-4 px-7 py-7">
        {history.map((entry, index) => {
          const weight = endingWeight(index, history.length);
          const shellClass =
            weight === 'high'
              ? 'border-rust/25 bg-rust/7'
              : weight === 'medium'
                ? 'border-brass/20 bg-brass/7'
                : 'border-ink/10 bg-white/72';

          return (
            <motion.article
              key={`${entry.sceneId}-${entry.choiceId}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
              className={`rounded-[28px] border px-5 py-5 ${shellClass}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">
                    第 {index + 1} 步 · {entry.sceneTitle}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-ink/72">{entry.choiceLabel}</p>
                </div>
                <span className="metric-chip">{weight === 'high' ? '关键转折' : '滑坡节点'}</span>
              </div>

              <div className="mt-4 rounded-[24px] border border-white/80 bg-white/85 px-5 py-5">
                <div className="flex items-center gap-2 text-rust">
                  <Quote className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-[0.22em]">原声回放</p>
                </div>
                <p className="mt-3 font-display text-[1.75rem] leading-snug text-ink">
                  {entry.spokenJustification}
                </p>
              </div>

              <div className="mt-4 rounded-[24px] border border-ink/10 bg-white/80 px-4 py-4">
                <div className="flex items-center gap-2 text-ink/68">
                  <BarChart3 className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-[0.2em]">因果拼图</p>
                </div>
                <p className="mt-3 text-sm leading-7 text-ink/72">{makeCausalUnit(entry)}</p>
                <p className="mt-3 text-xs text-ink/56">放松的防线: {entry.defenseRelaxed}</p>
              </div>

              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl bg-white/80 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/45">
                    世界快照
                  </p>
                  <div className="mt-2 grid gap-2 text-sm text-ink/68">
                    {story.publicAttributes.map((metric) => (
                      <div key={metric.key} className="flex justify-between gap-3">
                        <span>{metric.label}</span>
                        <span className="font-mono">{entry.publicSnapshot[metric.key] ?? 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/80 px-4 py-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink/45">
                    内在快照
                  </p>
                  <div className="mt-2 grid gap-2 text-sm text-ink/68">
                    {story.privateAttributes.map((metric) => (
                      <div key={metric.key} className="flex justify-between gap-3">
                        <span>{metric.label}</span>
                        <span className="font-mono">{entry.privateSnapshot[metric.key] ?? 0}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
