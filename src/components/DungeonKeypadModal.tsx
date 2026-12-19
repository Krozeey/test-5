import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { retroAudio } from '../game/audio';

const ROWS = 5;
const COLS = 5;
const TOTAL_CELLS = ROWS * COLS; // 25 squares
const MEMORIZE_SECONDS = 10;

type KeypadPhase = 'memorize' | 'recall' | 'feedback_fail' | 'feedback_win';

interface DungeonKeypadModalProps {
  isOpen: boolean;
  dungeonLabel: string;
  litCount: number;
  onSuccess: () => void;
  onFail: () => void;
  onClose: () => void;
}

function generateDistinctPattern(count: number, prevSignature: string): { cells: Set<number>; signature: string } {
  const safeCount = Math.max(4, Math.min(TOTAL_CELLS - 4, count));
  for (let attempt = 0; attempt < 8; attempt++) {
    const indices = Array.from({ length: TOTAL_CELLS }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    const chosen = indices.slice(0, safeCount).sort((a, b) => a - b);
    const sig = chosen.join(',');
    if (sig !== prevSignature) {
      return { cells: new Set(chosen), signature: sig };
    }
  }
  const fallback = Array.from({ length: safeCount }, (_, i) => i);
  return { cells: new Set(fallback), signature: fallback.join(',') };
}

export const DungeonKeypadModal: React.FC<DungeonKeypadModalProps> = ({
  isOpen,
  dungeonLabel,
  litCount,
  onSuccess,
  onFail,
  onClose,
}) => {
  const [roundNumber, setRoundNumber] = useState(1);
  const [phase, setPhase] = useState<KeypadPhase>('memorize');
  const [targetCells, setTargetCells] = useState<Set<number>>(() => new Set());
  const [selectedCells, setSelectedCells] = useState<Set<number>>(() => new Set());
  const [memorizeLeftMs, setMemorizeLeftMs] = useState(MEMORIZE_SECONDS * 1000);
  const lastSignatureRef = useRef('');
  const timerRef = useRef<number | null>(null);

  const startFreshRound = useCallback(
    (nextRound: number) => {
      const { cells, signature } = generateDistinctPattern(litCount, lastSignatureRef.current);
      lastSignatureRef.current = signature;
      setTargetCells(cells);
      setSelectedCells(new Set());
      setMemorizeLeftMs(MEMORIZE_SECONDS * 1000);
      setRoundNumber(nextRound);
      setPhase('memorize');
      retroAudio.playPuzzleBeep(0);
    },
    [litCount]
  );

  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    lastSignatureRef.current = '';
    startFreshRound(1);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isOpen, startFreshRound]);

  // 10-second smooth memorize countdown
  useEffect(() => {
    if (!isOpen || phase !== 'memorize') return;
    const startMs = performance.now();
    const totalMs = MEMORIZE_SECONDS * 1000;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startMs;
      const rem = Math.max(0, totalMs - elapsed);
      setMemorizeLeftMs(rem);
      if (rem <= 0) {
        setPhase('recall');
        retroAudio.playPuzzleBeep(2);
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, phase, roundNumber]);

  const verifySelection = useCallback(
    (chosen: Set<number>) => {
      if (phase !== 'recall') return;
      const allCorrect =
        chosen.size === targetCells.size &&
        Array.from(targetCells).every((idx) => chosen.has(idx));

      if (allCorrect) {
        setPhase('feedback_win');
        retroAudio.playPuzzleUnlock();
        timerRef.current = window.setTimeout(() => {
          onSuccess();
        }, 680);
      } else {
        setPhase('feedback_fail');
        retroAudio.playPuzzleShock();
        onFail();
        timerRef.current = window.setTimeout(() => {
          startFreshRound(roundNumber + 1);
        }, 1250);
      }
    },
    [onFail, onSuccess, phase, roundNumber, startFreshRound, targetCells]
  );

  const handleCellClick = (cellIdx: number) => {
    if (phase !== 'recall') return;
    const next = new Set(selectedCells);
    if (next.has(cellIdx)) {
      next.delete(cellIdx);
      setSelectedCells(next);
      retroAudio.playPuzzleBeep(1);
      return;
    }
    if (next.size >= targetCells.size) return;
    next.add(cellIdx);
    setSelectedCells(next);
    retroAudio.playPuzzleBeep(next.size);

    if (next.size === targetCells.size) {
      verifySelection(next);
    }
  };

  const progressPct = useMemo(
    () => Math.max(0, Math.min(100, (memorizeLeftMs / (MEMORIZE_SECONDS * 1000)) * 100)),
    [memorizeLeftMs]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed left-0 top-0 bottom-0 right-[300px] z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-[500px] bg-[#0b1018] border border-cyan-500/40 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-5 text-slate-100 select-none">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-cyan-200">
              Boss Gate Security Keypad
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>{dungeonLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Attempt #{roundNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{targetCells.size} Targets</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-slate-300 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Step Back
          </button>
        </div>

        {/* Status Banner & 10s Memorize Timer */}
        <div className="mt-4">
          {phase === 'memorize' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-cyan-300">Memorize the lit squares</span>
                <span className="font-mono text-sm text-amber-300 tabular-nums">
                  {(memorizeLeftMs / 1000).toFixed(1)}s
                </span>
              </div>
              <div className="w-full h-2 bg-slate-900 border border-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-none"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {phase === 'recall' && (
            <div className="flex items-center justify-between text-xs font-semibold py-1">
              <span className="text-amber-300">
                Click the {targetCells.size} squares from memory
              </span>
              <span className="font-mono text-sm text-cyan-300 tabular-nums">
                Selected {selectedCells.size} / {targetCells.size}
              </span>
            </div>
          )}

          {phase === 'feedback_fail' && (
            <div className="py-1.5 px-3 bg-red-950/70 border border-red-500/60 text-xs font-semibold text-red-200 flex items-center justify-between">
              <span>Wrong pattern — Party shocked! Loading new grid...</span>
              <span className="font-mono text-red-300">ERROR</span>
            </div>
          )}

          {phase === 'feedback_win' && (
            <div className="py-1.5 px-3 bg-emerald-950/70 border border-emerald-500/60 text-xs font-semibold text-emerald-200 flex items-center justify-between">
              <span>Pattern verified — Unlocking Boss Gate!</span>
              <span className="font-mono text-emerald-300">UNLOCKED</span>
            </div>
          )}
        </div>

        {/* 5x6 Keypad Grid (30 Squares) */}
        <div
          className="mt-4 grid gap-2 bg-[#070a10] p-3 border border-slate-800"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: TOTAL_CELLS }, (_, idx) => {
            const isTarget = targetCells.has(idx);
            const isSelected = selectedCells.has(idx);

            let cellStyle =
              'bg-slate-900/90 border-slate-700/80 text-slate-600 hover:border-slate-500';
            let glyph = '·';

            if (phase === 'memorize') {
              if (isTarget) {
                cellStyle =
                  'bg-cyan-500/25 border-cyan-300 text-cyan-200 shadow-[inset_0_0_14px_rgba(34,211,238,0.45)]';
                glyph = '◆';
              } else {
                cellStyle = 'bg-slate-900/70 border-slate-800 text-slate-700';
              }
            } else if (phase === 'recall') {
              if (isSelected) {
                cellStyle =
                  'bg-amber-500/25 border-amber-300 text-amber-200 shadow-[inset_0_0_12px_rgba(251,191,36,0.4)]';
                glyph = '◆';
              } else {
                cellStyle =
                  'bg-slate-900/90 border-slate-700 text-slate-500 hover:bg-slate-800 hover:border-cyan-400/70 cursor-pointer';
              }
            } else if (phase === 'feedback_win') {
              if (isTarget) {
                cellStyle =
                  'bg-emerald-500/35 border-emerald-300 text-emerald-100 shadow-[inset_0_0_14px_rgba(16,185,129,0.5)]';
                glyph = '✓';
              } else {
                cellStyle = 'bg-slate-900/60 border-slate-800 text-slate-700';
              }
            } else if (phase === 'feedback_fail') {
              if (isSelected && isTarget) {
                cellStyle = 'bg-emerald-500/30 border-emerald-400 text-emerald-200';
                glyph = '✓';
              } else if (isSelected && !isTarget) {
                cellStyle = 'bg-red-500/35 border-red-400 text-red-100';
                glyph = '✕';
              } else if (!isSelected && isTarget) {
                cellStyle = 'bg-amber-500/25 border-amber-400/80 text-amber-200';
                glyph = '◈';
              } else {
                cellStyle = 'bg-slate-900/50 border-slate-800 text-slate-700';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={phase !== 'recall'}
                onClick={() => handleCellClick(idx)}
                aria-label={`Grid square ${idx + 1}`}
                className={`h-12 sm:h-13 border-2 flex items-center justify-center text-base font-mono font-bold transition-transform duration-100 active:scale-95 ${cellStyle}`}
              >
                {glyph}
              </button>
            );
          })}
        </div>

        {/* Footer Controls */}
        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <span className="text-[11px] text-slate-400">
            Wrong pattern shocks the entire party and resets with a new layout.
          </span>
          {phase === 'memorize' ? (
            <button
              type="button"
              onClick={() => {
                setPhase('recall');
                retroAudio.playPuzzleBeep(2);
              }}
              className="px-4 py-2 text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-400/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Ready Early
            </button>
          ) : phase === 'recall' ? (
            <button
              type="button"
              onClick={() => verifySelection(selectedCells)}
              className="px-4 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-500 text-white border border-amber-400/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Verify Code
            </button>
          ) : (
            <span className="text-xs font-mono font-bold text-slate-400 whitespace-nowrap">
              {phase === 'feedback_win' ? 'Opening...' : 'Resetting...'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
