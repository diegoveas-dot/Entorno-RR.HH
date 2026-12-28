import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  FileSpreadsheet,
  Filter,
  Plus,
  Receipt,
  Scale,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  ACCOUNTING_ACCOUNTS,
  computeCompanyAccounting,
  formatShortDate,
} from '../../data/commercialCatalogData';
import { formatCLP } from '../../data/hrCatalogData';
import {
  CommercialProduct,
  JournalEntry,
  PurchaseOrder,
  SalesInvoice,
  SimulatedCompany,
} from '../../types/workspace';
import {
  ActiveCompanyBanner,
  NoActiveCompanyState,
} from './ActiveCompanyBanner';

interface AccountingReportsViewProps {
  activeCompany: SimulatedCompany | null;
  products: CommercialProduct[];
  purchaseOrders: PurchaseOrder[];
  invoices: SalesInvoice[];
  manualEntries: JournalEntry[];
  onAddManualEntry: (entry: JournalEntry) => void;
  onGoToCompanies: () => void;
}

type AccountingTab =
  | 'Libro Diario'
  | 'RCV'
  | 'Simulación F29'
  | 'Estado de Resultados'
  | 'Balance General';

const TABS: { id: AccountingTab; icon: React.FC<{ className?: string }> }[] = [
  { id: 'Libro Diario', icon: BookOpen },
  { id: 'RCV', icon: FileSpreadsheet },
  { id: 'Simulación F29', icon: Receipt },
  { id: 'Estado de Resultados', icon: TrendingUp },
  { id: 'Balance General', icon: Scale },
];

