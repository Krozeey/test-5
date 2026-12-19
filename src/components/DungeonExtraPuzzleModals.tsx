import React, { useCallback, useEffect, useRef, useState } from 'react';
import { retroAudio } from '../game/audio';

// =========================================================================
// PUZZLE MODAL #7: ANCIENT VAULT CODEBREAKER (4-Rune Mastermind Lock)
// =========================================================================

const CIPHER_RUNES = [
  { id: 0, glyph: '◆', label: 'Aether', cls: 'border-cyan-400 bg-cyan-500/20 text-cyan-200' },
  { id: 1, glyph: '▲', label: 'Ember', cls: 'border-orange-400 bg-orange-500/20 text-orange-200' },
  { id: 2, glyph: '●', label: 'Verdant', cls: 'border-emerald-400 bg-emerald-500/20 text-emerald-200' },
  { id: 3, glyph: '★', label: 'Solar', cls: 'border-amber-400 bg-amber-500/20 text-amber-200' },
  { id: 4, glyph: '❖', label: 'Astral', cls: 'border-violet-400 bg-violet-500/20 text-violet-200' },
] as const;

const CODE_LEN = 4;
const MAX_GUESSES = 6;

function generateSecretRuneCode(prevSig: string): number[] {
  for (let attempt = 0; attempt < 8; attempt++) {
    const pool = [0, 1, 2, 3, 4];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const code = pool.slice(0, CODE_LEN);
    if (code.join(',') !== prevSig) return code;
  }
  return [0, 2, 4, 1];
}

interface GuessRow {
  guess: number[];
  exact: number;
  misplaced: number;
}

interface DungeonCipherModalProps {
  isOpen: boolean;
  dungeonLabel: string;
  onSuccess: () => void;
  onFail: () => void;
  onClose: () => void;
}

