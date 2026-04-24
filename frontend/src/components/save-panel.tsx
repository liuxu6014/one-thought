import { Download, Save } from 'lucide-react';

import type { SavedGame } from '../types/content';

interface SavePanelProps {
  currentStoryId: string | null;
  saves: SavedGame[];
  saving: boolean;
  disabled: boolean;
  onSave: () => Promise<void>;
  onLoad: (saveId: string) => Promise<void>;
}

function formatSaveTime(value: string) {
  return new Date(value).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SavePanel({
  currentStoryId,
  saves,
  saving,
  disabled,
  onSave,
  onLoad,
}: SavePanelProps) {
  const relevantSaves = currentStoryId
    ? saves.filter((save) => save.storyId === currentStoryId).slice(0, 5)
    : saves.slice(0, 5);

  return (
    <section className="paper-panel overflow-hidden">
      <div className="border-b border-ink/10 px-6 py-5">
        <p className="text-xs font-bold uppercase tracking-[0.26em] text-ink/45">存档</p>
        <p className="mt-3 text-sm leading-6 text-ink/68">
          当前实现为本地文件存档，用于验证剧情引擎状态快照与回读流程。
        </p>
        <button
          type="button"
          onClick={() => {
            void onSave();
          }}
          disabled={disabled || saving}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? '保存中...' : '保存此局'}
        </button>
      </div>
      <div className="space-y-3 px-5 py-5">
        {relevantSaves.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-ink/14 bg-white/70 px-4 py-5 text-sm leading-6 text-ink/56">
            还没有可用存档。开始一局后，可以随时把当前状态快照写入本地。
          </div>
        ) : (
          relevantSaves.map((save) => (
            <div
              key={save.id}
              className="rounded-[24px] border border-ink/10 bg-white/72 px-4 py-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{save.slotName}</p>
                  <p className="mt-1 text-xs text-ink/52">{formatSaveTime(save.updatedAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void onLoad(save.id);
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink/24"
                >
                  <Download className="h-3.5 w-3.5" />
                  载入
                </button>
              </div>
              <p className="mt-3 text-xs leading-5 text-ink/58">
                已保存 {save.history.length} 次选择，当前场景 {save.currentSceneId}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

