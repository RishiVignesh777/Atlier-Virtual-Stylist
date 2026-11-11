import React, { useState } from 'react';
import { StylistItemAnalysis } from '../types/stylist';
import { getGarmentSizingGuide, GarmentSizingGuide } from '../utils/sizingAdvisor';
import {
  Ruler,
  Scissors,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Layers,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowUpDown,
  Compass,
} from 'lucide-react';

interface GarmentSizingSectionProps {
  analysis: StylistItemAnalysis;
}

export const GarmentSizingSection: React.FC<GarmentSizingSectionProps> = ({ analysis }) => {
  const [showSizeTable, setShowSizeTable] = useState(false);
  const guide: GarmentSizingGuide = getGarmentSizingGuide(analysis);

  const getFitBadgeColor = (fit: GarmentSizingGuide['fitTendency']) => {
    switch (fit) {
      case 'Forgiving / Flowy Fit':
        return 'bg-emerald-50 text-emerald-900 border-emerald-200';
      case 'True to Size':
        return 'bg-blue-50 text-blue-900 border-blue-200';
      case 'Size Up If Between Sizes':
        return 'bg-amber-50 text-amber-900 border-amber-200';
      case 'Size Down For Tailored Fit':
        return 'bg-purple-50 text-purple-900 border-purple-200';
      default:
        return 'bg-stone-50 text-stone-900 border-stone-200';
    }
  };

  const getStretchBadgeColor = (stretch: GarmentSizingGuide['stretchFactor']) => {
    if (stretch.includes('Rigid')) {
      return 'bg-rose-50 text-rose-800 border-rose-200';
    } else if (stretch.includes('Low')) {
      return 'bg-amber-50 text-amber-800 border-amber-200';
    } else if (stretch.includes('Moderate')) {
      return 'bg-blue-50 text-blue-800 border-blue-200';
    } else {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
  };

  return (
    <div className="border-t border-[#e2dcce] bg-[#faf7f2]/70 p-6 lg:p-8 space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8c8273] uppercase tracking-widest">
            <Ruler className="w-4 h-4 text-[#b3543b]" />
            <span>Fabric & Silhouette Sizing Intelligence</span>
          </div>
          <h3 className="font-editorial text-2xl sm:text-3xl text-[#1c1917] font-semibold mt-1">
            Garment Sizing & Fit Advisor
          </h3>
          <p className="text-xs text-[#78716c] mt-1 max-w-2xl leading-relaxed">
            Standard sizing recommendations deduced directly from the detected{' '}
            <span className="font-medium text-[#292524]">{analysis.materialTexture}</span> and{' '}
            <span className="font-medium text-[#292524]">{analysis.silhouetteAndCut}</span>.
          </p>
        </div>

        {/* Fit Tendency & Stretch Badges */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div
            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 shadow-2xs ${getFitBadgeColor(
              guide.fitTendency
            )}`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fit: {guide.fitTendency}</span>
          </div>

          <div
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 shadow-2xs ${getStretchBadgeColor(
              guide.stretchFactor
            )}`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{guide.stretchFactor}</span>
          </div>
        </div>
      </div>

      {/* 3 Core Fit Determinants Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Measurement Anchor */}
        <div className="p-4 rounded-xl bg-white border border-[#ded7cb] flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8a3b2b] mb-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>Primary Measurement Anchor</span>
            </div>
            <p className="text-sm font-semibold text-[#1c1917]">
              {guide.primaryMeasurementAnchor}
            </p>
          </div>
          <p className="text-xs text-[#6e675b] mt-2.5 pt-2.5 border-t border-[#f0eae0] leading-relaxed">
            Base your numeric size selection strictly on this anchor measurement rather than full body averages.
          </p>
        </div>

        {/* Fabric Elasticity & Behavior */}
        <div className="p-4 rounded-xl bg-white border border-[#ded7cb] flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#2b4c3e] mb-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Fabric Hand & Stretch Behavior</span>
            </div>
            <p className="text-xs text-[#292524] font-medium leading-relaxed">
              {guide.fabricBehavior}
            </p>
          </div>
          <div className="mt-2.5 pt-2.5 border-t border-[#f0eae0] flex items-center justify-between text-[11px] text-[#78716c]">
            <span>Elasticity coefficient:</span>
            <span className="font-semibold text-[#1c1917]">{guide.stretchFactor.split(' ')[0]}</span>
          </div>
        </div>

        {/* Silhouette Profile */}
        <div className="p-4 rounded-xl bg-white border border-[#ded7cb] flex flex-col justify-between shadow-2xs">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#44403c] mb-1.5">
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>Silhouette Fit Profile</span>
            </div>
            <p className="text-xs text-[#292524] font-medium leading-relaxed">
              {guide.silhouetteFitProfile}
            </p>
          </div>
          <p className="text-xs text-[#6e675b] mt-2.5 pt-2.5 border-t border-[#f0eae0] leading-relaxed">
            Engineered cut provides ease through secondary body zones without fabric pull.
          </p>
        </div>
      </div>

      {/* Sizing Recommendations & Tailoring Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Sizing Tips Checklist (7 cols) */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white border border-[#ded7cb] space-y-3 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#44403c] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              Standard Sizing Directives
            </span>
            <span className="text-[11px] text-[#78716c]">{guide.sizingTips.length} fit rules</span>
          </div>

          <div className="space-y-2.5">
            {guide.sizingTips.map((tip, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#faf8f5] border border-[#ede7dc] flex items-start gap-3"
              >
                <span className="w-5 h-5 rounded-full bg-[#1c1917] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <p className="text-xs text-[#44403c] leading-relaxed">{tip}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tailoring & Alteration Guidance (5 cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white border border-[#ded7cb] space-y-3.5 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8a3b2b]">
            <Scissors className="w-4 h-4 text-[#8a3b2b]" />
            <span>Tailoring & Hem Considerations</span>
          </div>

          <p className="text-xs text-[#57534e] leading-relaxed">
            {guide.tailoringNotes}
          </p>

          <div className="p-3 bg-[#faf7f2] rounded-xl border border-[#e5dfd3] text-xs text-[#6e675b] leading-relaxed space-y-1">
            <span className="font-semibold text-[#1c1917] block">Stylist Golden Rule:</span>
            Always buy to fit the most rigid, non-stretch portion of the garment. Excess fabric in relaxed zones can be shaped, but tight rigid seams cannot be widened.
          </div>
        </div>
      </div>

      {/* Expandable International Size Conversion Table */}
      <div className="rounded-xl border border-[#ded7cb] bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setShowSizeTable(!showSizeTable)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-[#faf7f2] transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-[#78716c]" />
            <span className="text-xs font-semibold text-[#292524] uppercase tracking-wider">
              International Standard Size Conversion Reference
            </span>
            <span className="text-[11px] text-[#78716c] hidden sm:inline">
              (US, UK, EU, IT & Measurement Guidelines)
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-[#78716c]">
            <span>{showSizeTable ? 'Hide Table' : 'Show Table'}</span>
            {showSizeTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showSizeTable && (
          <div className="p-4 border-t border-[#ede7dc] bg-[#faf8f5] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-[#e2dcce] text-[#8c8273] uppercase text-[10px] tracking-wider">
                  <th className="py-2 px-3">Standard</th>
                  <th className="py-2 px-3">US / CA</th>
                  <th className="py-2 px-3">UK / AU</th>
                  <th className="py-2 px-3">EU</th>
                  <th className="py-2 px-3">IT</th>
                  <th className="py-2 px-3">Natural Waist</th>
                  <th className="py-2 px-3">Chest / Bust</th>
                  <th className="py-2 px-3">High Hip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ede7dc] text-[#44403c]">
                <tr>
                  <td className="py-2 px-3 font-semibold text-[#1c1917]">XS</td>
                  <td className="py-2 px-3">0 – 2</td>
                  <td className="py-2 px-3">4 – 6</td>
                  <td className="py-2 px-3">32 – 34</td>
                  <td className="py-2 px-3">36 – 38</td>
                  <td className="py-2 px-3">24" – 25" (61-64 cm)</td>
                  <td className="py-2 px-3">31" – 32" (79-82 cm)</td>
                  <td className="py-2 px-3">34" – 35" (86-89 cm)</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[#1c1917]">S</td>
                  <td className="py-2 px-3">4 – 6</td>
                  <td className="py-2 px-3">8 – 10</td>
                  <td className="py-2 px-3">36 – 38</td>
                  <td className="py-2 px-3">40 – 42</td>
                  <td className="py-2 px-3">26" – 27" (66-69 cm)</td>
                  <td className="py-2 px-3">33" – 34" (84-87 cm)</td>
                  <td className="py-2 px-3">36" – 37" (91-94 cm)</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[#1c1917]">M</td>
                  <td className="py-2 px-3">8 – 10</td>
                  <td className="py-2 px-3">12 – 14</td>
                  <td className="py-2 px-3">40 – 42</td>
                  <td className="py-2 px-3">44 – 46</td>
                  <td className="py-2 px-3">28" – 29" (71-74 cm)</td>
                  <td className="py-2 px-3">35" – 37" (89-94 cm)</td>
                  <td className="py-2 px-3">38" – 40" (97-102 cm)</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[#1c1917]">L</td>
                  <td className="py-2 px-3">12 – 14</td>
                  <td className="py-2 px-3">16 – 18</td>
                  <td className="py-2 px-3">44 – 46</td>
                  <td className="py-2 px-3">48 – 50</td>
                  <td className="py-2 px-3">30" – 32" (76-81 cm)</td>
                  <td className="py-2 px-3">38" – 40" (97-102 cm)</td>
                  <td className="py-2 px-3">41" – 43" (104-109 cm)</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-[#1c1917]">XL</td>
                  <td className="py-2 px-3">16</td>
                  <td className="py-2 px-3">20</td>
                  <td className="py-2 px-3">48</td>
                  <td className="py-2 px-3">52</td>
                  <td className="py-2 px-3">33" – 35" (84-89 cm)</td>
                  <td className="py-2 px-3">41" – 43" (104-109 cm)</td>
                  <td className="py-2 px-3">44" – 46" (112-117 cm)</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