export const DungeonCipherModal: React.FC<DungeonCipherModalProps> = ({
  isOpen,
  dungeonLabel,
  onSuccess,
  onFail,
  onClose,
}) => {
  const [roundNumber, setRoundNumber] = useState(1);
  const [secret, setSecret] = useState<number[]>(() => generateSecretRuneCode(''));
  const [currentGuess, setCurrentGuess] = useState<number[]>([]);
  const [history, setHistory] = useState<GuessRow[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'failed'>('playing');
  const prevSigRef = useRef('');
  const timerRef = useRef<number | null>(null);

  const startFreshCode = useCallback((nextRound: number) => {
    const code = generateSecretRuneCode(prevSigRef.current);
    prevSigRef.current = code.join(',');
    setSecret(code);
    setCurrentGuess([]);
    setHistory([]);
    setRoundNumber(nextRound);
    setStatus('playing');
    retroAudio.playPuzzleBeep(0);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    prevSigRef.current = '';
    startFreshCode(1);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isOpen, startFreshCode]);

  const handlePickRune = (runeId: number) => {
    if (status !== 'playing') return;
    if (currentGuess.length >= CODE_LEN || currentGuess.includes(runeId)) return;
    const next = [...currentGuess, runeId];
    setCurrentGuess(next);
    retroAudio.playPuzzleBeep(next.length);
  };

  const handleRemoveSlot = (idx: number) => {
    if (status !== 'playing' || idx >= currentGuess.length) return;
    setCurrentGuess(currentGuess.filter((_, i) => i !== idx));
    retroAudio.playPuzzleBeep(0);
  };

  const handleSubmitGuess = () => {
    if (status !== 'playing' || currentGuess.length !== CODE_LEN) return;
    let exact = 0;
    let misplaced = 0;
    for (let i = 0; i < CODE_LEN; i++) {
      if (currentGuess[i] === secret[i]) exact++;
      else if (secret.includes(currentGuess[i])) misplaced++;
    }
    const nextHistory = [...history, { guess: currentGuess, exact, misplaced }];
    setHistory(nextHistory);
    setCurrentGuess([]);

    if (exact === CODE_LEN) {
      setStatus('won');
      retroAudio.playPuzzleUnlock();
      timerRef.current = window.setTimeout(() => {
        onSuccess();
      }, 650);
      return;
    }

    if (nextHistory.length >= MAX_GUESSES) {
      setStatus('failed');
      retroAudio.playPuzzleShock();
      onFail();
      timerRef.current = window.setTimeout(() => {
        startFreshCode(roundNumber + 1);
      }, 1300);
      return;
    }

    retroAudio.playPuzzleBeep(exact > 0 ? 3 : 1);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed left-0 top-0 bottom-0 right-[300px] z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-[500px] bg-[#0b1018] border border-amber-500/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-5 text-slate-100 select-none">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-amber-200">
              Ancient Vault Codebreaker
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>{dungeonLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Lock #{roundNumber}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                Tries {history.length} / {MAX_GUESSES}
              </span>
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

        <div className="mt-3 text-xs text-slate-300">
          Crack the 4-distinct-rune cipher. <span className="text-emerald-300 font-semibold">Exact</span> = right rune &amp; slot;{' '}
          <span className="text-amber-300 font-semibold">Present</span> = right rune, wrong slot.
        </div>

        {status === 'failed' && (
          <div className="mt-3 py-1.5 px-3 bg-red-950/75 border border-red-500/60 text-xs font-semibold text-red-200">
            Cryptex overloaded — Party shocked! Generating a new cipher...
          </div>
        )}
        {status === 'won' && (
          <div className="mt-3 py-1.5 px-3 bg-emerald-950/75 border border-emerald-500/60 text-xs font-semibold text-emerald-200">
            Cipher cracked — Unlocking Boss Gate!
          </div>
        )}

        {/* Guess History */}
        <div className="mt-3 space-y-1.5 bg-[#070a10] p-3 border border-slate-800 min-h-[188px]">
          {Array.from({ length: MAX_GUESSES }, (_, rowIdx) => {
            const row = history[rowIdx];
            if (!row) {
              return (
                <div
                  key={rowIdx}
                  className="flex items-center justify-between px-2 py-1 border border-slate-800/70 bg-slate-900/35 text-xs text-slate-600 font-mono"
                >
                  <span className="tabular-nums">#{rowIdx + 1}</span>
                  <span>— — — —</span>
                  <span>Pending</span>
                </div>
              );
            }
            return (
              <div
                key={rowIdx}
                className="flex items-center justify-between px-2 py-1 border border-slate-800 bg-slate-900/80 text-xs font-mono"
              >
                <span className="text-slate-500 tabular-nums">#{rowIdx + 1}</span>
                <div className="flex items-center gap-1.5">
                  {row.guess.map((rid, i) => {
                    const r = CIPHER_RUNES[rid];
                    return (
                      <span
                        key={i}
                        className={`w-7 h-7 border flex items-center justify-center text-sm font-bold ${r.cls}`}
                        title={r.label}
                      >
                        {r.glyph}
                      </span>
                    );
                  })}
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="text-emerald-300 font-bold">{row.exact} Exact</span>
                  <span className="text-slate-600">/</span>
                  <span className="text-amber-300 font-bold">{row.misplaced} Swap</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Input Slots */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {Array.from({ length: CODE_LEN }, (_, idx) => {
              const rid = currentGuess[idx];
              const rune = rid !== undefined ? CIPHER_RUNES[rid] : null;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!rune || status !== 'playing'}
                  onClick={() => handleRemoveSlot(idx)}
                  className={`w-11 h-11 border-2 flex items-center justify-center text-base font-bold transition-colors ${
                    rune
                      ? `${rune.cls} cursor-pointer`
                      : 'border-slate-700 bg-slate-900 text-slate-600'
                  }`}
                >
                  {rune ? rune.glyph : idx + 1}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled={currentGuess.length !== CODE_LEN || status !== 'playing'}
            onClick={handleSubmitGuess}
            className="px-4 py-2.5 text-xs font-bold bg-amber-600 hover:bg-amber-500 disabled:bg-slate-800 disabled:text-slate-500 text-white border border-amber-400/60 disabled:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Test Code
          </button>
        </div>

        {/* Rune Palette */}
        <div className="mt-3 grid grid-cols-5 gap-2 pt-3 border-t border-slate-800">
          {CIPHER_RUNES.map((rune) => {
            const used = currentGuess.includes(rune.id);
            return (
              <button
                key={rune.id}
                type="button"
                disabled={used || currentGuess.length >= CODE_LEN || status !== 'playing'}
                onClick={() => handlePickRune(rune.id)}
                className={`py-2 border flex flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-opacity ${
                  used
                    ? 'border-slate-800 bg-slate-900/40 text-slate-600 opacity-45'
                    : `${rune.cls} hover:brightness-110 cursor-pointer`
                }`}
              >
                <span className="text-base leading-none">{rune.glyph}</span>
                <span className="text-[10px] leading-none">{rune.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// PUZZLE MODAL #10: HARMONIC CONDUIT MATRIX (4x4 Solvable Lights-Out)
// =========================================================================

const MATRIX_SIZE = 4;
const MATRIX_CELLS = MATRIX_SIZE * MATRIX_SIZE;
const MAX_CONDUIT_MOVES = 20;

function applyConduitToggle(grid: boolean[], idx: number): boolean[] {
  const next = [...grid];
  const r = Math.floor(idx / MATRIX_SIZE);
  const c = idx % MATRIX_SIZE;
  const targets = [idx];
  if (r > 0) targets.push((r - 1) * MATRIX_SIZE + c);
  if (r < MATRIX_SIZE - 1) targets.push((r + 1) * MATRIX_SIZE + c);
  if (c > 0) targets.push(r * MATRIX_SIZE + (c - 1));
  if (c < MATRIX_SIZE - 1) targets.push(r * MATRIX_SIZE + (c + 1));
  for (const t of targets) {
    next[t] = !next[t];
  }
  return next;
}

function generateSolvableConduitBoard(difficulty: number): boolean[] {
  let grid = new Array<boolean>(MATRIX_CELLS).fill(true);
  const scrambleSteps = Math.min(6, 4 + Math.floor(difficulty / 2));
  const indices = Array.from({ length: MATRIX_CELLS }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }
  for (let k = 0; k < scrambleSteps; k++) {
    grid = applyConduitToggle(grid, indices[k]);
  }
  if (grid.every(Boolean)) {
    grid = applyConduitToggle(grid, indices[0]);
  }
  return grid;
}

interface DungeonConduitModalProps {
  isOpen: boolean;
  dungeonLabel: string;
  difficulty: number;
  onSuccess: () => void;
  onFail: () => void;
  onClose: () => void;
}

export const DungeonConduitModal: React.FC<DungeonConduitModalProps> = ({
  isOpen,
  dungeonLabel,
  difficulty,
  onSuccess,
  onFail,
  onClose,
}) => {
  const [roundNumber, setRoundNumber] = useState(1);
  const [initialBoard, setInitialBoard] = useState<boolean[]>(() =>
    generateSolvableConduitBoard(difficulty)
  );
  const [board, setBoard] = useState<boolean[]>(initialBoard);
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'failed'>('playing');
  const timerRef = useRef<number | null>(null);

  const startFreshBoard = useCallback(
    (nextRound: number) => {
      const fresh = generateSolvableConduitBoard(difficulty);
      setInitialBoard(fresh);
      setBoard(fresh);
      setMoves(0);
      setRoundNumber(nextRound);
      setStatus('playing');
      retroAudio.playPuzzleBeep(0);
    },
    [difficulty]
  );

  useEffect(() => {
    if (!isOpen) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    startFreshBoard(1);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [isOpen, startFreshBoard]);

  const handleToggleCell = (idx: number) => {
    if (status !== 'playing') return;
    const nextBoard = applyConduitToggle(board, idx);
    const nextMoves = moves + 1;
    setBoard(nextBoard);
    setMoves(nextMoves);

    if (nextBoard.every(Boolean)) {
      setStatus('won');
      retroAudio.playPuzzleUnlock();
      timerRef.current = window.setTimeout(() => {
        onSuccess();
      }, 650);
      return;
    }

    if (nextMoves >= MAX_CONDUIT_MOVES) {
      setStatus('failed');
      retroAudio.playPuzzleShock();
      onFail();
      timerRef.current = window.setTimeout(() => {
        startFreshBoard(roundNumber + 1);
      }, 1250);
      return;
    }

    retroAudio.playPuzzleBeep(nextBoard.filter(Boolean).length % 5);
  };

  if (!isOpen) return null;

  const litCount = board.filter(Boolean).length;

  return (
    <div
      className="fixed left-0 top-0 bottom-0 right-[300px] z-50 flex items-center justify-center bg-black/75 p-4"
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-[450px] bg-[#0b1018] border border-teal-500/45 shadow-[0_24px_64px_rgba(0,0,0,0.85)] p-5 text-slate-100 select-none">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-800">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-teal-200">
              Harmonic Conduit Matrix
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
              <span>{dungeonLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Lit {litCount} / {MATRIX_CELLS}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Moves {moves} / {MAX_CONDUIT_MOVES}</span>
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

        <div className="mt-3 text-xs text-slate-300">
          Clicking a conduit flips it and its 4 adjacent neighbors. Power all 16 conduits before move {MAX_CONDUIT_MOVES}.
        </div>

        {status === 'failed' && (
          <div className="mt-3 py-1.5 px-3 bg-red-950/75 border border-red-500/60 text-xs font-semibold text-red-200">
            Conduit overload — Party shocked! Scrambling a fresh matrix...
          </div>
        )}
        {status === 'won' && (
          <div className="mt-3 py-1.5 px-3 bg-emerald-950/75 border border-emerald-500/60 text-xs font-semibold text-emerald-200">
            All 16 conduits energized — Unlocking Boss Gate!
          </div>
        )}

        <div className="mt-4 grid grid-cols-4 gap-2.5 bg-[#070a10] p-3.5 border border-slate-800">
          {board.map((isLit, idx) => (
            <button
              key={idx}
              type="button"
              disabled={status !== 'playing'}
              onClick={() => handleToggleCell(idx)}
              className={`h-16 border-2 flex items-center justify-center text-sm font-mono font-bold transition-transform duration-100 active:scale-95 ${
                isLit
                  ? 'bg-teal-500/30 border-teal-300 text-teal-100 shadow-[inset_0_0_14px_rgba(45,212,191,0.45)] hover:bg-teal-500/40 cursor-pointer'
                  : 'bg-slate-900/90 border-slate-700 text-slate-500 hover:border-teal-500/60 cursor-pointer'
              }`}
            >
              {isLit ? 'ON' : 'OFF'}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
          <span className="text-[11px] text-slate-400">
            Guaranteed solvable in {Math.min(6, 4 + Math.floor(difficulty / 2))} clicks from start.
          </span>
          <button
            type="button"
            disabled={status !== 'playing'}
            onClick={() => {
              setBoard(initialBoard);
              retroAudio.playPuzzleBeep(1);
            }}
            className="px-3.5 py-2 text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Reset Matrix
          </button>
        </div>
      </div>
    </div>
  );
};
