import React, { useState } from 'react';
import { ChapterExpense, CurrencyCode, RouteLeg, TrailStyle } from '../types';
import { convertCurrency, CURRENCIES, formatMoney } from '../utils/currency';

interface RouteAndBudgetSectionProps {
  routeLegs: RouteLeg[];
  expenses: ChapterExpense[];
  budget: number;
  baseCurrency: CurrencyCode;
  editable?: boolean;
  onUpdateRouteLegs?: (legs: RouteLeg[]) => void;
  onUpdateExpenses?: (expenses: ChapterExpense[]) => void;
  onUpdateBudget?: (budget: number) => void;
  onUpdateBaseCurrency?: (code: CurrencyCode) => void;
}

const EXPENSE_CATEGORIES: ChapterExpense['category'][] = [
  'Stay',
  'Food',
  'Transport',
  'Activity',
  'Other',
];

const MODE_ICON: Record<TrailStyle, string> = {
  flight: 'flight',
  road: 'directions_car',
  train: 'train',
  stardust: 'explore',
};

export const RouteAndBudgetSection: React.FC<RouteAndBudgetSectionProps> = ({
  routeLegs,
  expenses,
  budget,
  baseCurrency,
  editable = true,
  onUpdateRouteLegs,
  onUpdateExpenses,
  onUpdateBudget,
  onUpdateBaseCurrency,
}) => {
  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>(baseCurrency);

  // Route leg inputs
  const [legDay, setLegDay] = useState(routeLegs.length + 1);
  const [legFrom, setLegFrom] = useState('');
  const [legTo, setLegTo] = useState('');
  const [legMode, setLegMode] = useState<TrailStyle>('train');
  const [legDist, setLegDist] = useState('120');

  // Expense inputs
  const [expLabel, setExpLabel] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCurrency, setExpCurrency] = useState<CurrencyCode>(baseCurrency);
  const [expCat, setExpCat] = useState<ChapterExpense['category']>('Food');

  const activeCurrency = editable ? baseCurrency : displayCurrency;

  const totalSpent = expenses.reduce(
    (sum, item) => sum + convertCurrency(item.amount, item.currency, activeCurrency),
    0,
  );
  const convertedBudget = convertCurrency(budget, baseCurrency, activeCurrency);
  const remaining = convertedBudget - totalSpent;
  const pct = convertedBudget > 0 ? Math.min(100, Math.round((totalSpent / convertedBudget) * 100)) : 0;
  const totalKm = routeLegs.reduce((sum, l) => sum + (Number(l.distanceKm) || 0), 0);

  const handleAddLeg = () => {
    if (!legFrom.trim() || !legTo.trim() || !onUpdateRouteLegs) return;
    onUpdateRouteLegs([
      ...routeLegs,
      {
        id: `leg-${Date.now()}`,
        day: Math.max(1, legDay),
        from: legFrom.trim(),
        to: legTo.trim(),
        mode: legMode,
        distanceKm: Math.max(0, Number(legDist) || 0),
      },
    ]);
    setLegDay((d) => d + 1);
    setLegFrom(legTo.trim());
    setLegTo('');
  };

  const handleAddExpense = () => {
    const amt = Number(expAmount);
    if (!expLabel.trim() || !Number.isFinite(amt) || amt <= 0 || !onUpdateExpenses) return;
    onUpdateExpenses([
      ...expenses,
      {
        id: `exp-${Date.now()}`,
        label: expLabel.trim(),
        amount: amt,
        currency: expCurrency,
        category: expCat,
      },
    ]);
    setExpLabel('');
    setExpAmount('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* Multi-Day Route Legs */}
      <div className="min-w-0 bg-white rounded-[2rem] border border-slate-200/75 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#161a32] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[20px] text-[#005db8]">route</span>
              Multi-Day Route Legs
            </h3>
            <p className="text-[11px] text-[#574140] tabular-nums">
              {routeLegs.length} legs • {totalKm.toLocaleString()} km total
            </p>
          </div>
        </div>

        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {routeLegs.length === 0 ? (
            <p className="text-xs text-[#574140] bg-[#fbf8ff] rounded-2xl p-4 text-center">
              No route legs added yet.
            </p>
          ) : (
            routeLegs.map((leg) => (
              <div
                key={leg.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#fbf8ff] border border-slate-100"
              >
                <div className="w-9 h-9 rounded-xl bg-[#e6f1fb] text-[#005db8] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">
                    {MODE_ICON[leg.mode] ?? 'route'}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#161a32] truncate">
                    Day {leg.day}: {leg.from} → {leg.to}
                  </p>
                  <p className="text-[11px] text-[#574140] capitalize tabular-nums">
                    {leg.mode} • {leg.distanceKm} km
                  </p>
                </div>
                {editable && onUpdateRouteLegs && (
                  <button
                    type="button"
                    onClick={() => onUpdateRouteLegs(routeLegs.filter((l) => l.id !== leg.id))}
                    aria-label="Remove route leg"
                    className="text-slate-400 hover:text-[#ae2f34]"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {editable && onUpdateRouteLegs && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                min={1}
                value={legDay}
                onChange={(e) => setLegDay(Number(e.target.value) || 1)}
                placeholder="Day"
                className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold tabular-nums"
              />
              <input
                type="text"
                value={legFrom}
                onChange={(e) => setLegFrom(e.target.value)}
                placeholder="From"
                className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs"
              />
              <input
                type="text"
                value={legTo}
                onChange={(e) => setLegTo(e.target.value)}
                placeholder="To"
                className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <select
                value={legMode}
                onChange={(e) => setLegMode(e.target.value as TrailStyle)}
                className="w-full sm:w-auto min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold"
              >
                <option value="flight">Flight</option>
                <option value="train">Train</option>
                <option value="road">Road</option>
                <option value="stardust">Other</option>
              </select>
              <input
                type="number"
                min={0}
                value={legDist}
                onChange={(e) => setLegDist(e.target.value)}
                placeholder="km"
                className="w-full sm:w-24 min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold tabular-nums"
              />
              <button
                type="button"
                onClick={handleAddLeg}
                className="col-span-2 sm:col-span-1 sm:flex-1 px-4 py-2 rounded-full bg-[#005db8] text-white text-xs font-bold whitespace-nowrap active:scale-95 transition-all"
              >
                + Add Leg
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Expense & Budget Tracker with Live Currency Conversion */}
      <div className="min-w-0 bg-white rounded-[2rem] border border-slate-200/75 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-[#161a32] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[20px] text-[#ae2f34]">payments</span>
              Trip Budget & Expenses
            </h3>
            <p className="text-[11px] text-[#574140]">Live currency conversion across all costs</p>
          </div>
          <select
            value={activeCurrency}
            onChange={(e) => {
              const next = e.target.value as CurrencyCode;
              setDisplayCurrency(next);
              if (editable && onUpdateBaseCurrency) onUpdateBaseCurrency(next);
            }}
            aria-label="Convert display currency"
            className="px-3 py-1.5 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-extrabold"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </div>

        {/* Budget bar */}
        <div className="rounded-2xl bg-[#fbf8ff] border border-slate-100 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#161a32] tabular-nums">
              Spent: {formatMoney(totalSpent, activeCurrency)}
            </span>
            <span
              className={`tabular-nums ${remaining < 0 ? 'text-[#ae2f34]' : 'text-emerald-700'}`}
            >
              {remaining < 0
                ? `Over ${formatMoney(Math.abs(remaining), activeCurrency)}`
                : `Left ${formatMoney(remaining, activeCurrency)}`}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#efeef9] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                pct >= 100 ? 'bg-[#ae2f34]' : pct >= 75 ? 'bg-[#fea52a]' : 'bg-emerald-600'
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-[#574140]">
            <span>Budget Goal ({pct}%)</span>
            {editable && onUpdateBudget ? (
              <input
                type="number"
                min={0}
                value={budget}
                onChange={(e) => onUpdateBudget(Math.max(0, Number(e.target.value) || 0))}
                aria-label="Chapter budget"
                className="w-28 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-right font-bold text-[#161a32] tabular-nums"
              />
            ) : (
              <span className="font-bold text-[#161a32] tabular-nums">
                {formatMoney(convertedBudget, activeCurrency)}
              </span>
            )}
          </div>
        </div>

        {/* Expense list */}
        <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
          {expenses.length === 0 ? (
            <p className="text-xs text-[#574140] bg-[#fbf8ff] rounded-2xl p-3 text-center">
              No expenses logged yet.
            </p>
          ) : (
            expenses.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#fbf8ff] border border-slate-100"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#161a32] truncate">{item.label}</p>
                  <p className="text-[10px] text-[#574140]">
                    {item.category} • Orig: {formatMoney(item.amount, item.currency)}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-[#161a32] tabular-nums whitespace-nowrap">
                  {formatMoney(convertCurrency(item.amount, item.currency, activeCurrency), activeCurrency)}
                </span>
                {editable && onUpdateExpenses && (
                  <button
                    type="button"
                    onClick={() => onUpdateExpenses(expenses.filter((e) => e.id !== item.id))}
                    aria-label="Remove expense"
                    className="text-slate-400 hover:text-[#ae2f34]"
                  >
                    <span className="material-symbols-outlined text-[16px]">close</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>

        {editable && onUpdateExpenses && (
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={expLabel}
                onChange={(e) => setExpLabel(e.target.value)}
                placeholder="Item (e.g. Bullet train)"
                className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs"
              />
              <select
                value={expCat}
                onChange={(e) => setExpCat(e.target.value as ChapterExpense['category'])}
                className="w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:items-center gap-2">
              <input
                type="number"
                min={0}
                step="0.01"
                value={expAmount}
                onChange={(e) => setExpAmount(e.target.value)}
                placeholder="Amount"
                className="w-full sm:flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold tabular-nums"
              />
              <select
                value={expCurrency}
                onChange={(e) => setExpCurrency(e.target.value as CurrencyCode)}
                className="px-2.5 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold shrink-0"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddExpense}
                className="col-span-2 sm:col-span-1 px-4 py-2 rounded-full bg-[#ae2f34] text-white text-xs font-bold whitespace-nowrap shrink-0 active:scale-95 transition-all"
              >
                + Add
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
