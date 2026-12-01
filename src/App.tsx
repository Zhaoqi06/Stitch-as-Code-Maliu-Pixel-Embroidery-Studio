import { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ActId, FabricId, StitchGrid, TemplateId } from './types/embroidery';
import {
  cloneGrid,
  getTemplateById,
  MAX_HISTORY_STEPS,
  popHistorySnapshot,
  pushHistorySnapshot,
} from './utils/embroidery';
import { Act1Intro } from './components/Act1Intro';
import { Act2Decode } from './components/Act2Decode';
import { Act3Workshop } from './components/Act3Workshop';
import { Act4Showcase } from './components/Act4Showcase';

function getInitialAct(): ActId {
  if (typeof window === 'undefined') return 1;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 3;
  const rawAct = Number(params.get('act'));
  if (rawAct === 1 || rawAct === 2 || rawAct === 3 || rawAct === 4) {
    return rawAct;
  }
  return 1;
}

export default function App() {
  const [act, setAct] = useState<ActId>(getInitialAct);
  const [fabricId, setFabricId] = useState<FabricId>('cream');
  const [activeTemplateId, setActiveTemplateId] = useState<TemplateId | null>('octagonal-flower');
  const [grid, setGrid] = useState<StitchGrid>(() =>
    cloneGrid(getTemplateById('octagonal-flower').grid)
  );
  const [history, setHistory] = useState<StitchGrid[]>([]);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const handleUpdateGrid = useCallback((nextGrid: StitchGrid, recordHistory = true) => {
    setGrid((current) => {
      if (recordHistory) {
        setHistory((prev) => pushHistorySnapshot(prev, current, MAX_HISTORY_STEPS));
      }
      return nextGrid;
    });
    setActiveTemplateId(null);
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((prev) => {
      const { previous, remaining } = popHistorySnapshot(prev);
      if (previous) {
        setGrid(previous);
        setActiveTemplateId(null);
      }
      return remaining;
    });
  }, []);

  const handleSelectTemplate = useCallback((tplId: TemplateId) => {
    const template = getTemplateById(tplId);
    setGrid((current) => {
      setHistory((prev) => pushHistorySnapshot(prev, current, MAX_HISTORY_STEPS));
      return cloneGrid(template.grid);
    });
    setActiveTemplateId(tplId);
    setFabricId(template.recommendedFabric);
  }, []);

  const progressWidthClass =
    act === 1 ? 'w-1/4' : act === 2 ? 'w-2/4' : act === 3 ? 'w-3/4' : 'w-full';

  return (
    <div
      data-act={act}
      className="desktop-stage-bg flex min-h-dvh w-full items-center justify-center sm:px-4 sm:py-6"
    >
      {/* Mobile-first H5 Exhibition Frame: full-screen on mobile, refined max-w-[430px] frame on desktop */}
      <main className="linen-surface relative flex min-h-dvh w-full max-w-[430px] flex-col overflow-hidden sm:min-h-[820px] sm:max-h-[900px] sm:rounded-[28px] sm:border sm:border-[#E8DEC8]/20 sm:shadow-[0_32px_90px_-20px_rgba(0,0,0,0.75)]">
        {/* Subtle 4-Act Editorial Progress Hairline */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full shrink-0 bg-[#1E1C1A]/8"
        >
          <div
            className={`h-full bg-[#B83B2A] transition-all duration-300 ease-out ${progressWidthClass}`}
          />
        </div>

        {/* Scrollable inner stage */}
        <div className="no-scrollbar flex flex-1 flex-col overflow-y-auto">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={act}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-1 flex-col"
            >
              {act === 1 && <Act1Intro onEnter={() => setAct(2)} />}

              {act === 2 && (
                <Act2Decode onBack={() => setAct(1)} onNext={() => setAct(3)} />
              )}

              {act === 3 && (
                <Act3Workshop
                  grid={grid}
                  fabricId={fabricId}
                  activeTemplateId={activeTemplateId}
                  historyCount={history.length}
                  soundEnabled={soundEnabled}
                  onUpdateGrid={handleUpdateGrid}
                  onUndo={handleUndo}
                  onSelectFabric={setFabricId}
                  onSelectTemplate={handleSelectTemplate}
                  onToggleSound={() => setSoundEnabled((v) => !v)}
                  onBack={() => setAct(2)}
                  onProceed={() => setAct(4)}
                />
              )}

              {act === 4 && (
                <Act4Showcase
                  grid={grid}
                  fabricId={fabricId}
                  onBackToWorkshop={() => setAct(3)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
