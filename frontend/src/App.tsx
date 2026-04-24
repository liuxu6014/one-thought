import { AlertTriangle, Landmark, Network, ScrollText } from 'lucide-react';
import { useEffect } from 'react';

import { ReviewSheet } from './components/review-sheet';
import { SavePanel } from './components/save-panel';
import { SceneStage } from './components/scene-stage';
import { StoryLobby } from './components/story-lobby';
import { WorldStatePanel } from './components/world-state-panel';
import { getSceneById } from './lib/engine';
import { useGameStore } from './store/game-store';

function EmptyState() {
  return (
    <section className="paper-panel overflow-hidden">
      <div className="border-b border-ink/10 px-7 py-6">
        <div className="flex items-center gap-3 text-ink/70">
          <span className="rounded-full border border-ink/10 bg-white/80 p-2">
            <Landmark className="h-4 w-4" />
          </span>
          <p className="text-xs font-bold uppercase tracking-[0.28em]">项目起点</p>
        </div>
        <h1 className="mt-4 max-w-4xl font-display text-[3.9rem] leading-[0.95] text-ink">
          一念之间，不是问你对不对，而是问你会怎么一步步说服自己。
        </h1>
      </div>

      <div className="grid gap-6 px-7 py-7 xl:grid-cols-[1.3fr_0.95fr]">
        <article className="rounded-[28px] border border-ink/10 bg-white/75 px-6 py-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">产品定义</p>
          <p className="mt-4 text-lg leading-8 text-ink/74">
            这是一个以基层权力、组织责任和真实两难为核心的互动叙事决策游戏。你在高压节点里做出一连串看似成熟的判断，世界会立刻回应，而人格只会在结局时缓慢显影。
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] bg-paper px-5 py-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">世界账本</p>
              <p className="mt-3 text-sm leading-6 text-ink/68">
                过程里公开显示。你能看到公信力、进度、协同关系、安全余度这些现实指标如何立刻波动。
              </p>
            </div>
            <div className="rounded-[24px] bg-paper px-5 py-5">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-ink/45">人格账本</p>
              <p className="mt-3 text-sm leading-6 text-ink/68">
                过程里只记录，不宣告。真正的刺痛留在复盘页，由你的原话和因果链自己发声。
              </p>
            </div>
          </div>
        </article>

        <aside className="space-y-4">
          <div className="rounded-[28px] border border-rust/18 bg-rust/7 px-5 py-5">
            <div className="flex items-center gap-2 text-rust">
              <Network className="h-4 w-4" />
              <p className="text-xs font-bold uppercase tracking-[0.22em]">当前实现</p>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/72">
              <li>3 条可试玩样板剧情</li>
              <li>首季 12 条内容卡</li>
              <li>后悔药回退</li>
              <li>结局复盘与因果拼图</li>
              <li>本地文件存档 API</li>
            </ul>
          </div>

          <div className="rounded-[28px] border border-ink/10 bg-white/75 px-5 py-5">
            <div className="flex items-center gap-2 text-ink/68">
              <ScrollText className="h-4 w-4" />
              <p className="text-xs font-bold uppercase tracking-[0.22em]">玩法骨架</p>
            </div>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-ink/70">
              <li>1. 灰区问题出现，你做出第一次分类降格。</li>
              <li>2. 系统、他人与世界分别以轻微方式记住它。</li>
              <li>3. 你在看见代价之后，仍然有理由继续前进。</li>
              <li>4. 结局时，你才听见自己一路都在说同一种话。</li>
            </ol>
          </div>
        </aside>
      </div>
    </section>
  );
}

function App() {
  const {
    storyCards,
    story,
    currentSceneId,
    publicValues,
    privateValues,
    history,
    regretStack,
    ending,
    saves,
    recentPublicChanges,
    hiddenShift,
    loadingCards,
    loadingStory,
    saving,
    error,
    loadStoryCards,
    loadSaves,
    startStory,
    chooseOption,
    undo,
    clearRun,
    saveCurrentGame,
    loadSavedGame,
  } = useGameStore();

  useEffect(() => {
    void loadStoryCards();
    void loadSaves();
  }, [loadStoryCards, loadSaves]);

  const currentScene = getSceneById(story, currentSceneId);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/45 bg-paperStrong/80 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.34em] text-rust">one-thought</p>
            <p className="mt-1 text-sm text-ink/62">
              真实两难、后悔药机制、隐藏人格显影的互动叙事 MVP
            </p>
          </div>
          {story ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="metric-chip">{story.domain}</span>
              <span className="metric-chip">{story.role}</span>
              <span className="metric-chip">{story.moldPrimary}</span>
            </div>
          ) : null}
        </div>
      </header>

      <main className="mx-auto flex max-w-[1500px] flex-col gap-6 px-4 py-6 xl:flex-row">
        <div className="xl:w-[360px] xl:flex-none">
          <StoryLobby
            cards={storyCards}
            activeStoryId={story?.id ?? null}
            loading={loadingStory || loadingCards}
            onSelectStory={startStory}
          />
        </div>

        <div className="min-w-0 flex-1">
          {error ? (
            <div className="mb-6 flex items-start gap-3 rounded-[24px] border border-rust/25 bg-rust/10 px-5 py-4 text-sm leading-6 text-ink/75">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-rust" />
              <p>{error}</p>
            </div>
          ) : null}

          {!story ? <EmptyState /> : null}

          {story && ending ? (
            <ReviewSheet
              story={story}
              ending={ending}
              history={history}
              publicValues={publicValues}
              privateValues={privateValues}
              onRestart={() => {
                void startStory(story.id);
              }}
              onBackToLobby={clearRun}
            />
          ) : null}

          {story && !ending && currentScene ? (
            <SceneStage
              story={story}
              scene={currentScene}
              historyCount={history.length}
              canUndo={regretStack.length > 0}
              loading={loadingStory}
              onChoose={chooseOption}
              onUndo={undo}
            />
          ) : null}
        </div>

        <div className="space-y-6 xl:w-[330px] xl:flex-none">
          {story ? (
            <>
              <WorldStatePanel
                metrics={story.publicAttributes}
                values={publicValues}
                recentChanges={recentPublicChanges}
                hiddenShift={hiddenShift}
                regretCount={regretStack.length}
                historyCount={history.length}
              />
              <SavePanel
                currentStoryId={story.id}
                saves={saves}
                saving={saving}
                disabled={Boolean(ending) || !currentScene}
                onSave={saveCurrentGame}
                onLoad={loadSavedGame}
              />
            </>
          ) : (
            <section className="paper-panel px-6 py-6">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-ink/45">执行状态</p>
              <ul className="mt-4 space-y-3 text-sm leading-6 text-ink/68">
                <li>前端: React + Zustand + Tailwind + Framer Motion</li>
                <li>后端: FastAPI + Pydantic + JSON 内容层</li>
                <li>内容: 3 条样板剧情 + 12 条故事卡</li>
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
