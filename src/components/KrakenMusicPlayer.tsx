import React, { useEffect, useRef } from 'react';

interface KrakenMusicPlayerProps {
  active: boolean;
  volumePercent: number; // 0..100 already scaled by master * worldBossMusic * 0.9
  muted: boolean;
  startedAtMs?: number; // Shared instance start timestamp (ms) so all players stay synced
  instanceKey?: string; // Identifies which world boss instance is active
  fadeOutOnStop?: boolean; // Fade out gracefully (e.g. boss died) vs immediate stop (e.g. left arena)
}

const KRAKEN_VIDEO_ID = '9gBTKiVqprE';
const FADE_OUT_MS = 2600;
const FADE_STEP_MS = 100;
const LOOP_CHECK_INTERVAL_MS = 350;
const LOOP_CROSSFADE_LEAD_SEC = 1.45;
const DRIFT_CHECK_INTERVAL_MS = 15000;
const DRIFT_TOLERANCE_SEC = 5.5;
const MIN_SEEK_COOLDOWN_MS = 8000;
const INSTANCE_RESET_THRESHOLD_MS = 5000;
const FRESH_START_SKIP_SEEK_SEC = 1.5;

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (v: number) => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime?: () => number;
  getDuration?: () => number;
  getPlayerState?: () => number;
  mute: () => void;
  unMute: () => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { data: number; target: YTPlayerInstance }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: { ENDED: number; PLAYING: number; PAUSED: number };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
    __ropYtReadyCallbacks?: Array<() => void>;
  }
}

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    window.__ropYtReadyCallbacks = window.__ropYtReadyCallbacks ?? [];
    window.__ropYtReadyCallbacks.push(resolve);

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const prevHandler = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevHandler?.();
        const cbs = window.__ropYtReadyCallbacks ?? [];
        window.__ropYtReadyCallbacks = [];
        for (const cb of cbs) cb();
      };
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });
}

function computeTargetOffsetSec(
  player: YTPlayerInstance,
  startedAtMs: number | undefined
): { targetSec: number; hasDuration: boolean; duration: number } {
  if (!startedAtMs || startedAtMs <= 0) {
    return { targetSec: 0, hasDuration: false, duration: 0 };
  }
  const elapsed = Math.max(0, (Date.now() - startedAtMs) / 1000);
  try {
    const dur = player.getDuration?.() ?? 0;
    if (Number.isFinite(dur) && dur > 5) {
      return { targetSec: elapsed % dur, hasDuration: true, duration: dur };
    }
  } catch {
    // ignore duration lookup issues
  }
  return { targetSec: elapsed, hasDuration: false, duration: 0 };
}

