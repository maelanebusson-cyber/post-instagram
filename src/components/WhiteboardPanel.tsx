import { Columns2, Download, RotateCcw } from 'lucide-react';
import { INK_THEMES, MOTIF_LABELS } from '../data/defaultReel';
import type {
  InkThemeId,
  ReelScene,
  SketchMotif,
  VisualVersion,
  WhiteboardSettings,
} from '../types/reel';

interface WhiteboardPanelProps {
  scenes: ReelScene[];
  activeSceneId: string;
  settings: WhiteboardSettings;
  isCompareMode: boolean;
  isExporting: boolean;
  onSelectScene: (scene: ReelScene) => void;
  onUpdateScene: (id: string, patch: Partial<ReelScene>) => void;
  onUpdateSettings: (patch: Partial<WhiteboardSettings>) => void;
  onOpenCompare: () => void;
  onExportVersion: (version: VisualVersion) => void;
  onResetScenes: () => void;
}

const MOTIF_OPTIONS = Object.keys(MOTIF_LABELS) as SketchMotif[];
const INK_OPTIONS = Object.keys(INK_THEMES) as InkThemeId[];

export function WhiteboardPanel({
  scenes,
  activeSceneId,
  settings,
  isCompareMode,
  isExporting,
  onSelectScene,
  onUpdateScene,
  onUpdateSettings,
  onOpenCompare,
  onExportVersion,
  onResetScenes,
}: WhiteboardPanelProps) {
  return (
    <div className="space-y-8">
      {/* Section 1: Dual Version Selector (Fond Blanc vs Fond Vert Émerys #153D30) */}
      <section className="pb-7 border-b border-[#E6E4DF]">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#171C1A]">
              Les 2 versions visuelles du Reel
            </h2>
            <p className="text-xs text-[#5A635F] mt-1">
              Mêmes illustrations au trait et logo Émerys Conseil en haut centre · Deux déclinaisons prêtes à exporter
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCompare}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompareMode
                ? 'bg-[#0D4F3C] border-[#0D4F3C] text-white'
                : 'bg-white border-[#E6E4DF] text-[#171C1A] hover:border-[#0D4F3C]'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
            Comparer côte à côte
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Card 1: Version Fond Blanc */}
          <div
            onClick={() => onUpdateSettings({ version: 'white' })}
            className={`p-4 rounded-xl border transition-colors cursor-pointer ${
              settings.version === 'white' && !isCompareMode
                ? 'bg-white border-[#0D4F3C]'
                : 'bg-white border-[#E6E4DF] hover:border-[#C9C6BE]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-white border border-[#C9C6BE] shrink-0" />
                <span className="text-sm font-semibold text-[#171C1A]">
                  Version 1 — Fond blanc
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#5A635F]">#FFFFFF</span>
            </div>
            <p className="text-xs text-[#5A635F] leading-relaxed mb-3.5">
              Tableau blanc lumineux, encre noire et vert Émerys (#0D4F3C), logo foncé centré en haut. Identique au premier Reel.
            </p>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#FFFFFF] border border-[#D8D5CD]" title="Fond #FFFFFF" />
                <span className="w-3 h-3 rounded-xs bg-[#171C1A]" title="Encre #171C1A" />
                <span className="w-3 h-3 rounded-xs bg-[#0D4F3C]" title="Accent #0D4F3C" />
              </div>
              <button
                type="button"
                disabled={isExporting}
                onClick={(e) => {
                  e.stopPropagation();
                  onExportVersion('white');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#171C1A] bg-[#FAF9F6] hover:bg-[#EFEDE8] border border-[#E6E4DF] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3 h-3 text-[#0D4F3C]" />
                Télécharger
              </button>
            </div>
          </div>

          {/* Card 2: Version Fond Vert Émerys */}
          <div
            onClick={() => onUpdateSettings({ version: 'emerys_green' })}
            className={`p-4 rounded-xl border transition-colors cursor-pointer ${
              settings.version === 'emerys_green' && !isCompareMode
                ? 'bg-[#153D30] border-[#153D30] text-white'
                : 'bg-[#153D30]/95 border-[#153D30] text-white hover:bg-[#153D30]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 rounded-full bg-[#153D30] border-2 border-[#C4A25B] shrink-0" />
                <span className="text-sm font-semibold text-[#F7F6F2]">
                  Version 2 — Fond vert Émerys
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#C4A25B]">#153D30</span>
            </div>
            <p className="text-xs text-[#C7D4CE] leading-relaxed mb-3.5">
              Vert signature du post officiel, dessins au trait blanc pur (#F7F6F2), accents or champagne (#C4A25B) et logo blanc centré.
            </p>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-[#153D30] border border-white/30" title="Fond #153D30" />
                <span className="w-3 h-3 rounded-xs bg-[#F7F6F2]" title="Trait #F7F6F2" />
                <span className="w-3 h-3 rounded-xs bg-[#C4A25B]" title="Accent Or #C4A25B" />
              </div>
              <button
                type="button"
                disabled={isExporting}
                onClick={(e) => {
                  e.stopPropagation();
                  onExportVersion('emerys_green');
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#153D30] bg-[#C4A25B] hover:bg-[#D2B26D] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3 h-3" />
                Télécharger
              </button>
            </div>
          </div>
        </div>

        {/* Fine-tuning controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-medium text-[#5A635F] mb-2">
              Texture du fond
            </label>
            <div className="inline-flex p-1 bg-[#EFEDE8] rounded-lg border border-[#E6E4DF]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ background: 'pure_white' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.background === 'pure_white'
                    ? 'bg-white text-[#171C1A] shadow-xs'
                    : 'text-[#5A635F] hover:text-[#171C1A]'
                }`}
              >
                Aplat uni net
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ background: 'paper_grain' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  settings.background === 'paper_grain'
                    ? 'bg-white text-[#171C1A] shadow-xs'
                    : 'text-[#5A635F] hover:text-[#171C1A]'
                }`}
              >
                Grain papier subtil
              </button>
            </div>
          </div>

          {settings.version === 'white' ? (
            <div>
              <label className="block text-xs font-medium text-[#5A635F] mb-2">
                Palette d’encre (version fond blanc)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                {INK_OPTIONS.map((themeId) => {
                  const theme = INK_THEMES[themeId];
                  const selected = settings.inkTheme === themeId;
                  return (
                    <button
                      key={themeId}
                      type="button"
                      onClick={() => onUpdateSettings({ inkTheme: themeId })}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'bg-white border-[#0D4F3C] text-[#171C1A]'
                          : 'bg-[#FAF9F6] border-[#E6E4DF] text-[#5A635F] hover:text-[#171C1A]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme.accent }}
                      />
                      {theme.name}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-medium text-[#5A635F] mb-2">
                Charte appliquée (version fond vert)
              </label>
              <p className="text-xs text-[#171C1A] py-1.5">
                Fond <span className="font-mono">#153D30</span> · Traits blanc cassé <span className="font-mono">#F7F6F2</span> · Surlignage or <span className="font-mono">#C4A25B</span>
              </p>
            </div>
          )}
        </div>

        {/* Logo scale, Sound effects & drawing realism controls */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="logo-scale-range" className="font-medium text-[#5A635F]">
                  Taille du logo en haut centre
                </label>
                <span className="font-mono tabular-nums text-[#171C1A]">
                  {Math.round(settings.logoScale * 100)}%
                </span>
              </div>
              <input
                id="logo-scale-range"
                type="range"
                min={0.75}
                max={1.3}
                step={0.05}
                value={settings.logoScale}
                onChange={(e) => onUpdateSettings({ logoScale: Number(e.target.value) })}
                className="studio-range w-full"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="sfx-volume-range" className="font-medium text-[#5A635F]">
                  Volume des bruitages (dessin, transitions, clins)
                </label>
                <span className="font-mono tabular-nums text-[#171C1A]">
                  {settings.sfxEnabled ? `${Math.round(settings.sfxVolume * 100)}%` : 'Coupé'}
                </span>
              </div>
              <input
                id="sfx-volume-range"
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                disabled={!settings.sfxEnabled}
                value={settings.sfxVolume}
                onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) })}
                className="studio-range w-full disabled:opacity-40"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.sfxEnabled}
                onChange={(e) => onUpdateSettings({ sfxEnabled: e.target.checked })}
                className="accent-[#0D4F3C] w-3.5 h-3.5 rounded"
              />
              Bruitages dessins & effets
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showLogo}
                onChange={(e) => onUpdateSettings({ showLogo: e.target.checked })}
                className="accent-[#0D4F3C] w-3.5 h-3.5 rounded"
              />
              Logo haut centre
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.handDrawnJitter}
                onChange={(e) => onUpdateSettings({ handDrawnJitter: e.target.checked })}
                className="accent-[#0D4F3C] w-3.5 h-3.5 rounded"
              />
              Trait vivant
            </label>
            <label className="inline-flex items-center gap-2 text-xs text-[#171C1A] cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showPenNib}
                onChange={(e) => onUpdateSettings({ showPenNib: e.target.checked })}
                className="accent-[#0D4F3C] w-3.5 h-3.5 rounded"
              />
              Afficher le stylo
            </label>
          </div>
        </div>
      </section>

      {/* Section 2: Synchronized Storyboard */}
      <section>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#171C1A]">
              Storyboard illustré ({scenes.length} séquences)
            </h2>
            <p className="text-xs text-[#5A635F] mt-0.5">
              Chaque phrase est synchronisée à votre voix · Cliquez sur une scène pour voir et éditer son dessin
            </p>
          </div>
          <button
            type="button"
            onClick={onResetScenes}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#5A635F] hover:text-[#171C1A] border border-[#E6E4DF] bg-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>

        <div className="divide-y divide-[#E6E4DF] border border-[#E6E4DF] rounded-xl bg-white overflow-hidden">
          {scenes.map((scene) => {
            const isSelected = scene.id === activeSceneId;
            return (
              <div
                key={scene.id}
                onClick={() => onSelectScene(scene)}
                className={`p-4 transition-colors cursor-pointer ${
                  isSelected ? 'bg-[#F5F8F6]' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center justify-between gap-4 mb-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-[#0D4F3C] font-semibold' : 'text-[#868E8A]'
                      }`}
                    >
                      {String(scene.index).padStart(2, '0')}
                    </span>
                    <h3 className="text-sm font-semibold text-[#171C1A] truncate">
                      {scene.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#5A635F] shrink-0">
                    <span className="font-mono tabular-nums">
                      {scene.startTime.toFixed(1)}s – {scene.endTime.toFixed(1)}s
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="hidden sm:inline">{MOTIF_LABELS[scene.motif].label}</span>
                  </div>
                </div>

                {!isSelected ? (
                  <p className="text-sm text-[#3F4744] leading-relaxed pl-7">
                    {scene.text}
                  </p>
                ) : (
                  <div
                    className="pl-7 pt-2 space-y-4"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div>
                      <label className="block text-xs font-medium text-[#5A635F] mb-1.5">
                        Texte affiché sur le tableau
                      </label>
                      <textarea
                        rows={3}
                        value={scene.text}
                        onChange={(e) => onUpdateScene(scene.id, { text: e.target.value })}
                        className="w-full px-3 py-2 text-sm text-[#171C1A] bg-white border border-[#D8D5CD] rounded-lg focus:outline-none focus:border-[#0D4F3C]"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#5A635F] mb-1.5">
                          Illustration dessinée
                        </label>
                        <select
                          value={scene.motif}
                          onChange={(e) =>
                            onUpdateScene(scene.id, { motif: e.target.value as SketchMotif })
                          }
                          className="w-full px-3 py-2 text-xs font-medium text-[#171C1A] bg-white border border-[#D8D5CD] rounded-lg focus:outline-none focus:border-[#0D4F3C]"
                        >
                          {MOTIF_OPTIONS.map((m) => (
                            <option key={m} value={m}>
                              {MOTIF_LABELS[m].label} — {MOTIF_LABELS[m].description}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[#5A635F] mb-1.5">
                          Mots surlignés (séparés par virgule)
                        </label>
                        <input
                          type="text"
                          value={scene.highlights.join(', ')}
                          onChange={(e) =>
                            onUpdateScene(scene.id, {
                              highlights: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                          className="w-full px-3 py-2 text-xs text-[#171C1A] bg-white border border-[#D8D5CD] rounded-lg focus:outline-none focus:border-[#0D4F3C]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
