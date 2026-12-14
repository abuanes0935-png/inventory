import React, { useMemo } from 'react';
import { useShopStore } from '../context/ShopStoreContext';
import { translations } from '../i18n/translations';
import { formatETB } from '../utils/formatters';
import { PageHeader } from '../components/ui/PageHeader';
import { MetricCard } from '../components/ui/MetricCard';

export const FinancePage: React.FC = () => {
  const { language, sales, expenses, purchases, activeBranchId } = useShopStore();
  const t = translations[language];

  const summary = useMemo(() => {
    const branchSales = sales.filter((s) => activeBranchId === 'all' || s.branchId === activeBranchId);
    const branchExpenses = expenses.filter(
      (e) => activeBranchId === 'all' || e.branchId === activeBranchId
    );
    const branchPurchases = purchases.filter(
      (p) => activeBranchId === 'all' || p.branchId === activeBranchId
    );

    const grossRevenue = branchSales.reduce((sum, s) => sum + s.total, 0);
    const cashCollected = branchSales.reduce((sum, s) => sum + s.paidAmount, 0);
    const cogs = branchSales.reduce(
      (sum, s) => sum + s.items.reduce((acc, item) => acc + item.costPrice * item.quantity, 0),
      0
    );
    const grossProfit = grossRevenue - cogs;
    const totalExpenses = branchExpenses.reduce((sum, e) => sum + e.amount, 0);
    const netOperating = grossProfit - totalExpenses;
    const purchaseTotal = branchPurchases.reduce((sum, p) => sum + p.totalCost, 0);

    const byMethod = {
      cash: 0,
      telebirr: 0,
      cbe_transfer: 0,
      credit: 0,
    };
    for (const s of branchSales) {
      byMethod[s.paymentMethod] += s.total;
    }

    return {
      grossRevenue,
      cashCollected,
      cogs,
      grossProfit,
      totalExpenses,
      netOperating,
      purchaseTotal,
      byMethod,
    };
  }, [sales, expenses, purchases, activeBranchId]);

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`${t.dashboard.calculatedFromDemo} · ETB`}
        title={t.pages.finance}
        subtitle="Revenue, cost of goods sold, operating expenses, and payment channel breakdown."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Gross Sales Revenue" value={formatETB(summary.grossRevenue, language)} />
        <MetricCard label="Gross Profit (Revenue - COGS)" value={formatETB(summary.grossProfit, language)} tone="positive" />
        <MetricCard label="Operating Expenses" value={formatETB(summary.totalExpenses, language)} tone="warning" />
        <MetricCard
          label="Net Operating Balance"
          value={formatETB(summary.netOperating, language)}
          tone={summary.netOperating >= 0 ? 'positive' : 'danger'}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Sales by Payment Channel
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Computed from demo sales invoices</p>
          <div className="mt-4 divide-y divide-slate-100 text-sm">
            {[
              { label: 'Cash (ETB)', value: summary.byMethod.cash },
              { label: 'Telebirr Mobile Money', value: summary.byMethod.telebirr },
              { label: 'CBE Bank Transfer', value: summary.byMethod.cbe_transfer },
              { label: 'Credit / Installment Sales', value: summary.byMethod.credit },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-3">
                <span className="text-slate-700">{row.label}</span>
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {formatETB(row.value, language)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Ledger Summary
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Direct totals across Phase 1 demo records</p>
          <div className="mt-4 divide-y divide-slate-100 text-sm">
            {[
              { label: 'Cash Collected at POS', value: summary.cashCollected },
              { label: 'Cost of Goods Sold (COGS)', value: summary.cogs },
              { label: 'Recorded Purchase Orders', value: summary.purchaseTotal },
              { label: 'Operating Expenses', value: summary.totalExpenses },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between py-3">
                <span className="text-slate-700">{row.label}</span>
                <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                  {formatETB(row.value, language)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
