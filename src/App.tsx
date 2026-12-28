import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Loader2, Upload } from 'lucide-react';
import { AiVideoPanel } from './components/AiVideoPanel';
import { ReelStage } from './components/ReelStage';
import { ScriptVoicePanel } from './components/ScriptVoicePanel';
import { WhiteboardPanel } from './components/WhiteboardPanel';
import {
  DEFAULT_WHITEBOARD_SETTINGS,
  LOGO_URL,
  REEL_PROJECTS,
} from './data/defaultReel';
import { exportWhiteboardReelVideo } from './lib/videoExporter';
import { loadTrimmedLogoVariants, type LogoVariants } from './lib/whiteboardRenderer';
import type {
  GeneratedAiClip,
  ReelProjectId,
  ReelScene,
  StageMode,
  VisualVersion,
  WhiteboardSettings,
  WorkspaceTab,
} from './types/reel';

interface CustomAudioTrack {
  url: string;
  fileName: string;
  duration: number;
}

export default function App() {
  // Default to the newly uploaded 53.5s Reel ("Argent qui dort & Rendement réel") while preserving all previous Reels
  const [projectId, setProjectId] = useState<ReelProjectId>('rendement_reel');
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('whiteboard');
  // Open in live side-by-side compare mode by default so BOTH versions (White & Émerys Green) are immediately visible!
  const [stageMode, setStageMode] = useState<StageMode>('compare');

  const [scenesByProject, setScenesByProject] = useState<Record<ReelProjectId, ReelScene[]>>({
    rendement_reel: REEL_PROJECTS.rendement_reel.defaultScenes,
    compte_courant: REEL_PROJECTS.compte_courant.defaultScenes,
    education_financiere: REEL_PROJECTS.education_financiere.defaultScenes,
    investir_tot: REEL_PROJECTS.investir_tot.defaultScenes,
  });

  const [customAudioByProject, setCustomAudioByProject] = useState<
    Partial<Record<ReelProjectId, CustomAudioTrack>>
  >({});
  const customAudioUrlsRef = useRef<string[]>([]);
  const sourceTabFileInputRef = useRef<HTMLInputElement | null>(null);

  const [settings, setSettings] = useState<WhiteboardSettings>(DEFAULT_WHITEBOARD_SETTINGS);
  const [logoVariants, setLogoVariants] = useState<LogoVariants | null>(null);

  const project = REEL_PROJECTS[projectId];
  const scenes = scenesByProject[projectId];
  const customAudio = customAudioByProject[projectId];
  const effectiveSourceVideoUrl = customAudio?.url ?? project.sourceVideoUrl;
  const effectiveSourceFileName = customAudio?.fileName ?? project.sourceFileName;
  const effectiveDuration = customAudio?.duration ?? project.duration;

  const [currentTime, setCurrentTime] = useState<number>(project.initialPreviewTime);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Gemini Omni AI Video clips
  const [aiClips, setAiClips] = useState<GeneratedAiClip[]>([]);
  const [activeAiClipId, setActiveAiClipId] = useState<string | null>(null);
  const [syncAiWithOriginalVoice, setSyncAiWithOriginalVoice] = useState<boolean>(true);
  const [overlayLogoOnAi, setOverlayLogoOnAi] = useState<boolean>(true);

  // Export state
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportVersion, setExportVersion] = useState<VisualVersion | null>(null);
  const [exportPercent, setExportPercent] = useState<number>(0);
  const [exportStatus, setExportStatus] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    loadTrimmedLogoVariants(LOGO_URL)
      .then((variants) => {
        if (active) setLogoVariants(variants);
      })
      .catch((err) => {
        console.error('Logo load error:', err);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const urls = customAudioUrlsRef.current;
    return () => {
      for (const u of urls) {
        URL.revokeObjectURL(u);
      }
    };
  }, []);

  const handleUploadVoiceFile = (file: File) => {
    const targetProjectId = projectId;
    const targetFallbackDuration = REEL_PROJECTS[targetProjectId].duration;
    const blobUrl = URL.createObjectURL(file);
    customAudioUrlsRef.current.push(blobUrl);

    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.src = blobUrl;

    const commitAudio = (detectedDuration: number) => {
      const safeDuration =
        Number.isFinite(detectedDuration) && detectedDuration > 2
          ? detectedDuration
          : targetFallbackDuration;
      setCustomAudioByProject((prev) => ({
        ...prev,
        [targetProjectId]: {
          url: blobUrl,
          fileName: file.name,
          duration: safeDuration,
        },
      }));
      setIsPlaying(false);
      setExportNotice({
        type: 'success',
        message: `Voix originale « ${file.name} » synchronisée sur les versions Fond blanc et Fond vert.`,
      });
    };

    probe.onloadedmetadata = () => commitAudio(probe.duration);
    probe.onerror = () => commitAudio(targetFallbackDuration);
  };

  const activeScene = useMemo(
    () =>
      scenes.find((s) => currentTime >= s.startTime && currentTime < s.endTime) ||
      scenes[scenes.length - 1],
    [scenes, currentTime],
  );

  const activeAiClip = useMemo(
    () => aiClips.find((c) => c.id === activeAiClipId) || aiClips[0] || null,
    [aiClips, activeAiClipId],
  );

  const handleProjectChange = (nextProjectId: ReelProjectId) => {
    if (nextProjectId === projectId) return;
    setIsPlaying(false);
    setProjectId(nextProjectId);
    setCurrentTime(REEL_PROJECTS[nextProjectId].initialPreviewTime);
    setExportNotice(null);
  };

  const handleNavChange = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (tab === 'whiteboard' && stageMode === 'source') setStageMode('compare');
    if (tab === 'ai_video' && aiClips.length > 0) setStageMode('ai_video');
    if (tab === 'source') setStageMode('source');
  };

  const handleSelectScene = (scene: ReelScene) => {
    if (stageMode === 'source' || stageMode === 'ai_video') {
      setStageMode('whiteboard');
    }
    setIsPlaying(false);
    const previewOffset = Math.min(
      scene.endTime - 0.25,
      scene.startTime + (scene.endTime - scene.startTime) * 0.72,
    );
    setCurrentTime(Math.max(scene.startTime + 0.1, previewOffset));
  };

  const handleJumpAndPlayScene = (scene: ReelScene) => {
    if (stageMode === 'source' || stageMode === 'ai_video') {
      setStageMode('whiteboard');
    }
    setCurrentTime(scene.startTime + 0.02);
    setIsPlaying(true);
  };

  const handleUpdateScene = (id: string, patch: Partial<ReelScene>) => {
    setScenesByProject((prev) => ({
      ...prev,
      [projectId]: prev[projectId].map((s) => {
        if (s.id !== id) return s;
        const shouldResetCues = patch.text !== undefined || patch.highlights !== undefined;
        return {
          ...s,
          ...patch,
          ...(shouldResetCues ? { cues: undefined } : {}),
        };
      }),
    }));
  };

  const handleUpdateSettings = (patch: Partial<WhiteboardSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    if (patch.version && stageMode === 'compare') {
      setStageMode('whiteboard');
    }
  };

  const handleResetScenes = () => {
    setScenesByProject((prev) => ({
      ...prev,
      [projectId]: REEL_PROJECTS[projectId].defaultScenes,
    }));
    setSettings((prev) => ({ ...DEFAULT_WHITEBOARD_SETTINGS, version: prev.version }));
  };

  const handleClipCreated = (clip: GeneratedAiClip) => {
    setAiClips((prev) => [clip, ...prev]);
    setActiveAiClipId(clip.id);
    setStageMode('ai_video');
    setIsPlaying(true);
  };

  const handleExportVersion = async (targetVersion: VisualVersion) => {
    if (isExporting) return;
    setExportNotice(null);
    setIsPlaying(false);
    setIsExporting(true);
    setExportVersion(targetVersion);
    setExportPercent(0);

    const versionSlug = targetVersion === 'emerys_green' ? 'fond-vert-emerys' : 'fond-blanc';
    const versionName = targetVersion === 'emerys_green' ? 'Fond Vert Émerys' : 'Fond Blanc';
    setExportStatus(`Préparation de la piste vocale et du rendu ${versionName} (1080×1920)…`);

    try {
      const { blob, extension } = await exportWhiteboardReelVideo(
        effectiveSourceVideoUrl,
        effectiveDuration,
        scenes,
        { ...settings, version: targetVersion },
        logoVariants,
        ({ percent, statusText }) => {
          setExportPercent(percent);
          setExportStatus(statusText);
        },
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `emerys-${project.id}-${versionSlug}.${extension}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);

      setExportNotice({
        type: 'success',
        message: effectiveSourceVideoUrl
          ? `Version « ${versionName} » téléchargée avec votre voix originale et les bruitages (${extension.toUpperCase()}).`
          : `Version « ${versionName} » téléchargée avec les bruitages dessinés (${extension.toUpperCase()}). Importez votre .mp4 pour inclure la voix.`,
      });
    } catch (err) {
      setExportNotice({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Impossible de finaliser l’export du Reel dans ce navigateur.',
      });
    } finally {
      setIsExporting(false);
      setExportVersion(null);
    }
  };

  const navItems: Array<{ id: WorkspaceTab; label: string }> = [
    { id: 'whiteboard', label: 'Tableau blanc' },
    { id: 'ai_video', label: 'Génération IA' },
    { id: 'script', label: 'Script & Voix' },
    { id: 'source', label: 'Source' },
  ];

  const primaryExportLabel = isExporting
    ? `Export ${exportPercent}%`
    : settings.version === 'emerys_green' && stageMode !== 'compare'
      ? 'Exporter Fond vert'
      : 'Exporter Fond blanc';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#171C1A]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/95 backdrop-blur-xs border-b border-[#E6E4DF]">
        <div className="max-w-[1380px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              handleNavChange('whiteboard');
            }}
            className="font-editorial text-2xl font-semibold tracking-tight text-[#171C1A] whitespace-nowrap shrink-0"
          >
            Émerys Studio
          </a>

          <nav
            aria-label="Navigation du studio"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavChange(item.id)}
                  className={`relative py-5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-[#0D4F3C]' : 'text-[#5A635F] hover:text-[#171C1A]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0D4F3C]" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                handleExportVersion(
                  stageMode === 'compare' ? 'white' : settings.version,
                )
              }
              disabled={isExporting}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D4F3C] hover:bg-[#093B2C] disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              {primaryExportLabel}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Bar */}
      <div className="md:hidden border-b border-[#E6E4DF] bg-white px-4 overflow-x-auto">
        <div className="flex items-center gap-5">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavChange(item.id)}
                className={`py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#0D4F3C] text-[#0D4F3C]'
                    : 'border-transparent text-[#5A635F]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Studio Workspace */}
      <main id="studio" className="flex-1 max-w-[1380px] w-full mx-auto px-6 lg:px-10 py-8 lg:py-10">
        {/* Studio Header + Project Switcher */}
        <div className="pb-7 mb-8 border-b border-[#E6E4DF] flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="min-w-0">
            {/* Project Switcher (Interactive Segmented Tabs) */}
            <div className="inline-flex flex-wrap items-center p-1 mb-4 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              {(Object.keys(REEL_PROJECTS) as ReelProjectId[]).map((pid) => {
                const p = REEL_PROJECTS[pid];
                const active = pid === projectId;
                return (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => handleProjectChange(pid)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#171C1A] shadow-xs'
                        : 'text-[#5A635F] hover:text-[#171C1A]'
                    }`}
                  >
                    {p.shortTitle}
                  </button>
                );
              })}
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#171C1A] tracking-tight text-balance max-w-3xl">
              {project.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A635F]">
              <span>Émerys Conseil</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">9:16 (1080×1920)</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{effectiveDuration.toFixed(1)}s</span>
              <span aria-hidden="true">·</span>
              <span>
                {effectiveSourceVideoUrl
                  ? 'Voix originale synchronisée'
                  : 'Importer votre .mp4 pour la voix'}
              </span>
              <span aria-hidden="true">·</span>
              <span>2 versions : Fond blanc & Fond vert #153D30</span>
            </div>
          </div>

          {exportNotice && (
            <div
              role="status"
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs border shrink-0 ${
                exportNotice.type === 'success'
                  ? 'bg-[#F2F7F5] border-[#0D4F3C]/25 text-[#0D4F3C]'
                  : 'bg-[#FEF2F2] border-[#DC2626]/25 text-[#991B1B]'
              }`}
            >
              {exportNotice.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{exportNotice.message}</span>
            </div>
          )}
        </div>

        {/* Two-Column Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Contextual Editor */}
          <div className={stageMode === 'compare' ? 'lg:col-span-6 min-w-0' : 'lg:col-span-7 min-w-0'}>
            {activeTab === 'whiteboard' && (
              <WhiteboardPanel
                scenes={scenes}
                activeSceneId={activeScene?.id || scenes[0].id}
                settings={settings}
                isCompareMode={stageMode === 'compare'}
                isExporting={isExporting}
                onSelectScene={handleSelectScene}
                onUpdateScene={handleUpdateScene}
                onUpdateSettings={handleUpdateSettings}
                onOpenCompare={() => setStageMode('compare')}
                onExportVersion={handleExportVersion}
                onResetScenes={handleResetScenes}
              />
            )}

            {activeTab === 'ai_video' && (
              <AiVideoPanel
                projectId={projectId}
                scenes={scenes}
                defaultVersion={settings.version}
                clips={aiClips}
                activeClipId={activeAiClip?.id || null}
                onClipCreated={handleClipCreated}
                onSelectClip={(id) => {
                  setActiveAiClipId(id);
                  setStageMode('ai_video');
                }}
                syncAiWithOriginalVoice={syncAiWithOriginalVoice}
                onToggleSyncVoice={setSyncAiWithOriginalVoice}
                overlayLogoOnAi={overlayLogoOnAi}
                onToggleOverlayLogo={setOverlayLogoOnAi}
              />
            )}

            {activeTab === 'script' && (
              <ScriptVoicePanel
                project={project}
                scenes={scenes}
                onJumpToScene={handleJumpAndPlayScene}
              />
            )}

            {activeTab === 'source' && (
              <div className="space-y-6">
                <input
                  ref={sourceTabFileInputRef}
                  type="file"
                  accept="video/*,audio/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadVoiceFile(file);
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
                <div className="pb-6 border-b border-[#E6E4DF]">
                  <h2 className="font-editorial text-2xl font-semibold text-[#171C1A]">
                    Vidéo source & double déclinaison appliquée
                  </h2>
                  <p className="text-xs text-[#5A635F] mt-1">
                    Piste vocale originale et adaptation en deux chartes Émerys Conseil
                  </p>
                </div>

                <div className="border border-[#E6E4DF] rounded-xl bg-white divide-y divide-[#E6E4DF]">
                  <div className="p-4 grid grid-cols-3 gap-4 text-xs">
                    <span className="font-medium text-[#5A635F]">Fichier source</span>
                    <span className="col-span-2 font-mono text-[#171C1A] break-all">
                      {effectiveSourceFileName} · 1080×1920 · {effectiveDuration.toFixed(1)}s
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-3 gap-4 text-xs">
                    <span className="font-medium text-[#5A635F]">Version 1</span>
                    <span className="col-span-2 text-[#171C1A]">
                      Fond blanc (#FFFFFF), illustrations au trait noir & vert Émerys (#0D4F3C), logo foncé centré en haut.
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-3 gap-4 text-xs">
                    <span className="font-medium text-[#5A635F]">Version 2</span>
                    <span className="col-span-2 text-[#171C1A]">
                      Fond vert signature Émerys (#153D30 extrait de votre post), dessins au trait blanc cassé (#F7F6F2), accents or champagne (#C4A25B) et logo blanc centré en haut.
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-3 gap-4 text-xs">
                    <span className="font-medium text-[#5A635F]">Piste vocale</span>
                    <span className="col-span-2 text-[#171C1A]">
                      {effectiveSourceVideoUrl
                        ? `Votre voix originale est conservée intégralement et synchronisée sur les ${scenes.length} scènes dessinées.`
                        : `Sélectionnez votre fichier .mp4 ci-dessous pour attacher votre voix originale aux ${scenes.length} scènes dessinées.`}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => sourceTabFileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#0D4F3C] hover:bg-[#093B2C] text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {effectiveSourceVideoUrl
                      ? 'Remplacer la piste voix (.mp4)'
                      : 'Importer la piste voix (.mp4)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('whiteboard');
                      setStageMode('compare');
                    }}
                    className="px-4 py-2 bg-white border border-[#E6E4DF] hover:border-[#0D4F3C] text-[#171C1A] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Comparer les 2 versions
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavChange('ai_video')}
                    className="px-4 py-2 bg-white border border-[#E6E4DF] hover:border-[#0D4F3C] text-[#171C1A] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Ouvrir la Génération IA
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Sticky Preview Stage (Single or Dual Side-by-Side) */}
          <aside
            className={
              stageMode === 'compare'
                ? 'lg:col-span-6 lg:sticky lg:top-24'
                : 'lg:col-span-5 lg:sticky lg:top-24'
            }
          >
            <ReelStage
              sourceVideoUrl={effectiveSourceVideoUrl}
              voiceFileName={customAudio?.fileName ?? null}
              isCustomVoiceAttached={Boolean(customAudio)}
              onUploadVoiceFile={handleUploadVoiceFile}
              duration={effectiveDuration}
              stageMode={stageMode}
              onStageModeChange={setStageMode}
              scenes={scenes}
              settings={settings}
              onVersionChange={(version) => setSettings((prev) => ({ ...prev, version }))}
              onToggleSafeZone={() =>
                handleUpdateSettings({ showSafeZone: !settings.showSafeZone })
              }
              logoVariants={logoVariants}
              currentTime={currentTime}
              onTimeChange={setCurrentTime}
              isPlaying={isPlaying}
              onPlayingChange={setIsPlaying}
              activeAiClip={activeAiClip}
              syncAiWithOriginalVoice={syncAiWithOriginalVoice}
              overlayLogoOnAi={overlayLogoOnAi}
              isExporting={isExporting}
              exportVersion={exportVersion}
              exportPercent={exportPercent}
              exportStatus={exportStatus}
              onExportVersion={handleExportVersion}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
