import React, { useState, useMemo } from 'react';
import {
  StylistItemAnalysis,
  SeasonName,
  SeasonalLayeringStrategy,
} from '../types/stylist';
import { getSeasonalTransitionGuide } from '../utils/seasonalAdvisor';
import {
  Flower2,
  Sun,
  Leaf,
  Snowflake,
  Layers,
  Footprints,
  Sparkles,
  CalendarRange,
  Palette,
} from 'lucide-react';

interface SeasonalTransitionSectionProps {
  analysis: StylistItemAnalysis;
}

const SEASON_META: Record<
  SeasonName,
  {
    icon: React.FC<{ className?: string }>;
    badgeClass: string;
    accentBorder: string;
    iconColor: string;
    activeTabClass: string;
  }
> = {
  Spring: {
    icon: Flower2,
    badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    accentBorder: 'border-t-emerald-600/70',
    iconColor: 'text-emerald-700',
    activeTabClass: 'bg-emerald-900 text-white shadow-xs',
  },
  Summer: {
    icon: Sun,
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    accentBorder: 'border-t-amber-500/80',
    iconColor: 'text-amber-600',
    activeTabClass: 'bg-amber-800 text-white shadow-xs',
  },
  Autumn: {
    icon: Leaf,
    badgeClass: 'bg-orange-50 text-orange-900 border-orange-200',
    accentBorder: 'border-t-[#b3543b]',
    iconColor: 'text-[#b3543b]',
    activeTabClass: 'bg-[#8a3b2b] text-white shadow-xs',
  },
  Winter: {
    icon: Snowflake,
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
    accentBorder: 'border-t-slate-600/80',
    iconColor: 'text-slate-600',
    activeTabClass: 'bg-slate-800 text-white shadow-xs',
  },
};

export const SeasonalTransitionSection: React.FC<SeasonalTransitionSectionProps> = ({
  analysis,
}) => {
  const [selectedSeason, setSelectedSeason] = useState<'All' | SeasonName>('All');

  const guide = useMemo(() => getSeasonalTransitionGuide(analysis), [analysis]);

  const visibleStrategies =
    selectedSeason === 'All'
      ? guide.strategies
      : guide.strategies.filter((s) => s.season === selectedSeason);

  const renderStrategyCard = (strategy: SeasonalLayeringStrategy, isExpanded: boolean) => {
    const meta = SEASON_META[strategy.season];
    const Icon = meta.icon;

    return (
      <div
        key={strategy.season}
        className={`bg-white rounded-2xl border border-[#ded7cb] border-t-3 ${meta.accentBorder} p-5 flex flex-col justify-between shadow-2xs hover:border-[#cfc6b7] transition-all`}
      >
        <div className="space-y-4">
          {/* Season Card Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm border ${meta.badgeClass}`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{strategy.season}</span>
                </span>
                <span className="text-[11px] font-mono text-[#8c8273]">
                  {strategy.tempRange}
                </span>
              </div>
              <h4 className="font-editorial text-xl text-[#1c1917] font-semibold mt-1.5">
                {strategy.moodTitle}
              </h4>
            </div>
          </div>

          {/* 3-Tier Layering Formula */}
          <div className="rounded-xl bg-[#faf8f5] border border-[#ede7dc] p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#6e675b]">
              <Layers className="w-3 h-3 text-[#b3543b]" />
              <span>Layering Architecture</span>
            </div>

            <div className={`grid gap-2 ${isExpanded ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'}`}>
              <div className="bg-white rounded-lg p-2.5 border border-[#e7e0d4]">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#8c8273] block">
                  01 · Base
                </span>
                <p className="text-xs text-[#292524] leading-snug mt-0.5">
                  {strategy.layeringFormula.baseLayer}
                </p>
              </div>

              <div className="bg-white rounded-lg p-2.5 border border-[#e7e0d4]">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#8c8273] block">
                  02 · Mid / Accent
                </span>
                <p className="text-xs text-[#292524] leading-snug mt-0.5">
                  {strategy.layeringFormula.midLayer}
                </p>
              </div>

              <div className="bg-white rounded-lg p-2.5 border border-[#e7e0d4]">
                <span className="text-[9px] font-bold uppercase tracking-widest text-[#8c8273] block">
                  03 · Outer
                </span>
                <p className="text-xs text-[#292524] leading-snug mt-0.5">
                  {strategy.layeringFormula.outerLayer}
                </p>
              </div>
            </div>
          </div>

          {/* Layering Technique & Footwear */}
          <div className={`grid gap-3 ${isExpanded ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#2b4c3e]">
                <Sparkles className="w-3 h-3" />
                <span>Layering Technique</span>
              </div>
              <p className="text-xs text-[#57534e] leading-relaxed">
                {strategy.layeringTechnique}
              </p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#44403c]">
                <Footprints className="w-3 h-3 text-[#8c8273]" />
                <span>Footwear & Legwear</span>
              </div>
              <p className="text-xs text-[#57534e] leading-relaxed">
                {strategy.footwearAndLegwear}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Fabrics & Seasonal Color Shift */}
        <div className="mt-4 pt-3.5 border-t border-[#ede7dc] space-y-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8c8273] mr-1">
              Companion Fabrics:
            </span>
            {strategy.keyFabrics.map((fabric, idx) => (
              <span
                key={idx}
                className="text-[11px] text-[#44403c] px-2 py-0.5 bg-[#f5f0e7] border border-[#e3dcd0] rounded"
              >
                {fabric}
              </span>
            ))}
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#6e675b] bg-[#faf7f2] rounded-lg px-3 py-2 border border-[#e8e1d5]">
            <Palette className="w-3.5 h-3.5 text-[#b3543b] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[#292524] font-semibold">Color Shift: </strong>
              {strategy.colorShiftNote}
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="border-t border-[#e2dcce] bg-[#f5f1eb]/80 p-6 lg:p-8 space-y-6">
      {/* Header & Season Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8c8273] uppercase tracking-widest">
            <CalendarRange className="w-4 h-4 text-[#b3543b]" />
            <span>Four-Season Versatility</span>
          </div>
          <h3 className="font-editorial text-2xl sm:text-3xl text-[#1c1917] font-semibold mt-1">
            Seasonal Transition & Layering Guide
          </h3>
          <p className="text-xs text-[#78716c] mt-1 leading-relaxed">
            {guide.wearabilitySummary}
          </p>
        </div>

        {/* Season Filter Switcher */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#eae3d7] rounded-xl self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setSelectedSeason('All')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              selectedSeason === 'All'
                ? 'bg-[#1c1917] text-white shadow-xs'
                : 'text-[#6e675b] hover:text-[#1c1917]'
            }`}
          >
            All 4 Seasons
          </button>
          {guide.strategies.map((s) => {
            const meta = SEASON_META[s.season];
            const Icon = meta.icon;
            const isActive = selectedSeason === s.season;
            return (
              <button
                key={s.season}
                type="button"
                onClick={() => setSelectedSeason(s.season)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive ? meta.activeTabClass : 'text-[#6e675b] hover:text-[#1c1917]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : meta.iconColor}`} />
                <span>{s.season}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Seasonal Strategy Grid */}
      <div
        className={
          selectedSeason === 'All'
            ? 'grid grid-cols-1 md:grid-cols-2 gap-5'
            : 'grid grid-cols-1 gap-5'
        }
      >
        {visibleStrategies.map((strategy) =>
          renderStrategyCard(strategy, selectedSeason !== 'All')
        )}
      </div>
    </div>
  );
};