export const AccountingReportsView: React.FC<AccountingReportsViewProps> = ({
  activeCompany,
  products,
  purchaseOrders,
  invoices,
  manualEntries,
  onAddManualEntry,
  onGoToCompanies,
}) => {
  const [activeTab, setActiveTab] = useState<AccountingTab>('Libro Diario');
  const [dateFromInput, setDateFromInput] = useState('');
  const [dateToInput, setDateToInput] = useState('');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');

  // Modal asiento manual
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [entryDate, setEntryDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [entryGlosa, setEntryGlosa] = useState('');
  const [debitCode, setDebitCode] = useState('5201');
  const [creditCode, setCreditCode] = useState('1101');
  const [entryAmount, setEntryAmount] = useState<number>(0);
  const [entryError, setEntryError] = useState<string | null>(null);

  const snapshot = useMemo(() => {
    if (!activeCompany) return null;
    return computeCompanyAccounting(
      activeCompany,
      products,
      purchaseOrders,
      invoices,
      manualEntries
    );
  }, [activeCompany, products, purchaseOrders, invoices, manualEntries]);

  const filteredJournal = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.journalEntries.filter((entry) => {
      if (appliedFrom && entry.date < appliedFrom) return false;
      if (appliedTo && entry.date > appliedTo) return false;
      return true;
    });
  }, [snapshot, appliedFrom, appliedTo]);

  if (!activeCompany || !snapshot) {
    return (
      <NoActiveCompanyState
        moduleLabel="Reportes Contables"
        onGoToCompanies={onGoToCompanies}
      />
    );
  }

  const receivedPurchases = purchaseOrders.filter(
    (po) => po.status === 'Recibida Completa'
  );

  const handleApplyFilter = () => {
    setAppliedFrom(dateFromInput);
    setAppliedTo(dateToInput);
  };

  const handleClearFilter = () => {
    setDateFromInput('');
    setDateToInput('');
    setAppliedFrom('');
    setAppliedTo('');
  };

  const handleCreateManualEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setEntryError(null);
    if (!entryGlosa.trim() || entryAmount <= 0 || debitCode === creditCode) {
      setEntryError(
        'Ingresa una glosa, un monto mayor a 0 y selecciona cuentas distintas para Debe y Haber.'
      );
      return;
    }

    const debitAcc = ACCOUNTING_ACCOUNTS.find((a) => a.code === debitCode);
    const creditAcc = ACCOUNTING_ACCOUNTS.find((a) => a.code === creditCode);
    if (!debitAcc || !creditAcc) return;

    const amt = Math.round(entryAmount);
    const entry: JournalEntry = {
      id: `man-${Date.now()}`,
      companyId: activeCompany.id,
      date: entryDate,
      glosa: entryGlosa.trim(),
      sourceType: 'Manual',
      lines: [
        {
          code: debitAcc.code,
          accountName: debitAcc.name,
          debit: amt,
          credit: 0,
        },
        {
          code: creditAcc.code,
          accountName: creditAcc.name,
          debit: 0,
          credit: amt,
        },
      ],
    };

    onAddManualEntry(entry);
    setEntryModalOpen(false);
    setEntryGlosa('');
    setEntryAmount(0);
  };

  return (
    <div className="space-y-6">
      <ActiveCompanyBanner
        company={activeCompany}
        onChangeSimulation={onGoToCompanies}
      />

      {/* Título + Botón Asiento Manual */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-[#0D243C] dark:text-[#F5B800]" />
          <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
            Reportes Contables
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setEntryModalOpen(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs sm:text-sm font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Asiento Manual</span>
        </button>
      </div>

      {/* Pestañas Contables (Imagen 13) */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-1 sm:gap-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'border-[#65A30D] text-[#0D243C] dark:text-white'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.id}</span>
            </button>
          );
        })}
      </div>

      {/* ==================== 1. LIBRO DIARIO ==================== */}
      {activeTab === 'Libro Diario' && (
        <div className="space-y-4">
          {/* Filtro de fechas */}
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Desde
              </label>
              <input
                type="date"
                value={dateFromInput}
                onChange={(e) => setDateFromInput(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Hasta
              </label>
              <input
                type="date"
                value={dateToInput}
                onChange={(e) => setDateToInput(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={handleApplyFilter}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Filter className="w-4 h-4" />
              <span>Aplicar</span>
            </button>

            {(appliedFrom || appliedTo) && (
              <button
                type="button"
                onClick={handleClearFilter}
                className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Limpiar
              </button>
            )}
          </div>

          {filteredJournal.length === 0 ? (
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-sm text-slate-600 dark:text-slate-400">
              No hay asientos contables en el rango seleccionado.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJournal.map((entry) => {
                const totalDebit = entry.lines.reduce(
                  (s, l) => s + l.debit,
                  0
                );
                const totalCredit = entry.lines.reduce(
                  (s, l) => s + l.credit,
                  0
                );
                return (
                  <section
                    key={entry.id}
                    className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                  >
                    <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#0B1524]">
                      <p className="text-sm font-semibold text-[#0D243C] dark:text-white">
                        Fecha:{' '}
                        <span className="font-mono font-normal">
                          {formatShortDate(entry.date)}
                        </span>
                      </p>
                      <p className="text-xs sm:text-sm italic text-slate-600 dark:text-slate-300">
                        <span className="font-semibold not-italic">Glosa:</span>{' '}
                        {entry.glosa}
                      </p>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                            <th className="py-2.5 px-5">Código</th>
                            <th className="py-2.5 px-4">Cuenta</th>
                            <th className="py-2.5 px-4 text-right">Debe</th>
                            <th className="py-2.5 px-5 text-right">Haber</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                          {entry.lines.map((line, i) => (
                            <tr key={i}>
                              <td className="py-2.5 px-5 font-mono text-xs text-slate-700 dark:text-slate-300">
                                {line.code}
                              </td>
                              <td className="py-2.5 px-4 text-slate-900 dark:text-slate-100">
                                {line.accountName}
                              </td>
                              <td className="py-2.5 px-4 text-right font-mono tabular-nums font-medium text-blue-600 dark:text-blue-400">
                                {line.debit > 0 ? formatCLP(line.debit) : ''}
                              </td>
                              <td className="py-2.5 px-5 text-right font-mono tabular-nums font-medium text-red-600 dark:text-red-400">
                                {line.credit > 0 ? formatCLP(line.credit) : ''}
                              </td>
                            </tr>
                          ))}
                          <tr className="bg-slate-50 dark:bg-[#0B1524] font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700">
                            <td colSpan={2} className="py-2.5 px-5 text-xs">
                              TOTALES
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                              {formatCLP(totalDebit)}
                            </td>
                            <td className="py-2.5 px-5 text-right font-mono tabular-nums">
                              {formatCLP(totalCredit)}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== 2. RCV ==================== */}
      {activeTab === 'RCV' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Registro de Compras */}
          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Registro de Compras (IVA Crédito Fiscal)
              </h2>
              <span className="text-xs font-mono font-semibold text-slate-500">
                {receivedPurchases.length} docs
              </span>
            </div>

            {receivedPurchases.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
                No hay órdenes de compra recibidas aún.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4">Documento</th>
                      <th className="py-2.5 px-3">Proveedor</th>
                      <th className="py-2.5 px-3 text-right">Neto</th>
                      <th className="py-2.5 px-3 text-right">IVA 19%</th>
                      <th className="py-2.5 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {receivedPurchases.map((po) => (
                      <tr key={po.id}>
                        <td className="py-2.5 px-4 font-mono text-xs font-semibold">
                          {po.orderNumber}
                        </td>
                        <td className="py-2.5 px-3 truncate max-w-[140px]">
                          {po.supplierName}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {formatCLP(po.netTotal)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-blue-600 dark:text-blue-400">
                          {formatCLP(po.ivaAmount)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatCLP(po.total)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 dark:bg-[#0B1524] font-bold">
                      <td colSpan={2} className="py-2.5 px-4 text-xs">
                        TOTAL COMPRAS
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {formatCLP(snapshot.netPurchases)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {formatCLP(snapshot.ivaCredit)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatCLP(snapshot.totalPurchases)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Registro de Ventas */}
          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Registro de Ventas (IVA Débito Fiscal)
              </h2>
              <span className="text-xs font-mono font-semibold text-slate-500">
                {invoices.length} docs
              </span>
            </div>

            {invoices.length === 0 ? (
              <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
                No hay facturas de venta emitidas aún.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-4">Factura</th>
                      <th className="py-2.5 px-3">Cliente</th>
                      <th className="py-2.5 px-3 text-right">Neto</th>
                      <th className="py-2.5 px-3 text-right">IVA 19%</th>
                      <th className="py-2.5 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2.5 px-4 font-mono text-xs font-semibold">
                          {inv.invoiceNumber}
                        </td>
                        <td className="py-2.5 px-3 truncate max-w-[140px]">
                          {inv.clientName}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                          {formatCLP(inv.netTotal)}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono tabular-nums text-red-600 dark:text-red-400">
                          {formatCLP(inv.ivaAmount)}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold">
                          {formatCLP(inv.total)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 dark:bg-[#0B1524] font-bold">
                      <td colSpan={2} className="py-2.5 px-4 text-xs">
                        TOTAL VENTAS
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {formatCLP(snapshot.netSales)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                        {formatCLP(snapshot.ivaDebit)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                        {formatCLP(snapshot.totalSales)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ==================== 3. SIMULACIÓN F29 ==================== */}
      {activeTab === 'Simulación F29' && (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-3xl space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
              Simulación Formulario 29 · Declaración Mensual de IVA
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Cálculo formativo SII basado en facturas de venta y órdenes de
              compra recibidas ({activeCompany.taxRegime})
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                Ventas Netas del Período
              </span>
              <span className="font-mono tabular-nums font-semibold">
                {formatCLP(snapshot.netSales)}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                (+) IVA Débito Fiscal (19% sobre ventas)
              </span>
              <span className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                {formatCLP(snapshot.ivaDebit)}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                (-) IVA Crédito Fiscal (19% sobre compras recibidas)
              </span>
              <span className="font-mono tabular-nums font-semibold text-blue-600 dark:text-blue-400">
                {formatCLP(snapshot.ivaCredit)}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-semibold text-slate-900 dark:text-white">
                {snapshot.vatRemainder > 0
                  ? 'Remanente de Crédito Fiscal a favor'
                  : 'IVA Determinado a Pagar'}
              </span>
              <span className="font-mono tabular-nums font-bold">
                {formatCLP(
                  snapshot.vatRemainder > 0
                    ? snapshot.vatRemainder
                    : snapshot.vatBalanceToPay
                )}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                (+) PPM Obligatorio Estimado (1% sobre Ventas Netas)
              </span>
              <span className="font-mono tabular-nums font-semibold">
                {formatCLP(snapshot.ppmEstimated)}
              </span>
            </div>
            <div className="pt-4 flex justify-between items-center text-base font-bold text-[#0D243C] dark:text-white">
              <span>Total Determinado a Pagar en F29</span>
              <span className="font-mono tabular-nums text-xl text-[#65A30D]">
                {formatCLP(snapshot.f29TotalToPay)}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ==================== 4. ESTADO DE RESULTADOS ==================== */}
      {activeTab === 'Estado de Resultados' && (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-3xl space-y-5">
          <div className="border-b border-slate-200 dark:border-slate-800 pb-3">
            <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
              Estado de Resultados · {activeCompany.tradeName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Resumen de ingresos, costos de venta y resultado operacional neto
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                (+) Ingresos por Ventas (Neto)
              </span>
              <span className="font-mono tabular-nums font-semibold text-emerald-700 dark:text-emerald-400">
                {formatCLP(snapshot.netSales)}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                (-) Costo de Ventas (Mercaderías vendidas)
              </span>
              <span className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                {formatCLP(snapshot.costOfSales)}
              </span>
            </div>
            <div className="py-3 flex justify-between font-bold text-slate-900 dark:text-white bg-slate-50/70 dark:bg-[#0B1524] px-3 rounded-lg">
              <span>(=) Margen Bruto</span>
              <span className="font-mono tabular-nums">
                {formatCLP(snapshot.grossMargin)}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-700 dark:text-slate-300">
                (-) Gastos de Administración y Ventas (Asientos manuales)
              </span>
              <span className="font-mono tabular-nums font-semibold text-red-600 dark:text-red-400">
                {formatCLP(snapshot.operatingExpenses)}
              </span>
            </div>
            <div className="pt-4 flex justify-between items-center text-base font-bold text-[#0D243C] dark:text-white">
              <span>(=) Resultado del Ejercicio (Utilidad / Pérdida)</span>
              <span
                className={`font-mono tabular-nums text-xl ${
                  snapshot.netIncome >= 0
                    ? 'text-[#65A30D]'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {formatCLP(snapshot.netIncome)}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* ==================== 5. BALANCE GENERAL ==================== */}
      {activeTab === 'Balance General' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activos */}
          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
              Activos
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  1101 · Caja y Bancos
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.cashBalance)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  1102 · Clientes por Cobrar
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.accountsReceivable)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  1103 · Existencias / Mercaderías (Inventario)
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.inventoryValue)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  1104 · IVA Crédito Fiscal
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.ivaCreditAsset)}
                </span>
              </div>
              <div className="pt-4 flex justify-between text-base font-bold text-[#0D243C] dark:text-white">
                <span>TOTAL ACTIVOS</span>
                <span className="font-mono tabular-nums text-lg text-[#1D4ED8] dark:text-[#60A5FA]">
                  {formatCLP(snapshot.totalAssets)}
                </span>
              </div>
            </div>
          </section>

          {/* Pasivos y Patrimonio */}
          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white border-b border-slate-200 dark:border-slate-800 pb-3">
              Pasivos y Patrimonio
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  2101 · Proveedores por Pagar
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.accountsPayable)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  2102 · IVA Débito Fiscal
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.ivaDebitLiability)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  3101 · Capital Social y Aportes
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.socialCapital)}
                </span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-slate-700 dark:text-slate-300">
                  Resultado del Ejercicio
                </span>
                <span className="font-mono tabular-nums font-semibold">
                  {formatCLP(snapshot.netIncome)}
                </span>
              </div>
              <div className="pt-4 flex justify-between text-base font-bold text-[#0D243C] dark:text-white">
                <span>TOTAL PASIVO + PATRIMONIO</span>
                <span className="font-mono tabular-nums text-lg text-[#65A30D]">
                  {formatCLP(snapshot.totalLiabilities + snapshot.totalEquity)}
                </span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Modal Registrar Asiento Manual */}
      {entryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-lg p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                  Registrar Asiento Contable Manual
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Registra gastos operacionales, aportes adicionales o ajustes
                  en partida doble.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEntryModalOpen(false)}
                className="p-1 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateManualEntry} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Fecha
                  </label>
                  <input
                    type="date"
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Monto ($ CLP)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={entryAmount}
                    onChange={(e) => setEntryAmount(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Glosa del Asiento
                </label>
                <input
                  type="text"
                  value={entryGlosa}
                  onChange={(e) => setEntryGlosa(e.target.value)}
                  placeholder="Ej: Pago arriendo oficina comercial del mes"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cuenta al Debe
                  </label>
                  <select
                    value={debitCode}
                    onChange={(e) => setDebitCode(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                  >
                    {ACCOUNTING_ACCOUNTS.map((acc) => (
                      <option key={acc.code} value={acc.code}>
                        {acc.code} · {acc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cuenta al Haber
                  </label>
                  <select
                    value={creditCode}
                    onChange={(e) => setCreditCode(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                  >
                    {ACCOUNTING_ACCOUNTS.map((acc) => (
                      <option key={acc.code} value={acc.code}>
                        {acc.code} · {acc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {entryError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                  {entryError}
                </p>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEntryModalOpen(false)}
                  className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs font-semibold cursor-pointer"
                >
                  Guardar Asiento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
