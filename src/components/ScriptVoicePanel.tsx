import { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import {
  BRAND_POST_URL,
  buildFullTranscript,
  LOGO_URL,
} from '../data/defaultReel';
import type { ReelProjectDefinition, ReelScene } from '../types/reel';

interface ScriptVoicePanelProps {
  project: ReelProjectDefinition;
  scenes: ReelScene[];
  onJumpToScene: (scene: ReelScene) => void;
}

export function ScriptVoicePanel({
  project,
  scenes,
  onJumpToScene,
}: ScriptVoicePanelProps) {
  const [copiedKey, setCopiedKey] = useState<'script' | 'caption' | null>(null);

  const fullScript = buildFullTranscript(scenes);

  const handleCopy = async (text: string, key: 'script' | 'caption') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard fallback ignored silently
    }
  };

  return (
    <div className="space-y-8">
      {/* Extracted Voiceover Script */}
      <section className="pb-7 border-b border-[#E6E4DF]">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#171C1A]">
              Texte extrait de votre vidéo
            </h2>
            <p className="text-xs text-[#5A635F] mt-0.5">
              Piste audio originale conservée · Durée {project.duration.toFixed(1)}s ·{' '}
              {scenes.length} séquences synchronisées
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(fullScript, 'script')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E6E4DF] hover:border-[#0D4F3C] text-[#171C1A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedKey === 'script' ? (
              <Check className="w-3.5 h-3.5 text-[#0D4F3C]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedKey === 'script' ? 'Copié' : 'Copier le script'}
          </button>
        </div>

        <div className="divide-y divide-[#E6E4DF] border border-[#E6E4DF] rounded-xl bg-white overflow-hidden">
          {scenes.map((scene) => (
            <div
              key={scene.id}
              className="px-4 py-3.5 flex items-start justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
            >
              <div className="flex items-start gap-4 min-w-0">
                <span className="font-mono text-xs tabular-nums text-[#0D4F3C] pt-0.5 shrink-0">
                  {scene.startTime.toFixed(1)}s – {scene.endTime.toFixed(1)}s
                </span>
                <p className="text-sm text-[#171C1A] leading-relaxed">{scene.text}</p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToScene(scene)}
                title={`Écouter à partir de ${scene.startTime.toFixed(1)}s`}
                className="p-1.5 text-[#5A635F] hover:text-[#0D4F3C] hover:bg-[#0D4F3C]/8 rounded-md transition-colors shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Brand Identity Reference (Logo + Official Green Post) */}
      <section className="pb-7 border-b border-[#E6E4DF]">
        <h3 className="font-editorial text-xl font-semibold text-[#171C1A] mb-3">
          Identité visuelle Émerys Conseil intégrée
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 bg-white border border-[#E6E4DF] rounded-xl flex items-center gap-4">
            <div className="w-28 h-20 bg-white border border-[#EFEDE8] rounded-lg flex items-center justify-center p-2.5 shrink-0">
              <img
                src={LOGO_URL}
                alt="Logo Émerys Conseil"
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
            </div>
            <div className="text-xs text-[#5A635F] leading-relaxed">
              <p className="font-semibold text-[#171C1A] mb-1">Logo haut centre</p>
              <p>
                Version foncée sur fond blanc, version blanc pur sur fond vert Émerys.
              </p>
            </div>
          </div>

          <div className="p-4 bg-[#153D30] border border-[#153D30] rounded-xl flex items-center gap-4 text-white">
            <div className="w-20 h-20 rounded-lg overflow-hidden border border-white/15 shrink-0 bg-[#153D30]">
              <img
                src={BRAND_POST_URL}
                alt="Exemple de post officiel Émerys Conseil"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-xs text-[#C7D4CE] leading-relaxed">
              <p className="font-semibold text-[#F7F6F2] mb-1">Référence post vert</p>
              <p>
                Vert <span className="font-mono text-[#F7F6F2]">#153D30</span> et or{' '}
                <span className="font-mono text-[#C4A25B]">#C4A25B</span> extraits directement du post.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Instagram Publication Caption */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-3">
          <div>
            <h3 className="font-editorial text-xl font-semibold text-[#171C1A]">
              Légende Instagram prête à publier
            </h3>
            <p className="text-xs text-[#5A635F] mt-0.5">
              Texte aligné sur votre Reel et optimisé pour le conseil financier
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(project.instagramCaption, 'caption')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-[#E6E4DF] hover:border-[#0D4F3C] text-[#171C1A] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedKey === 'caption' ? (
              <Check className="w-3.5 h-3.5 text-[#0D4F3C]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedKey === 'caption' ? 'Copiée' : 'Copier la légende'}
          </button>
        </div>

        <pre className="p-4 bg-white border border-[#E6E4DF] rounded-xl text-xs leading-relaxed text-[#2F3633] whitespace-pre-wrap font-sans">
          {project.instagramCaption}
        </pre>
      </section>
    </div>
  );
}