export const KrakenMusicPlayer: React.FC<KrakenMusicPlayerProps> = ({
  active,
  volumePercent,
  muted,
  startedAtMs,
  instanceKey,
  fadeOutOnStop = false,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const activeRef = useRef(active);
  const volumeRef = useRef(volumePercent);
  const mutedRef = useRef(muted);
  const startedAtRef = useRef<number | undefined>(startedAtMs);
  const fadeOutOnStopRef = useRef(fadeOutOnStop);
  const currentAppliedVolRef = useRef(0);
  const fadeTimerRef = useRef<number | null>(null);
  const loopCrossfadeTimerRef = useRef<number | null>(null);
  const lastInstanceIdRef = useRef<string>('');
  const lastStartedAtRef = useRef<number>(0);
  const wasActiveRef = useRef(false);
  const needsInitialSyncRef = useRef(true);
  const lastSeekMsRef = useRef(0);
  const lastUnlockAttemptMsRef = useRef(0);
  const isFadingOutRef = useRef(false);
  const isLoopTransitioningRef = useRef(false);

  activeRef.current = active;
  volumeRef.current = Math.max(0, Math.min(100, Math.round(volumePercent)));
  mutedRef.current = muted;
  startedAtRef.current = startedAtMs;
  fadeOutOnStopRef.current = fadeOutOnStop;

  const clearFadeTimer = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    isFadingOutRef.current = false;
  };

  const clearLoopCrossfadeTimer = () => {
    if (loopCrossfadeTimerRef.current !== null) {
      window.clearInterval(loopCrossfadeTimerRef.current);
      loopCrossfadeTimerRef.current = null;
    }
    isLoopTransitioningRef.current = false;
  };

  // Volume-only update: NEVER seeks or interrupts playback.
  const applyVolumeOnly = () => {
    const p = playerRef.current;
    if (
      !p ||
      !readyRef.current ||
      !activeRef.current ||
      isFadingOutRef.current ||
      isLoopTransitioningRef.current
    ) {
      return;
    }
    try {
      const effVol = mutedRef.current ? 0 : volumeRef.current;
      if (effVol === currentAppliedVolRef.current) return;
      currentAppliedVolRef.current = effVol;
      p.setVolume(effVol);
      if (effVol <= 0) {
        p.mute();
      } else {
        p.unMute();
      }
    } catch {
      // ignore iframe timing errors
    }
  };

  // Smoothly cross-fade at the end of the track back to the upbeat start while the boss is still alive.
  const triggerSmoothLoopTransition = () => {
    const p = playerRef.current;
    if (!p || !readyRef.current || !activeRef.current || isLoopTransitioningRef.current) return;
    isLoopTransitioningRef.current = true;
    lastSeekMsRef.current = Date.now();
    needsInitialSyncRef.current = false;

    const targetVol = mutedRef.current ? 0 : volumeRef.current;
    if (targetVol <= 0) {
      try {
        p.seekTo(0, true);
        p.playVideo();
      } catch {
        // ignore
      }
      isLoopTransitioningRef.current = false;
      return;
    }

    const downSteps = 5;
    const upSteps = 7;
    let step = 0;
    let sought = false;

    if (loopCrossfadeTimerRef.current !== null) {
      window.clearInterval(loopCrossfadeTimerRef.current);
    }

    loopCrossfadeTimerRef.current = window.setInterval(() => {
      const player = playerRef.current;
      if (!player || !activeRef.current) {
        clearLoopCrossfadeTimer();
        return;
      }
      const liveTargetVol = mutedRef.current ? 0 : volumeRef.current;
      step++;
      try {
        if (step <= downSteps) {
          const frac = 1 - (step / downSteps) * 0.82;
          const v = Math.round(liveTargetVol * frac);
          currentAppliedVolRef.current = v;
          player.setVolume(v);
        } else if (!sought) {
          sought = true;
          lastSeekMsRef.current = Date.now();
          player.seekTo(0, true);
          player.playVideo();
        } else {
          const upStep = step - downSteps;
          const frac = Math.min(1, 0.18 + (upStep / upSteps) * 0.82);
          const v = Math.round(liveTargetVol * frac);
          currentAppliedVolRef.current = v;
          player.setVolume(v);
          if (upStep >= upSteps) {
            clearLoopCrossfadeTimer();
          }
        }
      } catch {
        clearLoopCrossfadeTimer();
      }
    }, 65);
  };

  // Single controlled sync seek — only runs once playback is actually PLAYING & duration is known.
  const performSyncSeekIfNeeded = (force: boolean) => {
    const p = playerRef.current;
    if (!p || !readyRef.current || !activeRef.current || isLoopTransitioningRef.current) return;
    const now = Date.now();
    if (!force && now - lastSeekMsRef.current < MIN_SEEK_COOLDOWN_MS) return;

    try {
      const state = p.getPlayerState?.();
      if (!force && state !== 1) return;

      const { targetSec, hasDuration, duration } = computeTargetOffsetSec(p, startedAtRef.current);
      if (!hasDuration && !force) return;

      const curSec = p.getCurrentTime?.() ?? 0;

      // Never trigger a drift seek right next to the loop seam (within 3s of start/end)
      if (!force && hasDuration && (curSec < 3.0 || curSec > duration - 3.0)) {
        needsInitialSyncRef.current = false;
        return;
      }

      if (needsInitialSyncRef.current) {
        needsInitialSyncRef.current = false;
        if (targetSec < FRESH_START_SKIP_SEEK_SEC && curSec < 3.0) {
          return;
        }
        if (hasDuration && Math.abs(curSec - targetSec) > 1.8) {
          lastSeekMsRef.current = now;
          p.seekTo(targetSec, true);
        }
        return;
      }

      if (!hasDuration) return;
      let drift = Math.abs(curSec - targetSec);
      if (duration > 5 && drift > duration / 2) {
        drift = duration - drift;
      }
      if (drift > DRIFT_TOLERANCE_SEC) {
        lastSeekMsRef.current = now;
        p.seekTo(targetSec, true);
      }
    } catch {
      // ignore iframe timing errors
    }
  };

  const startFadeOutAndPause = () => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    clearLoopCrossfadeTimer();
    clearFadeTimer();

    const startVol = Math.max(0, currentAppliedVolRef.current);
    if (startVol <= 0) {
      try {
        p.setVolume(0);
        p.mute();
        p.pauseVideo();
      } catch {
        // ignore
      }
      return;
    }

    isFadingOutRef.current = true;
    const totalSteps = Math.max(1, Math.round(FADE_OUT_MS / FADE_STEP_MS));
    let step = 0;
    fadeTimerRef.current = window.setInterval(() => {
      step++;
      const frac = Math.max(0, 1 - step / totalSteps);
      const nextVol = Math.round(startVol * frac);
      currentAppliedVolRef.current = nextVol;
      try {
        if (nextVol <= 0) {
          p.setVolume(0);
          p.mute();
          p.pauseVideo();
        } else {
          p.setVolume(nextVol);
        }
      } catch {
        clearFadeTimer();
        return;
      }
      if (step >= totalSteps) {
        clearFadeTimer();
      }
    }, FADE_STEP_MS);
  };

  const startPlayback = () => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    try {
      clearLoopCrossfadeTimer();
      clearFadeTimer();
      const effVol = mutedRef.current ? 0 : volumeRef.current;
      currentAppliedVolRef.current = effVol;
      p.setVolume(effVol);
      if (effVol <= 0) {
        p.mute();
        p.pauseVideo();
        return;
      }
      p.unMute();
      p.playVideo();
    } catch {
      // ignore iframe timing errors
    }
  };

  const stopPlayback = () => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;
    clearLoopCrossfadeTimer();
    try {
      if (fadeOutOnStopRef.current && currentAppliedVolRef.current > 0) {
        startFadeOutAndPause();
      } else if (!isFadingOutRef.current) {
        currentAppliedVolRef.current = 0;
        p.setVolume(0);
        p.mute();
        p.pauseVideo();
      }
    } catch {
      // ignore iframe timing errors
    }
  };

  useEffect(() => {
    const id = instanceKey ?? '';
    const ts = startedAtMs ?? 0;
    const prevId = lastInstanceIdRef.current;
    const prevTs = lastStartedAtRef.current;

    const bossChanged = prevId !== '' && id !== prevId;
    const timestampJumped =
      ts > 0 && prevTs > 0 && Math.abs(ts - prevTs) > INSTANCE_RESET_THRESHOLD_MS;

    lastInstanceIdRef.current = id;
    if (ts > 0) {
      lastStartedAtRef.current = ts;
    }

    if (bossChanged || timestampJumped) {
      needsInitialSyncRef.current = true;
      lastSeekMsRef.current = 0;
      if (active && readyRef.current) {
        const p = playerRef.current;
        try {
          if (p) {
            const { targetSec, hasDuration } = computeTargetOffsetSec(p, ts);
            if (hasDuration && targetSec < FRESH_START_SKIP_SEEK_SEC) {
              p.seekTo(0, true);
              needsInitialSyncRef.current = false;
            } else {
              performSyncSeekIfNeeded(true);
            }
            startPlayback();
          }
        } catch {
          // ignore
        }
      }
    }
  }, [instanceKey, startedAtMs, active]);

  useEffect(() => {
    if (!active) {
      if (wasActiveRef.current) {
        wasActiveRef.current = false;
        stopPlayback();
      }
      return;
    }

    const entering = !wasActiveRef.current;
    wasActiveRef.current = true;
    if (entering) {
      needsInitialSyncRef.current = true;
      lastSeekMsRef.current = 0;
    }

    let cancelled = false;
    const ensurePlayer = async () => {
      await loadYouTubeIframeApi();
      if (cancelled || !hostRef.current) return;
      if (playerRef.current) {
        if (entering) {
          startPlayback();
        }
        return;
      }
      if (!window.YT || typeof window.YT.Player !== 'function') return;

      const mountEl = document.createElement('div');
      hostRef.current.innerHTML = '';
      hostRef.current.appendChild(mountEl);

      const playerVars: Record<string, string | number> = {
        autoplay: 1,
        controls: 0,
        loop: 1,
        playlist: KRAKEN_VIDEO_ID,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
      };
      if (typeof window !== 'undefined' && /^https?:\/\//.test(window.location.origin)) {
        playerVars.origin = window.location.origin;
      }

      playerRef.current = new window.YT.Player(mountEl, {
        height: 200,
        width: 200,
        videoId: KRAKEN_VIDEO_ID,
        playerVars,
        events: {
          onReady: () => {
            readyRef.current = true;
            if (activeRef.current) {
              startPlayback();
            } else {
              stopPlayback();
            }
          },
          onStateChange: (ev) => {
            if (!activeRef.current) return;
            if (ev.data === 1) {
              applyVolumeOnly();
              performSyncSeekIfNeeded(false);
            }
            // Fallback seamless loop if YouTube ever reaches ENDED state while boss is alive
            if (ev.data === 0) {
              try {
                lastSeekMsRef.current = Date.now();
                needsInitialSyncRef.current = false;
                ev.target.seekTo(0, true);
                ev.target.playVideo();
                applyVolumeOnly();
              } catch {
                // ignore
              }
            }
          },
          onError: () => {
            // fail silently if network blocks YouTube
          },
        },
      });
    };

    void ensurePlayer();

    // Pre-end seamless loop watcher: smoothly transitions before hitting YouTube end screen
    const loopTimer = window.setInterval(() => {
      const p = playerRef.current;
      if (!activeRef.current || !readyRef.current || !p || isLoopTransitioningRef.current) return;
      try {
        if (p.getPlayerState?.() !== 1) return;
        const dur = p.getDuration?.() ?? 0;
        const cur = p.getCurrentTime?.() ?? 0;
        if (Number.isFinite(dur) && dur > 10 && cur >= dur - LOOP_CROSSFADE_LEAD_SEC) {
          triggerSmoothLoopTransition();
        }
      } catch {
        // ignore
      }
    }, LOOP_CHECK_INTERVAL_MS);

    const driftTimer = window.setInterval(() => {
      if (activeRef.current && readyRef.current) {
        performSyncSeekIfNeeded(false);
      }
    }, DRIFT_CHECK_INTERVAL_MS);

    const onUnlock = () => {
      if (!activeRef.current || !readyRef.current) return;
      const now = Date.now();
      if (now - lastUnlockAttemptMsRef.current < 1500) return;
      const p = playerRef.current;
      if (!p) return;
      try {
        const effVol = mutedRef.current ? 0 : volumeRef.current;
        if (effVol <= 0) return;
        const state = p.getPlayerState?.();
        if (state === 1 || state === 3) return;
        lastUnlockAttemptMsRef.current = now;
        p.setVolume(effVol);
        p.unMute();
        p.playVideo();
      } catch {
        // ignore
      }
    };
    window.addEventListener('pointerdown', onUnlock, { passive: true });
    window.addEventListener('keydown', onUnlock, { passive: true });

    return () => {
      cancelled = true;
      window.clearInterval(loopTimer);
      window.clearInterval(driftTimer);
      window.removeEventListener('pointerdown', onUnlock);
      window.removeEventListener('keydown', onUnlock);
    };
  }, [active]);

  useEffect(() => {
    if (!active || !readyRef.current) return;
    applyVolumeOnly();
    const effVol = muted ? 0 : Math.max(0, Math.min(100, Math.round(volumePercent)));
    const p = playerRef.current;
    if (!p) return;
    try {
      const state = p.getPlayerState?.();
      if (effVol <= 0 && state === 1) {
        p.pauseVideo();
      } else if (effVol > 0 && (state === 2 || state === 5 || state === -1)) {
        p.playVideo();
      }
    } catch {
      // ignore
    }
  }, [volumePercent, muted, active]);

  useEffect(() => {
    return () => {
      clearLoopCrossfadeTimer();
      clearFadeTimer();
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
        readyRef.current = false;
      }
    };
  }, []);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="pointer-events-none fixed -left-[9999px] -top-[9999px] w-[200px] h-[200px] opacity-0 overflow-hidden"
    />
  );
};
