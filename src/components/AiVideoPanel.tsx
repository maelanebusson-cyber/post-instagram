import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Film,
  Loader2,
  Plus,
  RefreshCw,
  Wand2,
} from 'lucide-react';
import { buildDefaultOmniPrompt } from '../data/defaultReel';
import type {
  GeneratedAiClip,
  ReelProjectId,
  ReelScene,
  VisualVersion,
} from '../types/reel';

interface AiVideoPanelProps {
  projectId: ReelProjectId;
  scenes: ReelScene[];
  defaultVersion: VisualVersion;
  clips: GeneratedAiClip[];
  activeClipId: string | null;
  onClipCreated: (clip: GeneratedAiClip) => void;
  onSelectClip: (clipId: string) => void;
  syncAiWithOriginalVoice: boolean;
  onToggleSyncVoice: (val: boolean) => void;
  overlayLogoOnAi: boolean;
  onToggleOverlayLogo: (val: boolean) => void;
}

export function AiVideoPanel({
  projectId,
  scenes,
  defaultVersion,
  clips,
  activeClipId,
  onClipCreated,
  onSelectClip,
  syncAiWithOriginalVoice,
  onToggleSyncVoice,
  overlayLogoOnAi,
  onToggleOverlayLogo,
}: AiVideoPanelProps) {
  const [version, setVersion] = useState<VisualVersion>(defaultVersion);
  const [mode, setMode] = useState<'script_with_logo' | 'restyle_source_video'>('script_with_logo');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [duration, setDuration] = useState<'5s' | '10s' | '15s'>('10s');
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [includeLogo, setIncludeLogo] = useState(true);
  const [prompt, setPrompt] = useState(() =>
    buildDefaultOmniPrompt(scenes, defaultVersion, projectId),
  );

  useEffect(() => {
    setVersion(defaultVersion);
    setPrompt(buildDefaultOmniPrompt(scenes, defaultVersion, projectId));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId, defaultVersion]);

  const [editInstruction, setEditInstruction] = useState('');
  const [extendInstruction, setExtendInstruction] = useState(
    'Continue the hand-drawn financial explanation seamlessly with the Émerys Conseil logo centered at the top.',
  );

  const [isLoading, setIsLoading] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeClip = clips.find((c) => c.id === activeClipId) || clips[0] || null;

  const handleVersionSwitch = (next: VisualVersion) => {
    setVersion(next);
    setPrompt(buildDefaultOmniPrompt(scenes, next, projectId));
  };

  const handleGenerate = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    setLoadingLabel(
      mode === 'restyle_source_video'
        ? 'Envoi de la vidéo source et génération avec gemini-omni-1.2-flash…'
        : `Génération ${version === 'emerys_green' ? 'Fond vert Émerys' : 'Fond blanc'} avec gemini-omni-1.2-flash…`,
    );

    try {
      const res = await fetch('/api/video/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          duration,
          resolution,
          includeLogo,
          mode,
          projectId,
          version,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Erreur serveur (HTTP ${res.status}).`);
      }

      const newClip: GeneratedAiClip = {
        id: data.id,
        interactionId: data.interactionId,
        videoUrl: data.videoUrl,
        mimeType: data.mimeType || 'video/mp4',
        aspectRatio: data.aspectRatio || aspectRatio,
        duration: data.duration || duration,
        resolution: data.resolution || resolution,
        prompt,
        version,
        label: `${version === 'emerys_green' ? 'Fond vert' : 'Fond blanc'} IA #${clips.length + 1}`,
        createdAt: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      onClipCreated(newClip);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erreur inattendue.');
    } finally {
      setIsLoading(false);
      setLoadingLabel('');
    }
  };

  const handleEdit = async () => {
    if (!activeClip || !editInstruction.trim()) return;
    setErrorMessage(null);
    setIsLoading(true);
    setLoadingLabel('Application de votre retouche multi-tour sur la vidéo générée…');

    try {
      const res = await fetch('/api/video/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: activeClip.interactionId,
          instruction: editInstruction.trim(),
          aspectRatio: activeClip.aspectRatio,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Erreur serveur (HTTP ${res.status}).`);
      }

      const editedClip: GeneratedAiClip = {
        id: data.id,
        interactionId: data.interactionId,
        videoUrl: data.videoUrl,
        mimeType: data.mimeType || 'video/mp4',
        aspectRatio: data.aspectRatio || activeClip.aspectRatio,
        duration: activeClip.duration,
        resolution: activeClip.resolution,
        prompt: editInstruction.trim(),
        version: activeClip.version,
        label: `Retouche #${clips.length + 1}`,
        createdAt: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      onClipCreated(editedClip);
      setEditInstruction('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erreur lors de la retouche.');
    } finally {
      setIsLoading(false);
      setLoadingLabel('');
    }
  };

  const handleExtend = async () => {
    if (!activeClip) return;
    setErrorMessage(null);
    setIsLoading(true);
    setLoadingLabel('Prolongation de la séquence (+10s) via Interactions API…');

    try {
      const res = await fetch('/api/video/extend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousInteractionId: activeClip.interactionId,
          instruction: extendInstruction.trim(),
          duration: '10s',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Erreur serveur (HTTP ${res.status}).`);
      }

      const extendedClip: GeneratedAiClip = {
        id: data.id,
        interactionId: data.interactionId,
        videoUrl: data.videoUrl,
        mimeType: data.mimeType || 'video/mp4',
        aspectRatio: activeClip.aspectRatio,
        duration: `+${data.duration || '10s'}`,
        resolution: activeClip.resolution,
        prompt: extendInstruction.trim(),
        version: activeClip.version,
        label: `Suite étendue #${clips.length + 1}`,
        createdAt: new Date().toLocaleTimeString('fr-FR', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      onClipCreated(extendedClip);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Erreur lors de la prolongation.');
    } finally {
      setIsLoading(false);
      setLoadingLabel('');
    }
  };

  return (
    <div className="space-y-8">
      <section className="pb-7 border-b border-[#E6E4DF]">
        <div className="mb-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#171C1A]">
            Génération vidéo IA (Gemini Omni)
          </h2>
          <p className="text-xs text-[#5A635F] mt-1">
            Modèle gemini-omni-1.2-flash · Format 9:16 ou 16:9 · Compatible version Fond blanc et Fond vert Émerys (#153D30)
          </p>
        </div>

        {/* Version + Method row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-xs font-medium text-[#5A635F] mb-2">
              Version visuelle à générer
            </label>
            <div className="inline-flex p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              <button
                type="button"
                onClick={() => handleVersionSwitch('white')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  version === 'white'
                    ? 'bg-white text-[#171C1A] shadow-xs'
                    : 'text-[#5A635F] hover:text-[#171C1A]'
                }`}
              >
                Fond blanc
              </button>
              <button
                type="button"
                onClick={() => handleVersionSwitch('emerys_green')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  version === 'emerys_green'
                    ? 'bg-[#153D30] text-white shadow-xs'
                    : 'text-[#5A635F] hover:text-[#171C1A]'
                }`}
              >
                Fond vert Émerys (#153D30)
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5A635F] mb-2">
              Méthode de génération
            </label>
            <div className="inline-flex p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              <button
                type="button"
                onClick={() => setMode('script_with_logo')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'script_with_logo'
                    ? 'bg-white text-[#171C1A] shadow-xs'
                    : 'text-[#5A635F] hover:text-[#171C1A]'
                }`}
              >
                Script + Logo
              </button>
              <button
                type="button"
                onClick={() => setMode('restyle_source_video')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'restyle_source_video'
                    ? 'bg-white text-[#171C1A] shadow-xs'
                    : 'text-[#5A635F] hover:text-[#171C1A]'
                }`}
              >
                Depuis vidéo source
              </button>
            </div>
          </div>
        </div>

        {/* Aspect ratio, duration, resolution */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-xs font-medium text-[#5A635F] mb-1.5">Format</label>
            <div className="grid grid-cols-2 p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              {(['9:16', '16:9'] as const).map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() => setAspectRatio(ar)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    aspectRatio === ar
                      ? 'bg-white text-[#171C1A] shadow-xs'
                      : 'text-[#5A635F] hover:text-[#171C1A]'
                  }`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5A635F] mb-1.5">Durée</label>
            <div className="grid grid-cols-3 p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              {(['5s', '10s', '15s'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDuration(d)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    duration === d
                      ? 'bg-white text-[#171C1A] shadow-xs'
                      : 'text-[#5A635F] hover:text-[#171C1A]'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5A635F] mb-1.5">Résolution</label>
            <div className="grid grid-cols-2 p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              {(['720p', '1080p'] as const).map((res) => (
                <button
                  key={res}
                  type="button"
                  onClick={() => setResolution(res)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    resolution === res
                      ? 'bg-white text-[#171C1A] shadow-xs'
                      : 'text-[#5A635F] hover:text-[#171C1A]'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Prompt Editor */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="omni-prompt" className="text-xs font-medium text-[#5A635F]">
              Brief créatif transmis au modèle vidéo
            </label>
            <button
              type="button"
              onClick={() => setPrompt(buildDefaultOmniPrompt(scenes, version, projectId))}
              className="inline-flex items-center gap-1 text-xs text-[#0D4F3C] hover:underline cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Synchroniser avec le script
            </button>
          </div>
          <textarea
            id="omni-prompt"
            rows={7}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full px-3.5 py-3 text-xs leading-relaxed text-[#171C1A] bg-white border border-[#D8D5CD] rounded-xl focus:outline-none focus:border-[#0D4F3C]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mb-5">
          <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
            <input
              type="checkbox"
              checked={includeLogo}
              onChange={(e) => setIncludeLogo(e.target.checked)}
              className="accent-[#0D4F3C] w-3.5 h-3.5"
            />
            Envoyer le logo {version === 'emerys_green' ? '+ post vert Émerys' : 'Émerys Conseil'} en référence
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
            <input
              type="checkbox"
              checked={overlayLogoOnAi}
              onChange={(e) => onToggleOverlayLogo(e.target.checked)}
              className="accent-[#0D4F3C] w-3.5 h-3.5"
            />
            Superposer le logo net en haut centre
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
            <input
              type="checkbox"
              checked={syncAiWithOriginalVoice}
              onChange={(e) => onToggleSyncVoice(e.target.checked)}
              className="accent-[#0D4F3C] w-3.5 h-3.5"
            />
            Synchroniser avec ma voix originale
          </label>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-lg border border-[#DC2626]/30 bg-[#FEF2F2] text-[#991B1B] text-xs leading-relaxed flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-0.5">Génération IA interrompue</p>
              <p>{errorMessage}</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D4F3C] hover:bg-[#093B2C] disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Film className="w-4 h-4" />}
            {isLoading ? 'Génération en cours…' : 'Générer le Reel IA'}
          </button>

          {loadingLabel && <span className="text-xs text-[#5A635F]">{loadingLabel}</span>}
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-baseline justify-between">
          <h3 className="font-editorial text-xl font-semibold text-[#171C1A]">
            Séquences générées & retouches multi-tours
          </h3>
          <span className="font-mono text-xs tabular-nums text-[#5A635F]">
            {clips.length} {clips.length > 1 ? 'clips' : 'clip'}
          </span>
        </div>

        {clips.length === 0 ? (
          <div className="p-6 border border-[#E6E4DF] rounded-xl bg-white text-xs text-[#5A635F] leading-relaxed">
            Vos clips vidéo générés via{' '}
            <span className="font-mono text-[#171C1A]">gemini-omni-1.2-flash</span> apparaîtront
            ici. Vous pourrez ensuite les retoucher ou prolonger la vidéo de 10 secondes.
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#E6E4DF] border border-[#E6E4DF] rounded-xl bg-white overflow-hidden">
              {clips.map((clip) => {
                const selected = activeClip?.id === clip.id;
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => onSelectClip(clip.id)}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                      selected ? 'bg-[#F5F8F6]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#171C1A] truncate">{clip.label}</p>
                      <p className="text-xs text-[#5A635F] truncate mt-0.5">{clip.prompt}</p>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-[#5A635F] whitespace-nowrap shrink-0">
                      {clip.aspectRatio} · {clip.duration} · {clip.createdAt}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeClip && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                <div className="p-4 border border-[#E6E4DF] rounded-xl bg-white space-y-3">
                  <p className="text-xs font-semibold text-[#171C1A]">Retoucher le clip actif</p>
                  <input
                    type="text"
                    value={editInstruction}
                    onChange={(e) => setEditInstruction(e.target.value)}
                    placeholder="Ex: Accentue les accents dorés #C4A25B sur le fond vert"
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D8D5CD] rounded-lg focus:outline-none focus:border-[#0D4F3C]"
                  />
                  <button
                    type="button"
                    onClick={handleEdit}
                    disabled={isLoading || !editInstruction.trim()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#171C1A] hover:bg-[#2B3330] disabled:opacity-40 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Appliquer la retouche
                  </button>
                </div>

                <div className="p-4 border border-[#E6E4DF] rounded-xl bg-white space-y-3">
                  <p className="text-xs font-semibold text-[#171C1A]">Prolonger le clip (+10s)</p>
                  <input
                    type="text"
                    value={extendInstruction}
                    onChange={(e) => setExtendInstruction(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-[#FAF9F6] border border-[#D8D5CD] rounded-lg focus:outline-none focus:border-[#0D4F3C]"
                  />
                  <button
                    type="button"
                    onClick={handleExtend}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border border-[#0D4F3C] text-[#0D4F3C] hover:bg-[#0D4F3C]/5 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Prolonger de 10s
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
