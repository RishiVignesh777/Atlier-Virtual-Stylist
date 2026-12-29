import React, { useState, useMemo, useEffect } from 'react';
import { OutfitOption } from '../types/stylist';
import {
  BUDGET_TIER_OPTIONS,
  BudgetTierMode,
  CURRENCY_META,
  CurrencyCode,
  calculateOutfitBudget,
  formatMoney,
  formatRange,
} from '../utils/budgetCalculator';
import {
  Calculator,
  Check,
  DollarSign,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Wallet,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

interface BudgetBreakdownSectionProps {
  outfits: OutfitOption[];
  selectedOutfitId: string;
  onSelectOutfit: (outfitId: string) => void;
}

export const BudgetBreakdownSection: React.FC<BudgetBreakdownSectionProps> = ({
  outfits,
  selectedOutfitId,
  onSelectOutfit,
}) => {
  const [tierMode, setTierMode] = useState<BudgetTierMode>('as-styled');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [targetBudgetInput, setTargetBudgetInput] = useState<string>('');
  const [excludedIdsByOutfit, setExcludedIdsByOutfit] = useState<Record<string, string[]>>({});

  // Default: exclude hero pieces the user already owns so the total reflects "Complete the Look"
  useEffect(() => {
    setExcludedIdsByOutfit((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const outfit of outfits) {
        if (!next[outfit.id]) {
          next[outfit.id] = outfit.pieces
            .filter((p) => p.isHeroItem)
            .map((p) => p.id);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [outfits]);

  const activeOutfit = outfits.find((o) => o.id === selectedOutfitId) || outfits[0];

  const activeExcludedSet = useMemo(() => {
    return new Set(excludedIdsByOutfit[activeOutfit.id] || []);
  }, [excludedIdsByOutfit, activeOutfit.id]);

  // Budget summary for the currently active outfit (with user toggles)
  const activeSummary = useMemo(() => {
    return calculateOutfitBudget(activeOutfit, tierMode, activeExcludedSet);
  }, [activeOutfit, tierMode, activeExcludedSet]);

  // Side-by-side summary for all 3 outfits (using their excluded sets or hero-excluded default)
  const allOutfitSummaries = useMemo(() => {
    return outfits.map((outfit) => {
      const excluded = new Set(
        excludedIdsByOutfit[outfit.id] ??
          outfit.pieces.filter((p) => p.isHeroItem).map((p) => p.id)
      );
      const summary = calculateOutfitBudget(outfit, tierMode, excluded);
      const shoppingMin = summary.pieces
        .filter((est) => !excluded.has(est.piece.id))
        .reduce((sum, est) => sum + est.minUsd, 0);
      const shoppingMax = summary.pieces
        .filter((est) => !excluded.has(est.piece.id))
        .reduce((sum, est) => sum + est.maxUsd, 0);
      return {
        outfit,
        summary,
        shoppingMin,
        shoppingMax,
        shoppingMid: Math.round((shoppingMin + shoppingMax) / 2),
        shoppingCount: summary.pieces.filter((est) => !excluded.has(est.piece.id)).length,
      };
    });
  }, [outfits, tierMode, excludedIdsByOutfit]);

  const activeShoppingTotals = useMemo(() => {
    const included = activeSummary.pieces.filter(
      (est) => !activeExcludedSet.has(est.piece.id)
    );
    const minUsd = included.reduce((sum, e) => sum + e.minUsd, 0);
    const maxUsd = included.reduce((sum, e) => sum + e.maxUsd, 0);
    return {
      minUsd,
      maxUsd,
      midUsd: Math.round((minUsd + maxUsd) / 2),
      count: included.length,
    };
  }, [activeSummary, activeExcludedSet]);

  const heroPieceIds = activeOutfit.pieces.filter((p) => p.isHeroItem).map((p) => p.id);
  const isHeroExcluded = heroPieceIds.length > 0 && heroPieceIds.every((id) => activeExcludedSet.has(id));

  const togglePiece = (pieceId: string) => {
    setExcludedIdsByOutfit((prev) => {
      const current = new Set(prev[activeOutfit.id] || []);
      if (current.has(pieceId)) {
        current.delete(pieceId);
      } else {
        current.add(pieceId);
      }
      return {
        ...prev,
        [activeOutfit.id]: Array.from(current),
      };
    });
  };

  const toggleIncludeHero = () => {
    setExcludedIdsByOutfit((prev) => {
      const current = new Set(prev[activeOutfit.id] || []);
      if (isHeroExcluded) {
        heroPieceIds.forEach((id) => current.delete(id));
      } else {
        heroPieceIds.forEach((id) => current.add(id));
      }
      return {
        ...prev,
        [activeOutfit.id]: Array.from(current),
      };
    });
  };

  const resetActiveChecks = () => {
    setExcludedIdsByOutfit((prev) => ({
      ...prev,
      [activeOutfit.id]: heroPieceIds,
    }));
  };

  // Optional user budget cap evaluation
  const parsedTarget = parseFloat(targetBudgetInput.replace(/[^0-9.]/g, ''));
  const targetUsd = !isNaN(parsedTarget) && parsedTarget > 0
    ? parsedTarget / CURRENCY_META[currency].rate
    : null;

  const budgetStatus = useMemo(() => {
    if (!targetUsd) return null;
    if (activeShoppingTotals.maxUsd <= targetUsd) {
      return {
        state: 'under' as const,
        label: 'Comfortably Within Budget',
        detail: `${formatMoney(targetUsd - activeShoppingTotals.maxUsd, currency)} buffer below your cap`,
        className: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        icon: CheckCircle2,
      };
    }
    if (activeShoppingTotals.minUsd <= targetUsd) {
      return {
        state: 'near' as const,
        label: 'Achievable at Entry End',
        detail: `Min estimate fits your ${formatMoney(targetUsd, currency)} target — try High Street on bags or shoes`,
        className: 'bg-amber-50 border-amber-200 text-amber-900',
        icon: TrendingUp,
      };
    }
    return {
      state: 'over' as const,
      label: 'Over Target Budget',
      detail: `${formatMoney(activeShoppingTotals.minUsd - targetUsd, currency)} above cap — uncheck pieces you own or switch to High Street`,
      className: 'bg-rose-50 border-rose-200 text-rose-900',
      icon: AlertTriangle,
    };
  }, [targetUsd, activeShoppingTotals, currency]);

  const tierBadgeClass = (tierLabel: string) => {
    if (tierLabel.includes('High Street')) {
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    }
    if (tierLabel.includes('Luxury')) {
      return 'bg-amber-50 text-amber-900 border-amber-200';
    }
    return 'bg-[#f3ede3] text-[#5c5446] border-[#dfd7c9]';
  };

  return (
    <div className="bg-[#f7f4ee] rounded-2xl border border-[#e4ded3] overflow-hidden shadow-xs">
      {/* Header Bar */}
      <div className="p-5 sm:p-6 bg-white/70 border-b border-[#e8e2d7] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1c1917] text-white flex items-center justify-center shrink-0 shadow-2xs">
            <Calculator className="w-4.5 h-4.5 text-amber-200" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-editorial text-2xl text-[#1c1917] font-semibold">
                Estimated Price Range & Budget Breakdown
              </h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-[#eee7db] text-[#6b6253]">
                All 3 Looks
              </span>
            </div>
            <p className="text-xs text-[#78716c] mt-0.5">
              Compare estimated shopping totals across Casual, Business, and Night Out, toggle pieces you already own, or switch retail tiers.
            </p>
          </div>
        </div>

        {/* Currency & Tier Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Currency Switcher */}
          <div className="flex items-center p-1 bg-[#f0eae1] rounded-lg">
            {(['USD', 'EUR', 'GBP'] as CurrencyCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setCurrency(code)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer ${
                  currency === code
                    ? 'bg-white text-[#1c1917] shadow-2xs'
                    : 'text-[#6e675b] hover:text-[#1c1917]'
                }`}
              >
                {CURRENCY_META[code].symbol} {code}
              </button>
            ))}
          </div>

          {/* Tier Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#f0eae1] rounded-xl">
            {BUDGET_TIER_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTierMode(opt.id)}
                title={opt.shortDesc}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  tierMode === opt.id
                    ? 'bg-[#1c1917] text-white shadow-xs'
                    : 'text-[#6e675b] hover:text-[#1c1917]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* 3-Outfit Side-by-Side Budget Comparison Strip */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6e675b]">
              Compare Estimated Budgets Across All 3 Curated Looks
            </span>
            <span className="text-[11px] text-[#8c8273]">Click a look to inspect breakdown</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {allOutfitSummaries.map(({ outfit, shoppingMin, shoppingMax, shoppingMid, shoppingCount, summary }) => {
              const isSelected = outfit.id === activeOutfit.id;
              return (
                <button
                  key={outfit.id}
                  type="button"
                  onClick={() => onSelectOutfit(outfit.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-white border-[#1c1917] ring-1 ring-[#1c1917]/15 shadow-xs'
                      : 'bg-white/65 border-[#e2dcce] hover:bg-white hover:border-[#cfc6b7]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#8a3b2b]">
                        {outfit.occasion}
                      </span>
                      {isSelected && (
                        <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#1c1917] text-white">
                          Active
                        </span>
                      )}
                    </div>
                    <h4 className="font-editorial text-lg font-semibold text-[#1c1917] truncate mt-0.5">
                      {outfit.title}
                    </h4>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#efe9df]">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-sm font-bold text-[#1c1917]">
                        {formatRange(shoppingMin, shoppingMax, currency)}
                      </span>
                      <span className="text-[10px] text-[#78716c]">
                        Avg {formatMoney(shoppingMid, currency)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[#8c8273] mt-1">
                      <span>{shoppingCount} pieces to buy</span>
                      <span>Full look: {formatRange(summary.totalMinUsd, summary.totalMaxUsd, currency)}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Outfit Summary Banner + Target Budget Checker */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Summary Totals Card */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#ded7cb] p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8c8273]">
                  <Wallet className="w-3.5 h-3.5 text-[#b3543b]" />
                  <span>{activeOutfit.occasion} Look · {BUDGET_TIER_OPTIONS.find((t) => t.id === tierMode)?.label} Tier</span>
                </div>
                <div className="font-editorial text-3xl sm:text-4xl text-[#1c1917] font-semibold mt-1 tracking-tight">
                  {formatRange(activeShoppingTotals.minUsd, activeShoppingTotals.maxUsd, currency)}
                </div>
                <p className="text-xs text-[#78716c] mt-1">
                  Estimated for <strong className="text-[#292524]">{activeShoppingTotals.count}</strong> selected {activeShoppingTotals.count === 1 ? 'item' : 'items'}
                  {isHeroExcluded ? ' (excluding your hero item)' : ' (including hero item)'} · Midpoint{' '}
                  <strong className="text-[#292524]">{formatMoney(activeShoppingTotals.midUsd, currency)}</strong>
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleIncludeHero}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                    isHeroExcluded
                      ? 'bg-[#faf8f5] text-[#44403c] border-[#ded7cb] hover:bg-[#efe9df]'
                      : 'bg-[#1c1917] text-white border-[#1c1917]'
                  }`}
                >
                  {isHeroExcluded ? '+ Include Hero Item Price' : 'Hero Item Included'}
                </button>
                <button
                  type="button"
                  onClick={resetActiveChecks}
                  className="text-[11px] text-[#78716c] hover:text-[#1c1917] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Selection</span>
                </button>
              </div>
            </div>

            {/* Category Allocation Stacked Bar */}
            <div className="pt-3 border-t border-[#f0eae0] space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-wider text-[#57534e]">
                  Budget Allocation by Category
                </span>
                <span className="text-[#8c8273]">% of midpoint total</span>
              </div>

              {activeSummary.allocations.length > 0 ? (
                <>
                  <div className="h-3 rounded-full overflow-hidden flex bg-[#f0eae1] border border-black/5">
                    {activeSummary.allocations.map((alloc) => (
                      <div
                        key={alloc.category}
                        style={{
                          width: `${Math.max(alloc.sharePercent, 4)}%`,
                          backgroundColor: alloc.color,
                        }}
                        title={`${alloc.category}: ${alloc.sharePercent}% (${formatRange(alloc.minUsd, alloc.maxUsd, currency)})`}
                        className="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {activeSummary.allocations.map((alloc) => (
                      <div key={alloc.category} className="flex items-center gap-1.5 text-[11px] text-[#44403c]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: alloc.color }}
                        />
                        <span className="font-medium">{alloc.category}</span>
                        <span className="text-[#8c8273] font-mono">
                          {alloc.sharePercent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#8c8273] italic">
                  All pieces are marked as owned. Check items below to calculate shopping costs.
                </p>
              )}
            </div>
          </div>

          {/* Target Budget Cap Checker */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#ded7cb] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#2b4c3e]">
                <DollarSign className="w-3.5 h-3.5 text-emerald-700" />
                <span>Personal Budget Checker</span>
              </div>

              <div>
                <label className="text-[11px] text-[#78716c] block mb-1.5">
                  Set your max spending target for this look ({currency})
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#8c8273]">
                    {CURRENCY_META[currency].symbol}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={targetBudgetInput}
                    onChange={(e) => setTargetBudgetInput(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full text-sm font-mono bg-[#faf8f5] border border-[#ded7cb] rounded-xl pl-8 pr-4 py-2.5 text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:ring-1 focus:ring-[#1c1917]"
                  />
                </div>

                {/* Quick target presets */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[250, 500, 900, 1800].map((val) => {
                    const convertedVal = Math.round(val * CURRENCY_META[currency].rate);
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setTargetBudgetInput(String(convertedVal))}
                        className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#f5f0e7] hover:bg-[#e8e0d2] text-[#44403c] border border-[#e3dcd0] cursor-pointer transition-colors"
                      >
                        {CURRENCY_META[currency].symbol}{convertedVal.toLocaleString()}
                      </button>
                    );
                  })}
                  {targetBudgetInput && (
                    <button
                      type="button"
                      onClick={() => setTargetBudgetInput('')}
                      className="text-[10px] text-[#8c8273] hover:text-[#1c1917] underline ml-1 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {budgetStatus ? (
                <div className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${budgetStatus.className}`}>
                  <budgetStatus.icon className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">{budgetStatus.label}</span>
                    <span className="text-[11px] opacity-90">{budgetStatus.detail}</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#faf8f5] border border-[#e8e2d7] text-xs text-[#6e675b] flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#b3543b] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Invest most in outerwear, leather bags, and footwear for cost-per-wear longevity, and save on basic knitwear or cotton tees.
                  </p>
                </div>
              )}
            </div>

            <p className="text-[10px] text-[#9c9384] leading-snug">
              Estimates reflect typical North American/European retail brackets based on garment category, materials, and selected tier.
            </p>
          </div>
        </div>

        {/* Piece-by-Piece Breakdown Table / List */}
        <div className="bg-white rounded-2xl border border-[#ded7cb] overflow-hidden">
          <div className="px-5 py-3.5 bg-[#faf8f5] border-b border-[#e8e2d7] flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#44403c]">
              Piece-by-Piece Cost Breakdown ({activeOutfit.pieces.length})
            </span>
            <span className="text-[11px] text-[#78716c]">
              Uncheck items you already own
            </span>
          </div>

          <div className="divide-y divide-[#efe9df]">
            {activeSummary.pieces.map((est) => {
              const isExcluded = activeExcludedSet.has(est.piece.id);
              const pctOfActive =
                !isExcluded && activeShoppingTotals.midUsd > 0
                  ? Math.round((est.midUsd / activeShoppingTotals.midUsd) * 100)
                  : 0;

              return (
                <div
                  key={est.piece.id}
                  onClick={() => togglePiece(est.piece.id)}
                  className={`px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isExcluded
                      ? 'bg-[#faf9f6] opacity-65 hover:opacity-90'
                      : 'hover:bg-[#fcfaf6]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Checkbox */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePiece(est.piece.id);
                      }}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        !isExcluded
                          ? 'bg-[#1c1917] border-[#1c1917] text-white'
                          : 'bg-white border-[#cfc6b7] text-transparent'
                      }`}
                      aria-label={isExcluded ? `Include ${est.piece.name}` : `Exclude ${est.piece.name}`}
                    >
                      <Check className="w-3 h-3" />
                    </button>

                    {/* Color swatch */}
                    <span
                      className="w-6 h-6 rounded-md border border-black/10 shrink-0 shadow-2xs"
                      style={{ backgroundColor: est.piece.hex }}
                    />

                    {/* Name & Metadata */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[#8c8273]">
                          {est.piece.role}
                        </span>
                        {est.piece.isHeroItem && (
                          <span className="text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-[#eee6d8] text-[#5c5446]">
                            Owned Hero
                          </span>
                        )}
                        <span
                          className={`text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border ${tierBadgeClass(
                            est.tierLabel
                          )}`}
                        >
                          {est.tierLabel.split('/')[0]?.trim()}
                        </span>
                      </div>
                      <p
                        className={`text-xs font-semibold truncate mt-0.5 ${
                          isExcluded ? 'line-through text-[#78716c]' : 'text-[#1c1917]'
                        }`}
                      >
                        {est.piece.name}
                      </p>
                    </div>
                  </div>

                  {/* Price Estimate & Share Bar */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-8 sm:pl-0 shrink-0">
                    {!isExcluded ? (
                      <div className="w-24 hidden md:block">
                        <div className="h-1.5 bg-[#f0eae1] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#b3543b] rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, Math.max(pctOfActive, 3))}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-[#8c8273] font-mono block text-right mt-0.5">
                          {pctOfActive}% share
                        </span>
                      </div>
                    ) : (
                      <span className="text-[10px] uppercase tracking-wider font-semibold text-[#8c8273] hidden md:inline">
                        Skipped / Owned
                      </span>
                    )}

                    <div className="text-right min-w-[110px]">
                      <span
                        className={`font-mono text-xs font-bold block ${
                          isExcluded ? 'text-[#a8a29e] line-through' : 'text-[#1c1917]'
                        }`}
                      >
                        {formatRange(est.minUsd, est.maxUsd, currency)}
                      </span>
                      <span className="text-[10px] text-[#8c8273]">
                        Mid: {formatMoney(est.midUsd, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Table Footer Total */}
          <div className="px-5 py-3.5 bg-[#faf8f5] border-t border-[#e8e2d7] flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#44403c]">
              Selected Shopping Total ({activeShoppingTotals.count} of {activeOutfit.pieces.length} pieces)
            </span>
            <span className="font-mono text-sm font-bold text-[#1c1917]">
              {formatRange(activeShoppingTotals.minUsd, activeShoppingTotals.maxUsd, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
