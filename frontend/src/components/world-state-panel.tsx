import { AnimatePresence, motion } from 'framer-motion';
import { EyeOff, Route, Sparkles } from 'lucide-react';

import { formatSignedValue } from '../lib/engine';
import type { DeltaChange, MetricDefinition } from '../types/content';

interface WorldStatePanelProps {
  metrics: MetricDefinition[];
  values: Record<string, number>;
  recentChanges: DeltaChange[];
  hiddenShift: boolean;
  regretCount: number;
  historyCount: number;
}

export function WorldStatePanel({
  metrics,
  values,
  recentChanges,
  hiddenShift,
  regretCount,
  historyCount,
}: WorldStatePanelProps) {
  return (
    <section className="paper-panel overflow-hidden">
      <div className="border-b border-ink/10 px-6 py-5">
        <div className="flex items-center gap-3 text-ink/70">
          <span className="rounded-full border border-ink/10 bg-white/80 p-2">
            <Route className="h-4 w-4" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.26em]">世界账本</p>
        </div>
        <p className="mt-3 text-sm leading-6 text-ink/68">
          过程里只公开世界层变化。人格层仍在后台累积，直到结局复盘才显影。
        </p>
      </div>

      <div className="space-y-4 px-6 py-6">
        {metrics.map((metric) => {
          const value = values[metric.key] ?? metric.initial;
          return (
            <div key={metric.key} className="rounded-[22px] border border-ink/10 bg-white/75 px-4 py-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-ink">{metric.label}</p>
                  <p className="mt-1 font-mono text-xs text-ink/48">{metric.key}</p>
                </div>
                <p className="font-display text-3xl leading-none text-ink">{value}</p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist/70">
                <div
                  className="h-full rounded-full bg-steel"
                  style={{ width: `${Math.max(6, value)}%`, backgroundColor: metric.color ?? '#345264' }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-ink/10 px-6 py-5">
        <div className="rounded-[24px] border border-ink/10 bg-ink px-5 py-5 text-white">
          <div className="flex items-center gap-2 text-white/70">
            <EyeOff className="h-4 w-4" />
            <p className="text-xs font-bold uppercase tracking-[0.22em]">隐藏轨迹</p>
          </div>
          <p className="mt-3 text-sm leading-6 text-white/78">
            系统正在记录你如何改变自己。过程里不公开分数，只在结局回照时揭示轨迹。
          </p>
          <div className="mt-4 flex gap-3 text-xs text-white/66">
            <span className="rounded-full border border-white/12 px-3 py-1.5">选择数 {historyCount}</span>
            <span className="rounded-full border border-white/12 px-3 py-1.5">后悔药 {regretCount}</span>
          </div>
        </div>

        <div className="mt-4 min-h-20">
          <AnimatePresence mode="popLayout">
            {recentChanges.length > 0 || hiddenShift ? (
              <motion.div
                key={`${historyCount}-${recentChanges.length}-${hiddenShift}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-[24px] border border-brass/18 bg-brass/10 px-4 py-4"
              >
                <div className="flex items-center gap-2 text-brass">
                  <Sparkles className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-[0.2em]">本步反馈</p>
                </div>
                <div className="mt-3 space-y-2 text-sm text-ink/72">
                  {recentChanges.map((change) => (
                    <div key={change.key} className="flex items-center justify-between">
                      <span>{change.label}</span>
                      <span className="font-mono">{formatSignedValue(change.amount)}</span>
                    </div>
                  ))}
                  {hiddenShift ? <p className="pt-1 text-ink/58">隐藏轨迹已记录，结局时显影。</p> : null}
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

