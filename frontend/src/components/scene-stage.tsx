import { AnimatePresence, motion } from 'framer-motion';
import { EyeOff, GitBranch, Quote, RotateCcw } from 'lucide-react';

import type { Choice, Scene, Story } from '../types/content';

interface SceneStageProps {
  story: Story;
  scene: Scene;
  historyCount: number;
  canUndo: boolean;
  loading: boolean;
  onChoose: (choice: Choice) => void;
  onUndo: () => void;
}

export function SceneStage({
  story,
  scene,
  historyCount,
  canUndo,
  loading,
  onChoose,
  onUndo,
}: SceneStageProps) {
  return (
    <section className="paper-panel overflow-hidden">
      <div className="border-b border-ink/10 px-7 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.26em] text-ink/45">
              {story.domain} · {story.role}
            </p>
            <h2 className="mt-2 font-display text-[2.8rem] leading-none text-ink">{scene.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="metric-chip">
              第 {scene.index} / {story.scenes.length} 步
            </span>
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo || loading}
              className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white/80 px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink/25 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" />
              后悔药
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={scene.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
          className="px-7 py-7"
        >
          <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
            <div className="space-y-6">
              {scene.contextQuote ? (
                <div className="rounded-[24px] border border-rust/16 bg-rust/6 px-5 py-5">
                  <div className="flex items-center gap-2 text-rust">
                    <Quote className="h-4 w-4" />
                    <p className="text-xs font-bold uppercase tracking-[0.22em]">现场原话</p>
                  </div>
                  <p className="mt-3 font-display text-3xl leading-tight text-ink">{scene.contextQuote}</p>
                </div>
              ) : null}

              <article className="rounded-[28px] border border-ink/10 bg-white/72 px-6 py-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-ink/45">
                  当前场景
                </p>
                <p className="mt-4 text-[1.05rem] leading-8 text-ink/78">{scene.narrative}</p>
              </article>

              <div className="rounded-[28px] border border-ink/10 bg-white/72 px-6 py-6">
                <div className="flex items-center gap-2 text-ink/62">
                  <GitBranch className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-[0.22em]">可选路径</p>
                </div>
                <div className="mt-4 grid gap-4">
                  {scene.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => onChoose(choice)}
                      disabled={loading}
                      className="group rounded-[24px] border border-ink/10 bg-paper px-5 py-5 text-left transition-colors hover:border-rust/30 hover:bg-white disabled:opacity-60"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-base font-semibold text-ink">{choice.label}</p>
                          <p className="mt-3 text-sm leading-6 text-ink/68">{choice.summary}</p>
                        </div>
                        <span className="metric-chip border-rust/18 bg-rust/8 text-rust">
                          {choice.nextPressureType}
                        </span>
                      </div>
                      <div className="mt-5 rounded-[20px] border border-white/80 bg-white/80 px-4 py-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-ink/40">
                          玩家原话
                        </p>
                        <p className="mt-2 font-display text-[1.65rem] leading-snug text-ink">
                          {choice.spokenJustification}
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2 text-xs text-ink/55">
                        <span className="rounded-full bg-white/85 px-3 py-1.5">
                          压力入口: {choice.nextPressureType}
                        </span>
                        <span className="rounded-full bg-white/85 px-3 py-1.5">
                          该选择会改变后续局面
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-4">
              <div className="rounded-[28px] border border-ink/10 bg-white/72 px-5 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">剧情骨架</p>
                <dl className="mt-4 space-y-4 text-sm text-ink/70">
                  <div>
                    <dt className="font-semibold text-ink">第一次妥协</dt>
                    <dd className="mt-1 leading-6">{story.card.firstCompromise}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">隐藏主轴</dt>
                    <dd className="mt-1 leading-6">{story.card.hiddenAxis}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-ink">已做选择</dt>
                    <dd className="mt-1 leading-6">{historyCount} 次</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-[28px] border border-ink/10 bg-ink px-5 py-5 text-white">
                <div className="flex items-center gap-2 text-white/70">
                  <EyeOff className="h-4 w-4" />
                  <p className="text-xs font-bold uppercase tracking-[0.22em]">隐藏账本</p>
                </div>
                <p className="mt-3 text-sm leading-6 text-white/78">
                  内在轨迹会被持续记录，但过程里不会直接给出人格评分。真正的显影留在结局复盘。
                </p>
              </div>

              <div className="rounded-[28px] border border-ink/10 bg-white/72 px-5 py-5">
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">当前压力</p>
                <ul className="mt-4 space-y-3">
                  {scene.pressureContext.map((item) => (
                    <li
                      key={item}
                      className="rounded-2xl border border-ink/8 bg-paper px-4 py-3 text-sm leading-6 text-ink/68"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
