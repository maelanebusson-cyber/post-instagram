import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  Check,
  Columns2,
  Download,
  Eye,
  Pause,
  Play,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LOGO_URL } from '../data/defaultReel';
import { buildSoundEventsForScenes, triggerSoundEffect } from '../lib/soundEffects';
import {
  REEL_HEIGHT,
  REEL_WIDTH,
  renderWhiteboardFrame,
  type LogoVariants,
} from '../lib/whiteboardRenderer';
import type {
  GeneratedAiClip,
  ReelScene,
  StageMode,
  VisualVersion,
  WhiteboardSettings,
} from '../types/reel';

interface ReelStageProps {
  sourceVideoUrl: string | null;
  voiceFileName: string | null;
  isCustomVoiceAttached: boolean;
  onUploadVoiceFile: (file: File) => void;
  duration: number;
  stageMode: StageMode;
  onStageModeChange: (mode: StageMode) => void;
  scenes: ReelScene[];
  settings: WhiteboardSettings;
  onVersionChange: (version: VisualVersion) => void;
  onToggleSafeZone: () => void;
  logoVariants: LogoVariants | null;
  currentTime: number;
  onTimeChange: (t: number) => void;
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  activeAiClip: GeneratedAiClip | null;
  syncAiWithOriginalVoice: boolean;
  overlayLogoOnAi: boolean;
  isExporting: boolean;
  exportVersion: VisualVersion | null;
  exportPercent: number;
  exportStatus: string;
  onExportVersion: (version: VisualVersion) => void;
}

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export function ReelStage({
  sourceVideoUrl,
  voiceFileName,
  isCustomVoiceAttached,
  onUploadVoiceFile,
  duration,
  stageMode,
  onStageModeChange,
  scenes,
  settings,
  onVersionChange,
  onToggleSafeZone,
  logoVariants,
  currentTime,
  onTimeChange,
  isPlaying,
  onPlayingChange,
  activeAiClip,
  syncAiWithOriginalVoice,
  overlayLogoOnAi,
  isExporting,
  exportVersion,
  exportPercent,
  exportStatus,
  onExportVersion,
}: ReelStageProps) {
  const singleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const compareWhiteCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const compareGreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const voiceMediaRef = useRef<HTMLVideoElement | null>(null);
  const sourceVideoRef = useRef<HTMLVideoElement | null>(null);
  const aiVideoRef = useRef<HTMLVideoElement | null>(null);
  const voiceFileInputRef = useRef<HTMLInputElement | null>(null);
  const sfxAudioCtxRef = useRef<AudioContext | null>(null);
  const lastTickTimeRef = useRef<number>(-0.05);

  const [isMuted, setIsMuted] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isDraggingVoice, setIsDraggingVoice] = useState(false);

  const soundEvents = useMemo(() => buildSoundEventsForScenes(scenes), [scenes]);

  const handleVoiceInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadVoiceFile(file);
    }
    e.target.value = '';
  };

  const handleDropVoice = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingVoice(false);
    const file = e.dataTransfer.files?.[0];
    if (file && (file.type.startsWith('video/') || file.type.startsWith('audio/'))) {
      onUploadVoiceFile(file);
    }
  };

  const ensureSfxContext = () => {
    if (!sfxAudioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      sfxAudioCtxRef.current = new AudioCtx();
    }
    if (sfxAudioCtxRef.current.state === 'suspended') {
      sfxAudioCtxRef.current.resume().catch(() => undefined);
    }
    return sfxAudioCtxRef.current;
  };

  // Reset played flag whenever project source changes
  useEffect(() => {
    setHasPlayedOnce(false);
  }, [sourceVideoUrl]);

  const drawCurrentCanvases = (t: number) => {
    if (stageMode === 'whiteboard') {
      const ctx = singleCanvasRef.current?.getContext('2d');
      if (ctx) {
        renderWhiteboardFrame(ctx, t, duration, scenes, settings, logoVariants);
      }
    } else if (stageMode === 'compare') {
      const ctxW = compareWhiteCanvasRef.current?.getContext('2d');
      if (ctxW) {
        renderWhiteboardFrame(
          ctxW,
          t,
          duration,
          scenes,
          { ...settings, version: 'white', showSafeZone: false },
          logoVariants,
        );
      }
      const ctxG = compareGreenCanvasRef.current?.getContext('2d');
      if (ctxG) {
        renderWhiteboardFrame(
          ctxG,
          t,
          duration,
          scenes,
          { ...settings, version: 'emerys_green', showSafeZone: false },
          logoVariants,
        );
      }
    }
  };

  useEffect(() => {
    drawCurrentCanvases(currentTime);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageMode, currentTime, duration, scenes, settings, logoVariants]);

  useEffect(() => {
    let active = true;
    document.fonts?.ready.then(() => {
      if (active) drawCurrentCanvases(currentTime);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageMode, currentTime, duration, scenes, settings, logoVariants]);

  // Drive frame-accurate playback from the uploaded video's audio clock OR internal clock (when no MP4 attached yet)
  useEffect(() => {
    const isCanvasMode = stageMode === 'whiteboard' || stageMode === 'compare';

    if (!isCanvasMode && voiceMediaRef.current && !syncAiWithOriginalVoice) {
      voiceMediaRef.current.pause();
    }
    if (stageMode !== 'source' && sourceVideoRef.current) {
      sourceVideoRef.current.pause();
    }
    if (stageMode !== 'ai_video' && aiVideoRef.current) {
      aiVideoRef.current.pause();
    }

    // Internal requestAnimationFrame clock when previewing a project without an attached MP4 voice file
    if (isCanvasMode && !sourceVideoUrl) {
      if (!isPlaying) return;

      let rafId = 0;
      const startOffset = currentTime >= duration - 0.12 ? 0 : currentTime;
      const startPerf = performance.now();
      lastTickTimeRef.current = startOffset - 0.025;

      if (settings.sfxEnabled && !isMuted) {
        ensureSfxContext();
      }

      const tickInternal = () => {
        const elapsed = (performance.now() - startPerf) / 1000;
        const t = Math.min(duration, startOffset + elapsed);
        onTimeChange(t);
        drawCurrentCanvases(t);

        const prevT = lastTickTimeRef.current;
        if (settings.sfxEnabled && !isMuted && t >= prevT && t - prevT < 0.5) {
          const sfxCtx = sfxAudioCtxRef.current;
          if (sfxCtx && sfxCtx.state === 'running') {
            for (const ev of soundEvents) {
              if (ev.time > prevT && ev.time <= t) {
                triggerSoundEffect(sfxCtx, sfxCtx.destination, ev, settings.sfxVolume);
              }
            }
          }
        }
        lastTickTimeRef.current = t;

        if (t >= duration) {
          onPlayingChange(false);
          return;
        }
        rafId = requestAnimationFrame(tickInternal);
      };

      rafId = requestAnimationFrame(tickInternal);
      return () => cancelAnimationFrame(rafId);
    }

    const media =
      stageMode === 'source'
        ? sourceVideoRef.current
        : isCanvasMode
          ? voiceMediaRef.current
          : aiVideoRef.current;

    if (!media) {
      if (isPlaying) onPlayingChange(false);
      return;
    }
    media.muted = stageMode === 'ai_video' && syncAiWithOriginalVoice ? true : isMuted;

    if (voiceMediaRef.current) {
      voiceMediaRef.current.muted = isMuted;
    }

    if (!isPlaying) {
      media.pause();
      if (stageMode === 'ai_video' && voiceMediaRef.current) {
        voiceMediaRef.current.pause();
      }
      return;
    }

    let rafId = 0;
    lastTickTimeRef.current = currentTime - 0.025;

    const startPlayback = async () => {
      try {
        if (isCanvasMode || stageMode === 'source') {
          if (Math.abs(media.currentTime - currentTime) > 0.15) {
            media.currentTime = Math.min(currentTime, duration);
          }
          lastTickTimeRef.current = media.currentTime - 0.025;
          if (isCanvasMode && settings.sfxEnabled && !isMuted) {
            ensureSfxContext();
          }
          await media.play();
        } else if (stageMode === 'ai_video') {
          await media.play();
          if (syncAiWithOriginalVoice && voiceMediaRef.current) {
            voiceMediaRef.current.currentTime = media.currentTime % duration;
            await voiceMediaRef.current.play().catch(() => undefined);
          }
        }
      } catch {
        onPlayingChange(false);
        return;
      }

      const tick = () => {
        if (!media || media.paused) return;
        const t = media.currentTime;
        onTimeChange(t);

        if (isCanvasMode) {
          drawCurrentCanvases(t);

          // Trigger synchronized drawing sound effects in real time
          const prevT = lastTickTimeRef.current;
          if (settings.sfxEnabled && !isMuted && t >= prevT && t - prevT < 0.5) {
            const sfxCtx = sfxAudioCtxRef.current;
            if (sfxCtx && sfxCtx.state === 'running') {
              for (const ev of soundEvents) {
                if (ev.time > prevT && ev.time <= t) {
                  triggerSoundEffect(sfxCtx, sfxCtx.destination, ev, settings.sfxVolume);
                }
              }
            }
          }
          lastTickTimeRef.current = t;
        }

        if (media.ended) {
          onPlayingChange(false);
          return;
        }
        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    startPlayback();

    return () => {
      cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isPlaying,
    stageMode,
    isMuted,
    syncAiWithOriginalVoice,
    activeAiClip?.id,
    sourceVideoUrl,
    duration,
    settings.sfxEnabled,
    settings.sfxVolume,
    soundEvents,
  ]);

  useEffect(() => {
    if (isPlaying) return;
    const isCanvasMode = stageMode === 'whiteboard' || stageMode === 'compare';
    if (isCanvasMode && voiceMediaRef.current) {
      if (Math.abs(voiceMediaRef.current.currentTime - currentTime) > 0.08) {
        voiceMediaRef.current.currentTime = Math.min(currentTime, duration);
      }
    } else if (stageMode === 'source' && sourceVideoRef.current) {
      if (Math.abs(sourceVideoRef.current.currentTime - currentTime) > 0.08) {
        sourceVideoRef.current.currentTime = Math.min(currentTime, duration);
      }
    }
  }, [currentTime, duration, isPlaying, stageMode]);

  const handleTogglePlay = () => {
    const isCanvasMode = stageMode === 'whiteboard' || stageMode === 'compare';
    if (!isPlaying) {
      if (isCanvasMode && settings.sfxEnabled && !isMuted) {
        ensureSfxContext();
      }
      if (!hasPlayedOnce && isCanvasMode) {
        setHasPlayedOnce(true);
        onTimeChange(0);
        if (voiceMediaRef.current) voiceMediaRef.current.currentTime = 0;
      } else if (currentTime >= duration - 0.15) {
        onTimeChange(0);
        if (voiceMediaRef.current) voiceMediaRef.current.currentTime = 0;
        if (sourceVideoRef.current) sourceVideoRef.current.currentTime = 0;
      }
      onPlayingChange(true);
    } else {
      onPlayingChange(false);
    }
  };

  const handleRestart = () => {
    const isCanvasMode = stageMode === 'whiteboard' || stageMode === 'compare';
    if (isCanvasMode && settings.sfxEnabled && !isMuted) {
      ensureSfxContext();
    }
    setHasPlayedOnce(true);
    lastTickTimeRef.current = -0.025;
    onTimeChange(0);
    if (voiceMediaRef.current) voiceMediaRef.current.currentTime = 0;
    if (sourceVideoRef.current) sourceVideoRef.current.currentTime = 0;
    if (aiVideoRef.current) aiVideoRef.current.currentTime = 0;
    onPlayingChange(true);
  };

  const handleScrub = (nextTime: number) => {
    setHasPlayedOnce(true);
    lastTickTimeRef.current = nextTime - 0.025;
    onTimeChange(nextTime);
    if (voiceMediaRef.current) voiceMediaRef.current.currentTime = nextTime;
    if (sourceVideoRef.current) sourceVideoRef.current.currentTime = nextTime;
    if (aiVideoRef.current && Number.isFinite(aiVideoRef.current.duration)) {
      aiVideoRef.current.currentTime = Math.min(nextTime, aiVideoRef.current.duration);
    }
  };

  const activeScene =
    scenes.find((s) => currentTime >= s.startTime && currentTime < s.endTime) ||
    scenes[scenes.length - 1];

  const isCompare = stageMode === 'compare';
  const containerMaxW = isCompare ? 'max-w-[520px]' : 'max-w-[360px]';

  return (
    <div
      className="flex flex-col items-center"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingVoice(true);
      }}
      onDragLeave={() => setIsDraggingVoice(false)}
      onDrop={handleDropVoice}
    >
      {/* Hidden file picker for attaching local MP4 / audio voiceover */}
      <input
        ref={voiceFileInputRef}
        type="file"
        accept="video/*,audio/*"
        onChange={handleVoiceInputChange}
        className="sr-only"
      />

      {/* Offscreen source video supplying exact original voiceover track (sr-only avoids display:none throttling) */}
      {sourceVideoUrl && (
        <video
          key={sourceVideoUrl}
          ref={voiceMediaRef}
          src={sourceVideoUrl}
          playsInline
          preload="auto"
          className="sr-only w-px h-px opacity-0 pointer-events-none"
          onEnded={() => onPlayingChange(false)}
        />
      )}

      {/* 1-Click Voiceover Attachment Bar when project awaits user's local MP4 or has custom audio attached */}
      {(!sourceVideoUrl || isCustomVoiceAttached) && (
        <div
          className={`w-full ${containerMaxW} mb-3 px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
            isDraggingVoice
              ? 'bg-[#EAF3EF] border-[#0D4F3C]'
              : !sourceVideoUrl
                ? 'bg-white border-[#C4A25B]/60'
                : 'bg-[#F2F7F5] border-[#0D4F3C]/25'
          }`}
        >
          <div className="min-w-0">
            {!sourceVideoUrl ? (
              <>
                <p className="text-xs font-semibold text-[#171C1A] truncate">
                  Importer la voix de cette vidéo (.mp4)
                </p>
                <p className="text-[11px] text-[#5A635F] truncate">
                  Glissez votre fichier ici ou cliquez pour synchroniser votre voix + export HD
                </p>
              </>
            ) : (
              <p className="text-xs text-[#0D4F3C] font-medium truncate inline-flex items-center gap-1.5 max-w-full">
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Voix synchronisée · {voiceFileName}</span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => voiceFileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              !sourceVideoUrl
                ? 'bg-[#0D4F3C] hover:bg-[#093B2C] text-white'
                : 'bg-white border border-[#D8D5CD] hover:border-[#0D4F3C] text-[#171C1A]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            {!sourceVideoUrl ? 'Importer .mp4' : 'Changer'}
          </button>
        </div>
      )}

      {/* Top Version & Mode Switcher */}
      <div className={`w-full ${containerMaxW} mb-3 flex flex-wrap items-center justify-between gap-2`}>
        <div className="flex items-center p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
          <button
            type="button"
            onClick={() => {
              onVersionChange('white');
              onStageModeChange('whiteboard');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'whiteboard' && settings.version === 'white'
                ? 'bg-white text-[#171C1A] shadow-xs'
                : 'text-[#5A635F] hover:text-[#171C1A]'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-white border border-[#C9C6BE] shrink-0" />
            Fond blanc
          </button>
          <button
            type="button"
            onClick={() => {
              onVersionChange('emerys_green');
              onStageModeChange('whiteboard');
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'whiteboard' && settings.version === 'emerys_green'
                ? 'bg-[#153D30] text-white shadow-xs'
                : 'text-[#5A635F] hover:text-[#171C1A]'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#153D30] border border-[#C4A25B] shrink-0" />
            Fond vert Émerys
          </button>
          <button
            type="button"
            onClick={() => onStageModeChange('compare')}
            title="Voir les deux versions côte à côte"
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'compare'
                ? 'bg-white text-[#171C1A] shadow-xs'
                : 'text-[#5A635F] hover:text-[#171C1A]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            Les 2
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {stageMode === 'whiteboard' && (
            <button
              type="button"
              onClick={onToggleSafeZone}
              title="Afficher la zone sécurisée Instagram Reels"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                settings.showSafeZone
                  ? 'bg-[#0D4F3C]/10 border-[#0D4F3C]/30 text-[#0D4F3C]'
                  : 'bg-white border-[#E6E4DF] text-[#5A635F] hover:text-[#171C1A]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Repères
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onPlayingChange(false);
              onStageModeChange(stageMode === 'source' ? 'whiteboard' : 'source');
            }}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stageMode === 'source'
                ? 'bg-[#171C1A] border-[#171C1A] text-white'
                : 'bg-white border-[#E6E4DF] text-[#5A635F] hover:text-[#171C1A]'
            }`}
          >
            Original
          </button>
        </div>
      </div>

      {/* Stage Canvas Area — Single 9:16 OR Dual Side-by-Side Comparison */}
      {stageMode === 'compare' ? (
        <div className="relative w-full max-w-[520px] grid grid-cols-2 gap-3.5">
          <div className="flex flex-col gap-1.5">
            <div className="relative aspect-[9/16] bg-white rounded-xl border border-[#DFDDD6] shadow-[0_14px_38px_-22px_rgba(23,28,26,0.22)] overflow-hidden">
              <canvas
                ref={compareWhiteCanvasRef}
                width={REEL_WIDTH}
                height={REEL_HEIGHT}
                onClick={handleTogglePlay}
                className="w-full h-full block cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#5A635F] px-0.5">
              <span>Version 1 · Fond blanc</span>
              <button
                type="button"
                onClick={() => onExportVersion('white')}
                disabled={isExporting}
                className="text-[#0D4F3C] font-medium hover:underline cursor-pointer"
              >
                Exporter
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="relative aspect-[9/16] bg-[#153D30] rounded-xl border border-[#153D30] shadow-[0_14px_38px_-22px_rgba(21,61,48,0.45)] overflow-hidden">
              <canvas
                ref={compareGreenCanvasRef}
                width={REEL_WIDTH}
                height={REEL_HEIGHT}
                onClick={handleTogglePlay}
                className="w-full h-full block cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#5A635F] px-0.5">
              <span>Version 2 · Vert #153D30</span>
              <button
                type="button"
                onClick={() => onExportVersion('emerys_green')}
                disabled={isExporting}
                className="text-[#0D4F3C] font-medium hover:underline cursor-pointer"
              >
                Exporter
              </button>
            </div>
          </div>

          {isExporting && (
            <div className="absolute inset-0 bg-white/94 backdrop-blur-xs rounded-xl flex flex-col items-center justify-center px-8 text-center z-20">
              <p className="font-editorial text-2xl font-semibold text-[#171C1A] mb-1.5">
                Export HD — {exportVersion === 'emerys_green' ? 'Fond Vert Émerys' : 'Fond Blanc'}
              </p>
              <p className="text-xs text-[#5A635F] mb-5">{exportStatus}</p>
              <div className="w-full max-w-[260px] h-1.5 bg-[#E6E4DF] rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-[#0D4F3C] transition-all duration-150"
                  style={{ width: `${exportPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-[#0D4F3C] font-medium">
                {exportPercent}%
              </span>
            </div>
          )}
        </div>
      ) : (
        <div
          className={`relative w-full max-w-[348px] aspect-[9/16] rounded-2xl border overflow-hidden ${
            stageMode === 'whiteboard' && settings.version === 'emerys_green'
              ? 'bg-[#153D30] border-[#153D30] shadow-[0_18px_50px_-22px_rgba(21,61,48,0.45)]'
              : 'bg-white border-[#DFDDD6] shadow-[0_18px_50px_-24px_rgba(23,28,26,0.22)]'
          }`}
        >
          {stageMode === 'whiteboard' && (
            <canvas
              ref={singleCanvasRef}
              width={REEL_WIDTH}
              height={REEL_HEIGHT}
              onClick={handleTogglePlay}
              className="w-full h-full block cursor-pointer"
            />
          )}

          {stageMode === 'source' &&
            (sourceVideoUrl ? (
              <video
                key={sourceVideoUrl}
                ref={sourceVideoRef}
                src={sourceVideoUrl}
                playsInline
                onClick={handleTogglePlay}
                onEnded={() => onPlayingChange(false)}
                className="w-full h-full object-cover cursor-pointer"
              />
            ) : (
              <div className="w-full h-full bg-white flex flex-col items-center justify-center px-8 text-center">
                <img
                  src={LOGO_URL}
                  alt="Logo Émerys Conseil"
                  referrerPolicy="no-referrer"
                  className="h-16 w-auto mx-auto mb-5 object-contain mix-blend-multiply"
                />
                <p className="font-editorial text-2xl font-semibold text-[#171C1A] mb-2">
                  Vidéo originale non liée
                </p>
                <p className="text-xs leading-relaxed text-[#5A635F] mb-5">
                  Importez votre fichier .mp4 pour visionner la source et synchroniser votre voix
                  originale sur les deux versions.
                </p>
                <button
                  type="button"
                  onClick={() => voiceFileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D4F3C] hover:bg-[#093B2C] text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Importer votre vidéo (.mp4)
                </button>
              </div>
            ))}

          {stageMode === 'ai_video' && (
            <div className="relative w-full h-full bg-white flex items-center justify-center">
              {activeAiClip ? (
                <>
                  <video
                    ref={aiVideoRef}
                    src={activeAiClip.videoUrl}
                    playsInline
                    loop
                    onClick={handleTogglePlay}
                    className={`w-full h-full cursor-pointer ${
                      activeAiClip.aspectRatio === '9:16'
                        ? 'object-cover'
                        : 'object-contain bg-white'
                    }`}
                  />
                  {overlayLogoOnAi && (
                    <div className="pointer-events-none absolute top-7 inset-x-0 flex justify-center">
                      <img
                        src={LOGO_URL}
                        alt="Logo Émerys Conseil"
                        referrerPolicy="no-referrer"
                        className={`h-14 w-auto object-contain ${
                          activeAiClip.version === 'emerys_green'
                            ? 'brightness-0 invert'
                            : 'mix-blend-multiply'
                        }`}
                      />
                    </div>
                  )}
                </>
              ) : (
                <div className="px-8 text-center">
                  <img
                    src={LOGO_URL}
                    alt="Logo Émerys Conseil"
                    referrerPolicy="no-referrer"
                    className="h-20 w-auto mx-auto mb-5 object-contain mix-blend-multiply"
                  />
                  <p className="font-editorial text-2xl font-semibold text-[#171C1A] mb-2">
                    Aucune vidéo IA générée
                  </p>
                  <p className="text-xs leading-relaxed text-[#5A635F]">
                    Lancez une génération dans l’onglet « Génération IA » ou utilisez directement
                    les versions Fond blanc et Fond vert Émerys avec votre voix originale.
                  </p>
                </div>
              )}
            </div>
          )}

          {isExporting && (
            <div className="absolute inset-0 bg-white/94 backdrop-blur-xs flex flex-col items-center justify-center px-8 text-center z-20">
              <p className="font-editorial text-2xl font-semibold text-[#171C1A] mb-1.5">
                Export HD — {exportVersion === 'emerys_green' ? 'Fond Vert Émerys' : 'Fond Blanc'}
              </p>
              <p className="text-xs text-[#5A635F] mb-5">{exportStatus}</p>
              <div className="w-full h-1.5 bg-[#E6E4DF] rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-[#0D4F3C] transition-all duration-150"
                  style={{ width: `${exportPercent}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-[#0D4F3C] font-medium">
                {exportPercent}%
              </span>
            </div>
          )}
        </div>
      )}

      {/* Transport & Timeline Controls */}
      <div className={`w-full ${containerMaxW} mt-4`}>
        <div className="flex items-center justify-between text-xs text-[#5A635F] mb-1.5">
          <span className="font-mono tabular-nums">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
          <span className="truncate max-w-[230px] text-right">
            {(stageMode === 'whiteboard' || stageMode === 'compare') && activeScene
              ? `0${activeScene.index}. ${activeScene.title}`
              : stageMode === 'source'
                ? 'Vidéo originale · 1080×1920'
                : activeAiClip
                  ? `${activeAiClip.aspectRatio} · ${activeAiClip.duration}`
                  : 'En attente de génération'}
          </span>
        </div>

        <div className="relative py-1">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.05}
            value={Math.min(currentTime, duration)}
            onChange={(e) => handleScrub(Number(e.target.value))}
            aria-label="Position dans le Reel"
            className="studio-range w-full"
          />
          {(stageMode === 'whiteboard' || stageMode === 'compare') && (
            <div className="flex justify-between mt-1 px-0.5">
              {scenes.map((scene) => {
                const isActive = activeScene?.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => handleScrub(scene.startTime + 0.05)}
                    className={`font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#0D4F3C] font-semibold'
                        : 'text-[#868E8A] hover:text-[#171C1A]'
                    }`}
                  >
                    S{scene.index}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Playback Controls */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              disabled={
                (stageMode === 'ai_video' && !activeAiClip) ||
                (stageMode === 'source' && !sourceVideoUrl)
              }
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D4F3C] hover:bg-[#093B2C] disabled:opacity-40 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : sourceVideoUrl ? 'Lire avec voix' : 'Lire l’aperçu'}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              disabled={
                (stageMode === 'ai_video' && !activeAiClip) ||
                (stageMode === 'source' && !sourceVideoUrl)
              }
              title="Revenir au début"
              className="p-2 bg-white border border-[#E6E4DF] hover:border-[#C9C6BE] text-[#171C1A] rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? 'Activer la voix' : 'Couper le son'}
              className="p-2 bg-white border border-[#E6E4DF] hover:border-[#C9C6BE] text-[#171C1A] rounded-lg transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {stageMode === 'ai_video' && activeAiClip && (
            <a
              href={activeAiClip.videoUrl}
              download={`emerys-reel-ia-${activeAiClip.id.slice(0, 6)}.mp4`}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-[#E6E4DF] hover:border-[#0D4F3C] text-[#171C1A] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              MP4
            </a>
          )}
        </div>

        {/* Dedicated Dual-Version Export Bar */}
        {stageMode !== 'ai_video' && (
          <div className="mt-3 pt-3 border-t border-[#E6E4DF] grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onExportVersion('white')}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-[#D8D5CD] hover:border-[#0D4F3C] text-[#171C1A] text-xs font-medium rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#0D4F3C]" />
              Exporter Fond blanc
            </button>
            <button
              type="button"
              onClick={() => onExportVersion('emerys_green')}
              disabled={isExporting}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#153D30] hover:bg-[#103126] text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#C4A25B]" />
              Exporter Fond vert
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
