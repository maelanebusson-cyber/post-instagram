import type { ReelScene, WhiteboardSettings } from '../types/reel';
import { buildSoundEventsForScenes, triggerSoundEffect } from './soundEffects';
import {
  REEL_HEIGHT,
  REEL_WIDTH,
  renderWhiteboardFrame,
  type LogoVariants,
} from './whiteboardRenderer';

export interface ExportProgress {
  percent: number;
  statusText: string;
}

/**
 * Exports a full 1080x1920 Reel video (either Fond Blanc or Fond Vert Émerys #153D30)
 * muxed with the exact original voiceover audio track (when available) + synchronized drawing sound effects.
 */
export async function exportWhiteboardReelVideo(
  sourceVideoUrl: string | null,
  fallbackDuration: number,
  scenes: ReelScene[],
  settings: WhiteboardSettings,
  logoVariants: LogoVariants | null,
  onProgress: (p: ExportProgress) => void,
): Promise<{ blob: Blob; extension: string }> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = REEL_WIDTH;
  canvas.height = REEL_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Impossible d’initialiser le canvas d’export vidéo.');
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const audioCtx = new AudioCtx();
  const destination = audioCtx.createMediaStreamDestination();

  let audioSourceVideo: HTMLVideoElement | null = null;
  let silentOsc: OscillatorNode | null = null;

  if (sourceVideoUrl) {
    audioSourceVideo = document.createElement('video');
    audioSourceVideo.src = sourceVideoUrl;
    if (!sourceVideoUrl.startsWith('blob:')) {
      audioSourceVideo.crossOrigin = 'anonymous';
    }
    audioSourceVideo.playsInline = true;
    audioSourceVideo.muted = false;
    audioSourceVideo.volume = 1;

    await new Promise<void>((resolve, reject) => {
      const videoEl = audioSourceVideo!;
      const onReady = () => {
        cleanup();
        resolve();
      };
      const onError = () => {
        cleanup();
        reject(new Error('Impossible de charger la piste audio de la vidéo source.'));
      };
      const cleanup = () => {
        videoEl.removeEventListener('canplaythrough', onReady);
        videoEl.removeEventListener('loadeddata', onReady);
        videoEl.removeEventListener('error', onError);
      };
      videoEl.addEventListener('canplaythrough', onReady);
      videoEl.addEventListener('loadeddata', onReady);
      videoEl.addEventListener('error', onError);
      videoEl.load();
    });

    const sourceNode = audioCtx.createMediaElementSource(audioSourceVideo);
    sourceNode.connect(destination);
  } else {
    // Keep an active silent carrier so MediaRecorder maintains a continuous audio track for Web Audio SFX
    silentOsc = audioCtx.createOscillator();
    const silentGain = audioCtx.createGain();
    silentGain.gain.value = 0.00001;
    silentOsc.connect(silentGain);
    silentGain.connect(destination);
    silentOsc.start();
  }

  const exportSettings: WhiteboardSettings = {
    ...settings,
    showSafeZone: false,
  };

  const soundEvents = settings.sfxEnabled ? buildSoundEventsForScenes(scenes) : [];
  const firedEventIds = new Set<string>();

  const duration =
    audioSourceVideo && Number.isFinite(audioSourceVideo.duration) && audioSourceVideo.duration > 1
      ? audioSourceVideo.duration
      : fallbackDuration;

  renderWhiteboardFrame(ctx, 0, duration, scenes, exportSettings, logoVariants);

  const videoStream = canvas.captureStream(30);
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...destination.stream.getAudioTracks(),
  ]);

  const mimeCandidates = [
    'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const supportedMime =
    mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const extension = supportedMime.includes('mp4') ? 'mp4' : 'webm';

  const recorder = new MediaRecorder(combinedStream, {
    mimeType: supportedMime,
    videoBitsPerSecond: 6_000_000,
    audioBitsPerSecond: 192_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const versionLabel =
    settings.version === 'emerys_green' ? 'Fond Vert Émerys' : 'Fond Blanc';
  const audioModeLabel = sourceVideoUrl ? 'voix + bruitages' : 'bruitages dessinés';

  return new Promise<{ blob: Blob; extension: string }>((resolve, reject) => {
    let rafId = 0;
    let finished = false;
    let prevTime = -0.05;
    let startPerf = 0;

    const cleanupAudio = () => {
      if (audioSourceVideo) {
        audioSourceVideo.pause();
      }
      if (silentOsc) {
        try {
          silentOsc.stop();
        } catch {
          // already stopped
        }
      }
    };

    const finalize = () => {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      cleanupAudio();
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
    };

    recorder.onerror = () => {
      cancelAnimationFrame(rafId);
      cleanupAudio();
      audioCtx.close().catch(() => undefined);
      reject(new Error('Une erreur est survenue pendant l’encodage du Reel.'));
    };

    recorder.onstop = () => {
      audioCtx.close().catch(() => undefined);
      const blob = new Blob(chunks, { type: supportedMime });
      onProgress({ percent: 100, statusText: `Reel (${versionLabel}) prêt au téléchargement.` });
      resolve({ blob, extension });
    };

    const drawTick = () => {
      if (finished) return;
      const t = audioSourceVideo
        ? audioSourceVideo.currentTime
        : Math.min(duration, (performance.now() - startPerf) / 1000);

      // Fire any drawing sound effects whose timestamp occurred in this frame window
      if (settings.sfxEnabled && soundEvents.length > 0) {
        for (const ev of soundEvents) {
          if (ev.time >= prevTime && ev.time <= t && !firedEventIds.has(ev.id)) {
            firedEventIds.add(ev.id);
            triggerSoundEffect(audioCtx, destination, ev, settings.sfxVolume);
          }
        }
      }
      prevTime = t;

      renderWhiteboardFrame(ctx, t, duration, scenes, exportSettings, logoVariants);
      const pct = Math.min(99, Math.round((t / duration) * 100));
      onProgress({
        percent: pct,
        statusText: `Rendu ${versionLabel} (${audioModeLabel})… ${t.toFixed(1)}s / ${duration.toFixed(1)}s`,
      });
      if (t >= duration - 0.04) {
        finalize();
        return;
      }
      rafId = requestAnimationFrame(drawTick);
    };

    recorder.start(250);
    audioCtx.resume().catch(() => undefined);

    if (audioSourceVideo) {
      audioSourceVideo.addEventListener('ended', finalize, { once: true });
      audioSourceVideo.currentTime = 0;
      audioSourceVideo
        .play()
        .then(() => {
          rafId = requestAnimationFrame(drawTick);
        })
        .catch((err) => {
          finalize();
          reject(
            new Error(
              `Lecture audio bloquée pour l’export : ${err instanceof Error ? err.message : String(err)}`,
            ),
          );
        });
    } else {
      startPerf = performance.now();
      rafId = requestAnimationFrame(drawTick);
    }
  });
}
