import React, { useState, useMemo } from 'react';
import { ColorSwatch } from '../types/stylist';
import {
  generateComplementaryPalette,
  generateAnalogousPalette,
  ColorHarmonyPalette,
  HarmonyColorSwatch,
} from '../utils/colorHarmonies';
import {
  Palette,
  Copy,
  Check,
  Sparkles,
  ArrowRightLeft,
  CircleDot,
  Info,
  Maximize2,
  CheckCircle2,
} from 'lucide-react';

interface ColorHarmoniesSectionProps {
  primaryColors: ColorSwatch[];
  itemName: string;
}

export const ColorHarmoniesSection: React.FC<ColorHarmoniesSectionProps> = ({
  primaryColors,
  itemName,
}) => {
  // Find initial dominant color, falling back to first color
  const defaultDominant = useMemo(() => {
    return (
      primaryColors.find((c) => c.role === 'Dominant') ||
      primaryColors[0] || {
        name: 'Dominant Hue',
        hex: '#b3543b',
        role: 'Dominant' as const,
      }
    );
  }, [primaryColors]);

  const [selectedAnchorHex, setSelectedAnchorHex] = useState<string>(defaultDominant.hex);
  const [activeTab, setActiveTab] = useState<'both' | 'complementary' | 'analogous'>('both');
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  // Selected anchor swatch
  const currentAnchor = useMemo(() => {
    return (
      primaryColors.find((c) => c.hex.toLowerCase() === selectedAnchorHex.toLowerCase()) ||
      defaultDominant
    );
  }, [primaryColors, selectedAnchorHex, defaultDominant]);

  // Compute palettes based on the selected anchor dominant color
  const complementaryPalette = useMemo(() => {
    return generateComplementaryPalette(currentAnchor.hex, currentAnchor.name);
  }, [currentAnchor]);

  const analogousPalette = useMemo(() => {
    return generateAnalogousPalette(currentAnchor.hex, currentAnchor.name);
  }, [currentAnchor]);

  const handleCopy = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 2000);
  };

  const renderPaletteCard = (palette: ColorHarmonyPalette) => {
    const isComp = palette.type === 'complementary';

    return (
      <div className="bg-white rounded-2xl border border-[#ded7cb] p-5 sm:p-6 flex flex-col justify-between shadow-2xs hover:border-[#cfc6b7] transition-all">
        {/* Palette Header */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-sm border ${
                isComp
                  ? 'bg-amber-50 text-amber-900 border-amber-200'
                  : 'bg-emerald-50 text-emerald-900 border-emerald-200'
              }`}
            >
              {isComp ? 'Dynamic High Contrast' : 'Harmonious Gradient'}
            </span>
            <span className="text-[11px] font-mono text-[#8c8273]">
              {isComp ? '180° Color Axis' : '±30°–55° Tone-on-Tone'}
            </span>
          </div>

          <h4 className="font-editorial text-xl sm:text-2xl font-bold text-[#1c1917]">
            {palette.title}
          </h4>
          <p className="text-xs text-[#78716c] font-medium mt-0.5">{palette.subtitle}</p>

          <p className="text-xs text-[#57534e] mt-2.5 leading-relaxed">
            {palette.explanation}
          </p>

          {/* Harmonic Spectrum Ribbon */}
          <div className="mt-4 h-2.5 rounded-full overflow-hidden flex shadow-2xs border border-black/10">
            {palette.colors.map((c, i) => (
              <div
                key={i}
                className="flex-1 transition-transform hover:scale-105"
                style={{ backgroundColor: c.hex }}
                title={`${c.name} (${c.hex})`}
              />
            ))}
          </div>

          {/* Color Swatches Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-4">
            {palette.colors.map((c, idx) => {
              const isAnchor = idx === 0;
              const isCopied = copiedHex === c.hex;
              const isLight = ['#fff', '#f4', '#f5', '#eee', '#e2', '#df', '#e9', '#f0'].some(
                (prefix) => c.hex.toLowerCase().startsWith(prefix)
              );

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCopy(c.hex)}
                  className={`group p-2.5 rounded-xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                    isAnchor
                      ? 'bg-[#fcfaf7] border-amber-300/80 ring-1 ring-amber-200'
                      : 'bg-[#faf8f5] hover:bg-white border-[#e5dfd3]'
                  }`}
                >
                  <div>
                    {/* Swatch Preview */}
                    <div
                      className="w-full h-11 rounded-lg mb-2 shadow-2xs border border-black/10 flex items-center justify-center transition-transform group-hover:scale-102"
                      style={{ backgroundColor: c.hex }}
                    >
                      {isCopied ? (
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded shadow-xs ${
                            isLight ? 'bg-black text-white' : 'bg-white text-black'
                          }`}
                        >
                          Copied
                        </span>
                      ) : isAnchor ? (
                        <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs">
                          Anchor
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center justify-between gap-1 w-full">
                      <span className="text-[11px] font-bold text-[#1c1917] truncate leading-tight">
                        {c.name}
                      </span>
                      {isCopied ? (
                        <Check className="w-3 h-3 text-emerald-600 shrink-0" />
                      ) : (
                        <Copy className="w-2.5 h-2.5 text-[#a8a29e] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      )}
                    </div>

                    <div className="flex items-center justify-between text-[10px] mt-1 text-[#78716c]">
                      <span className="font-mono text-[10px]">{c.hex}</span>
                      <span className="font-semibold text-[9px] text-[#8c8273]">
                        {c.hueOffset === 0 ? '0°' : `${c.hueOffset > 0 ? '+' : ''}${c.hueOffset}°`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 pt-1.5 border-t border-[#ede7dc]">
                    <span className="text-[9px] uppercase font-bold tracking-wider text-[#8a3b2b] block truncate">
                      {c.role}
                    </span>
                    <p className="text-[10px] text-[#6e675b] leading-tight line-clamp-2 mt-0.5">
                      {c.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Styling Directive Footer */}
        <div className="mt-4 pt-3.5 border-t border-[#ede7dc] flex items-start gap-2 bg-[#faf8f5] p-3 rounded-xl border border-[#e5dfd3]">
          <Sparkles className="w-3.5 h-3.5 text-[#b3543b] shrink-0 mt-0.5" />
          <p className="text-xs text-[#57534e] leading-relaxed">
            <span className="font-semibold text-[#1c1917]">Stylist Directive: </span>
            {palette.stylingDirective}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="border-t border-[#e2dcce] bg-[#faf7f2]/90 p-6 lg:p-8 space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8c8273] uppercase tracking-widest">
            <Palette className="w-4 h-4 text-[#b3543b]" />
            <span>Harmonic Color Science</span>
          </div>
          <h3 className="font-editorial text-2xl sm:text-3xl text-[#1c1917] font-semibold mt-1">
            Complementary & Analogous Palettes
          </h3>
          <p className="text-xs text-[#78716c] mt-1 max-w-2xl leading-relaxed">
            Color wheel calculations derived directly from your piece’s dominant hue. Explore high-energy
            complementary pairings and graceful tone-on-tone analogous gradients to expand your styling repertoire.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 p-1 bg-[#ede6da] rounded-xl self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('both')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'both'
                ? 'bg-white text-[#1c1917] shadow-xs'
                : 'text-[#6e675b] hover:text-[#1c1917]'
            }`}
          >
            Compare Both
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('complementary')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'complementary'
                ? 'bg-white text-[#1c1917] shadow-xs'
                : 'text-[#6e675b] hover:text-[#1c1917]'
            }`}
          >
            Complementary (180°)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('analogous')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              activeTab === 'analogous'
                ? 'bg-white text-[#1c1917] shadow-xs'
                : 'text-[#6e675b] hover:text-[#1c1917]'
            }`}
          >
            Analogous (±30°)
          </button>
        </div>
      </div>

      {/* Anchor Color Selector */}
      <div className="p-4 rounded-xl bg-white/70 border border-[#e2dcce] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CircleDot className="w-4 h-4 text-[#8a3b2b]" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#292524] block">
              Active Anchor Hue: <span className="text-[#8a3b2b]">{currentAnchor.name}</span>
            </span>
            <span className="text-[11px] text-[#78716c]">
              Select any extracted shade from your piece to compute custom color harmonies
            </span>
          </div>
        </div>

        {/* Color buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {primaryColors.map((color, i) => {
            const isSelected = color.hex.toLowerCase() === currentAnchor.hex.toLowerCase();
            return (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedAnchorHex(color.hex)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#1c1917] text-white border-[#1c1917] shadow-2xs font-medium'
                    : 'bg-white text-[#44403c] border-[#ded7cb] hover:bg-[#f5efe6]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/10 shrink-0"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="truncate max-w-[120px]">{color.name}</span>
                {color.role === 'Dominant' && (
                  <span className={`text-[9px] uppercase px-1 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-[#e9e1d5] text-[#5c5446]'}`}>
                    Dominant
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Palettes Display */}
      {activeTab === 'both' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {renderPaletteCard(complementaryPalette)}
          {renderPaletteCard(analogousPalette)}
        </div>
      ) : activeTab === 'complementary' ? (
        renderPaletteCard(complementaryPalette)
      ) : (
        renderPaletteCard(analogousPalette)
      )}
    </div>
  );
};
