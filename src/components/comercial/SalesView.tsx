import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Download,
  Eye,
  FilePlus2,
  FileText,
  Pencil,
  Plus,
  Receipt,
  Search,
  Send,
  Trash2,
  Truck,
  Users,
  X,
} from 'lucide-react';
import {
  IVA_RATE,
  WAREHOUSE_OPTIONS,
  formatShortDate,
  generateDocumentCode,
} from '../../data/commercialCatalogData';
import { formatCLP } from '../../data/hrCatalogData';
import {
  CommercialLineItem,
  CommercialProduct,
  DispatchGuide,
  QuoteStatus,
  SalesInvoice,
  SalesQuote,
  SimulatedCompany,
  ThirdPartyRecord,
} from '../../types/workspace';
import {
  ActiveCompanyBanner,
  NoActiveCompanyState,
} from './ActiveCompanyBanner';

interface SalesViewProps {
  mode: 'cotizaciones' | 'facturas' | 'guias';
  activeCompany: SimulatedCompany | null;
  thirdParties: ThirdPartyRecord[];
  products: CommercialProduct[];
  quotes: SalesQuote[];
  invoices: SalesInvoice[];
  guides: DispatchGuide[];
  onSaveQuote: (quote: SalesQuote) => void;
  onDeleteQuote: (id: string) => void;
  onConvertQuoteToInvoice: (quoteId: string) => { ok: boolean; error?: string };
  onCreateDirectInvoice: (
    client: ThirdPartyRecord,
    date: string,
    items: CommercialLineItem[]
  ) => { ok: boolean; error?: string };
  onPayInvoice: (
    invoiceId: string,
    paymentDate: string,
    paymentMethod: string
  ) => void;
  onDeleteInvoice: (invoiceId: string) => void;
  onCreateDispatchGuide: (
    invoice: SalesInvoice,
    dispatchDate: string,
    warehouse: string,
    driverOrTransport: string
  ) => void;
  onUpdateDispatchGuide: (guide: DispatchGuide) => void;
  onDeleteDispatchGuide: (guideId: string) => void;
  onGoToCompanies: () => void;
  onGoToThirdParties: () => void;
  onGoToProducts: () => void;
}

export const SalesView: React.FC<SalesViewProps> = ({
  mode,
  activeCompany,
  thirdParties,
  products,
  quotes,
  invoices,
  guides,
  onSaveQuote,
  onDeleteQuote,
  onConvertQuoteToInvoice,
  onCreateDirectInvoice,
  onPayInvoice,
  onDeleteInvoice,
  onCreateDispatchGuide,
  onUpdateDispatchGuide,
  onDeleteDispatchGuide,
  onGoToCompanies,
  onGoToThirdParties,
  onGoToProducts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [actionBannerError, setActionBannerError] = useState<string | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal Cotización / Factura Directa
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docModalMode, setDocModalMode] = useState<'quote' | 'direct_invoice'>(
    'quote'
  );
  const [editingQuote, setEditingQuote] = useState<SalesQuote | null>(null);
  const [clientId, setClientId] = useState('');
  const [issueDate, setIssueDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [validUntil, setValidUntil] = useState(
    new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [quoteStatus, setQuoteStatus] = useState<QuoteStatus>('Enviada');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<CommercialLineItem[]>([]);
  const [selectedProdId, setSelectedProdId] = useState('');
  const [itemQty, setItemQty] = useState<number>(1);
  const [itemPrice, setItemPrice] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);

  // Modales secundarios: Cobro Factura, Generar/Editar Guía, Previsualizar
  const [payingInvoice, setPayingInvoice] = useState<SalesInvoice | null>(null);
  const [payDate, setPayDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [payMethod, setPayMethod] = useState('Transferencia Bancaria');

  const [guideModalInvoice, setGuideModalInvoice] =
    useState<SalesInvoice | null>(null);
  const [editingGuide, setEditingGuide] = useState<DispatchGuide | null>(null);
  const [guideDate, setGuideDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [guideWarehouse, setGuideWarehouse] = useState(WAREHOUSE_OPTIONS[0]);
  const [guideTransport, setGuideTransport] = useState('');

  const [previewInvoice, setPreviewInvoice] = useState<SalesInvoice | null>(
    null
  );
  const [previewGuide, setPreviewGuide] = useState<DispatchGuide | null>(null);

  const clients = useMemo(
    () => thirdParties.filter((t) => t.type === 'Cliente'),
    [thirdParties]
  );

  const filteredQuotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return quotes;
    return quotes.filter(
      (item) =>
        item.quoteNumber.toLowerCase().includes(q) ||
        item.clientName.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q)
    );
  }, [quotes, searchQuery]);

  const quoteMetrics = useMemo(() => {
    const total = quotes.length;
    const drafts = quotes.filter((q) => q.status === 'Borrador').length;
    const sent = quotes.filter((q) => q.status === 'Enviada').length;
    const uniqueClients = new Set(quotes.map((q) => q.clientId)).size;
    return { total, drafts, sent, uniqueClients };
  }, [quotes]);

  const invoiceMetrics = useMemo(() => {
    const total = invoices.length;
    const paid = invoices.filter((i) => i.status === 'Pagada').length;
    const pending = invoices.filter((i) => i.status === 'Pendiente').length;
    return { total, paid, pending };
  }, [invoices]);

  const guideMetrics = useMemo(() => {
    const total = guides.length;
    const withInvoice = guides.filter((g) => Boolean(g.invoiceNumber)).length;
    const pct = total === 0 ? 0 : Math.round((withInvoice / total) * 100);
    const uniqueClients = new Set(guides.map((g) => g.clientId)).size;
    return { total, pct, uniqueClients };
  }, [guides]);

  if (!activeCompany) {
    const labels = {
      cotizaciones: 'Cotizaciones',
      facturas: 'Facturas de Venta',
      guias: 'Guías de Despacho',
    };
    return (
      <NoActiveCompanyState
        moduleLabel={labels[mode]}
        onGoToCompanies={onGoToCompanies}
      />
    );
  }

  const openCreateDocModal = (targetMode: 'quote' | 'direct_invoice') => {
    setDocModalMode(targetMode);
    setEditingQuote(null);
    setClientId(clients[0]?.id ?? '');
    const today = new Date().toISOString().slice(0, 10);
    setIssueDate(today);
    setValidUntil(
      new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
    );
    setQuoteStatus('Enviada');
    setNotes('');
    setItems([]);
    const firstProd = products.find((p) => p.status === 'Activo') ?? products[0];
    setSelectedProdId(firstProd?.id ?? '');
    setItemQty(1);
    setItemPrice(firstProd?.salePrice ?? 0);
    setFormError(null);
    setDocModalOpen(true);
  };

  const openEditQuoteModal = (quote: SalesQuote) => {
    setDocModalMode('quote');
    setEditingQuote(quote);
    setClientId(quote.clientId);
    setIssueDate(quote.issueDate);
    setValidUntil(quote.validUntil);
    setQuoteStatus(quote.status);
    setNotes(quote.notes ?? '');
    setItems(quote.items);
    const firstProd = products.find((p) => p.status === 'Activo') ?? products[0];
    setSelectedProdId(firstProd?.id ?? '');
    setItemQty(1);
    setItemPrice(firstProd?.salePrice ?? 0);
    setFormError(null);
    setDocModalOpen(true);
  };

  const handleSelectProd = (prodId: string) => {
    setSelectedProdId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setItemPrice(prod.salePrice);
    }
  };

  const handleAddLine = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod || itemQty <= 0) return;

    const unitPrice = Math.max(0, Number(itemPrice) || 0);
    const qty = Math.max(1, Math.round(itemQty));
    const line: CommercialLineItem = {
      id: `sline-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: prod.id,
      sku: prod.sku,
      productName: prod.name,
      quantity: qty,
      unitPrice,
      unitCostSnapshot: prod.initialCost,
      subtotal: qty * unitPrice,
    };
    setItems((prev) => [...prev, line]);
  };

  const draftNet = items.reduce((s, l) => s + l.subtotal, 0);
  const draftIva = Math.round(draftNet * IVA_RATE);
  const draftTotal = draftNet + draftIva;

  const handleSubmitDoc = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const client = clients.find((c) => c.id === clientId);
    if (!client) {
      setFormError('Debes seleccionar un cliente registrado.');
      return;
    }
    if (items.length === 0) {
      setFormError('Agrega al menos un producto.');
      return;
    }

    if (docModalMode === 'direct_invoice') {
      const result = onCreateDirectInvoice(client, issueDate, items);
      if (!result.ok) {
        setFormError(result.error ?? 'No se pudo emitir la factura.');
        return;
      }
      setDocModalOpen(false);
      return;
    }

    const record: SalesQuote = {
      id: editingQuote?.id ?? `cot-${Date.now()}`,
      companyId: activeCompany.id,
      quoteNumber: editingQuote?.quoteNumber ?? generateDocumentCode('COT'),
      clientId: client.id,
      clientName: client.name,
      clientRut: client.rut,
      issueDate,
      validUntil,
      status: quoteStatus,
      items,
      netTotal: draftNet,
      ivaAmount: draftIva,
      total: draftTotal,
      notes: notes.trim(),
      linkedInvoiceId: editingQuote?.linkedInvoiceId,
      createdAt: editingQuote?.createdAt ?? new Date().toISOString(),
    };
    onSaveQuote(record);
    setDocModalOpen(false);
  };

  const handleInvoiceQuote = (quoteId: string) => {
    setActionBannerError(null);
    const result = onConvertQuoteToInvoice(quoteId);
    if (!result.ok && result.error) {
      setActionBannerError(result.error);
    }
  };

  const handleDownloadInvoiceTxt = (inv: SalesInvoice) => {
    const content = [
      `FACTURA ELECTRÓNICA SIMULADA ${inv.invoiceNumber}`,
      `Emisor: ${activeCompany.legalName} (${activeCompany.rut})`,
      `Cliente: ${inv.clientName} (${inv.clientRut})`,
      `Fecha: ${formatShortDate(inv.date)} · Estado: ${inv.status}`,
      '------------------------------------------------------',
      ...inv.items.map(
        (it) =>
          `${it.sku} | ${it.productName} | Cant: ${it.quantity} x ${formatCLP(it.unitPrice)} = ${formatCLP(it.subtotal)}`
      ),
      '------------------------------------------------------',
      `Neto: ${formatCLP(inv.netTotal)}`,
      `IVA (19%): ${formatCLP(inv.ivaAmount)}`,
      `Total: ${formatCLP(inv.total)}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadGuideTxt = (g: DispatchGuide) => {
    const content = [
      `GUÍA DE DESPACHO ${g.guideNumber}`,
      `Empresa: ${activeCompany.tradeName} (${activeCompany.rut})`,
      `Factura asociada: ${g.invoiceNumber}`,
      `Cliente: ${g.clientName}`,
      `Fecha Despacho: ${formatShortDate(g.dispatchDate)}`,
      `Bodega Origen: ${g.warehouse}`,
      `Transporte / Responsable: ${g.driverOrTransport || 'Despacho estándar'}`,
      `Ítems despachados: ${g.itemsCount}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${g.guideNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <ActiveCompanyBanner
        company={activeCompany}
        onChangeSimulation={onGoToCompanies}
      />

      {actionBannerError && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-xl px-4 py-3 flex items-center justify-between gap-4 text-xs sm:text-sm text-red-700 dark:text-red-300">
          <span>{actionBannerError}</span>
          <button
            type="button"
            onClick={() => setActionBannerError(null)}
            className="p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ==================== VISTA COTIZACIONES ==================== */}
      {mode === 'cotizaciones' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
                Cotizaciones
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Administración de cotizaciones de clientes y conversión a
                factura
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateDocModal('quote')}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Cotización</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Cotizaciones
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {quoteMetrics.total}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Borradores
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {quoteMetrics.drafts}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#65A30D] text-white flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Enviadas
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {quoteMetrics.sent}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Clientes Únicos
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {quoteMetrics.uniqueClients}
                </p>
              </div>
            </div>
          </div>

          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Listado de Cotizaciones
              </h2>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por número, cliente o estado..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {filteredQuotes.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {quotes.length === 0
                    ? 'Aún no hay cotizaciones registradas.'
                    : 'No se encontraron cotizaciones.'}
                </p>
                {quotes.length === 0 && (
                  <button
                    type="button"
                    onClick={() => openCreateDocModal('quote')}
                    className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Crear Primera Cotización</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">N° Cotización</th>
                      <th className="py-3 px-4">Cliente</th>
                      <th className="py-3 px-4">Fecha Emisión</th>
                      <th className="py-3 px-4">Fecha Validez</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {filteredQuotes.map((q) => (
                      <tr
                        key={q.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {q.quoteNumber}
                        </td>
                        <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                          {q.clientName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          {formatShortDate(q.issueDate)}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          {formatShortDate(q.validUntil)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {formatCLP(q.total)}
                        </td>
                        <td className="py-3.5 px-4 text-xs font-semibold">
                          {q.status === 'Facturada' ? (
                            <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
                              <Receipt className="w-3.5 h-3.5" />
                              <span>Facturada</span>
                            </span>
                          ) : q.status === 'Enviada' ? (
                            <span className="inline-flex items-center gap-1.5 text-[#65A30D]">
                              <Send className="w-3.5 h-3.5" />
                              <span>Enviada</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                              <FileText className="w-3.5 h-3.5" />
                              <span>Borrador</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            {q.status !== 'Facturada' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleInvoiceQuote(q.id)}
                                  className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                  title="Convertir en Factura de Venta y rebajar stock"
                                >
                                  Facturar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditQuoteModal(q)}
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                                  title="Editar cotización"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            {confirmDeleteId === q.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteQuote(q.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Sí
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-xs font-semibold cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(q.id)}
                                className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 cursor-pointer"
                                title="Eliminar cotización"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* ==================== VISTA FACTURAS DE VENTA ==================== */}
      {mode === 'facturas' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
                Facturas de Venta
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Gestión de facturas, cobros a clientes y emisión de guías de
                despacho
              </p>
            </div>
            <button
              type="button"
              onClick={() => openCreateDocModal('direct_invoice')}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              <span>Nueva Factura Directa</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Facturas
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {invoiceMetrics.total}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#65A30D] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Pagadas
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {invoiceMetrics.paid}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Pendientes
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {invoiceMetrics.pending}
                </p>
              </div>
            </div>
          </div>

          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Gestión de Facturas
              </h2>
            </div>

            {invoices.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Aún no hay facturas emitidas. Puedes emitir una factura
                  directa o facturar desde Cotizaciones.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">Número</th>
                      <th className="py-3 px-4">Cliente</th>
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {invoices.map((inv) => {
                      const hasGuide = guides.some(
                        (g) => g.invoiceId === inv.id
                      );
                      return (
                        <tr
                          key={inv.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >
                          <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                            {inv.invoiceNumber}
                          </td>
                          <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                            {inv.clientName}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                            {formatShortDate(inv.date)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                            {formatCLP(inv.total)}
                          </td>
                          <td className="py-3.5 px-4 text-xs font-semibold">
                            {inv.status === 'Pagada' ? (
                              <span className="inline-flex items-center gap-1.5 text-[#65A30D]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Pagada</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                                <Clock className="w-3.5 h-3.5" />
                                <span>Pendiente</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5">
                            <div className="flex items-center justify-end gap-1.5">
                              {!hasGuide && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setGuideModalInvoice(inv);
                                    setEditingGuide(null);
                                    setGuideDate(inv.date);
                                    setGuideWarehouse(WAREHOUSE_OPTIONS[0]);
                                    setGuideTransport('');
                                  }}
                                  className="p-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 hover:bg-orange-100 cursor-pointer"
                                  title="Generar Guía de Despacho"
                                >
                                  <Truck className="w-4 h-4" />
                                </button>
                              )}

                              {inv.status === 'Pendiente' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setPayingInvoice(inv);
                                    setPayDate(
                                      new Date().toISOString().slice(0, 10)
                                    );
                                  }}
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                                  title="Registrar Cobro / Marcar como Pagada"
                                >
                                  <CreditCard className="w-4 h-4" />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() => setPreviewInvoice(inv)}
                                className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 hover:bg-teal-100 cursor-pointer"
                                title="Ver detalle de factura"
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDownloadInvoiceTxt(inv)}
                                className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer"
                                title="Descargar factura TXT"
                              >
                                <Download className="w-4 h-4" />
                              </button>

                              {confirmDeleteId === inv.id ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteInvoice(inv.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                                  >
                                    Sí
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-xs font-semibold cursor-pointer"
                                  >
                                    No
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(inv.id)}
                                  className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 cursor-pointer"
                                  title="Eliminar factura"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* ==================== VISTA GUÍAS DE DESPACHO ==================== */}
      {mode === 'guias' && (
        <>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
              Guías de Despacho
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Registro de salidas de inventario por facturación
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#65A30D] text-white flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Guías
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {guideMetrics.total}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Con Factura
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {guideMetrics.pct}%
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Clientes Únicos
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {guideMetrics.uniqueClients}
                </p>
              </div>
            </div>
          </div>

          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Listado de Guías
              </h2>
            </div>

            {guides.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-600 dark:text-slate-400">
                No hay guías de despacho generadas aún. Emite una desde el
                ícono de despacho en el módulo Facturas.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">N° Guía</th>
                      <th className="py-3 px-4">N° Factura</th>
                      <th className="py-3 px-4">Cliente</th>
                      <th className="py-3 px-4">Fecha Despacho</th>
                      <th className="py-3 px-4">Bodega</th>
                      <th className="py-3 px-5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {guides.map((g) => (
                      <tr
                        key={g.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {g.guideNumber}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                          {g.invoiceNumber}
                        </td>
                        <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                          {g.clientName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          {formatShortDate(g.dispatchDate)}
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                          {g.warehouse}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewGuide(g)}
                              className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer"
                              title="Ver detalle guía"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGuide(g);
                                setGuideModalInvoice(null);
                                setGuideDate(g.dispatchDate);
                                setGuideWarehouse(g.warehouse);
                                setGuideTransport(g.driverOrTransport ?? '');
                              }}
                              className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                              title="Editar guía"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadGuideTxt(g)}
                              className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 cursor-pointer"
                              title="Descargar guía TXT"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            {confirmDeleteId === g.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeleteDispatchGuide(g.id);
                                    setConfirmDeleteId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
                                >
                                  Sí
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-xs font-semibold cursor-pointer"
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(g.id)}
                                className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 cursor-pointer"
                                title="Eliminar guía"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* Modal Nueva Cotización o Factura Directa */}
      {docModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-3xl my-8 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                {docModalMode === 'direct_invoice'
                  ? 'Nueva Factura de Venta Directa'
                  : editingQuote
                    ? `Editar Cotización ${editingQuote.quoteNumber}`
                    : 'Nueva Cotización'}
              </h3>
              <button
                type="button"
                onClick={() => setDocModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitDoc}
              className="p-6 space-y-5 max-h-[78vh] overflow-y-auto"
            >
              {(clients.length === 0 || products.length === 0) && (
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg p-4 text-xs text-amber-900 dark:text-amber-200 space-y-2">
                  <p className="font-semibold">
                    Necesitas tener al menos un cliente y un producto creado
                    para emitir documentos de venta.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {clients.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setDocModalOpen(false);
                          onGoToThirdParties();
                        }}
                        className="px-3 py-1.5 rounded bg-[#1D4ED8] text-white font-semibold cursor-pointer"
                      >
                        Ir a Clientes y Proveedores
                      </button>
                    )}
                    {products.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setDocModalOpen(false);
                          onGoToProducts();
                        }}
                        className="px-3 py-1.5 rounded bg-[#65A30D] text-white font-semibold cursor-pointer"
                      >
                        Ir a Catálogo de Productos
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Cliente *
                  </label>
                  <select
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    required
                  >
                    <option value="">Selecciona cliente...</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.rut})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Fecha Emisión *
                  </label>
                  <input
                    type="date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                {docModalMode === 'quote' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Válida Hasta
                    </label>
                    <input
                      type="date"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>
                )}
              </div>

              {docModalMode === 'quote' && (
                <div className="max-w-xs">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Estado Cotización
                  </label>
                  <select
                    value={quoteStatus}
                    onChange={(e) =>
                      setQuoteStatus(e.target.value as QuoteStatus)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="Borrador">Borrador</option>
                    <option value="Enviada">Enviada</option>
                  </select>
                </div>
              )}

              {/* Selector de productos */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-[#0D243C] dark:text-white">
                  Productos del Catálogo (con Stock disponible)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Producto
                    </label>
                    <select
                      value={selectedProdId}
                      onChange={(e) => handleSelectProd(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="">Selecciona producto...</option>
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.sku} · {p.name} (Stock: {p.stock})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Cantidad
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={itemQty}
                      onChange={(e) => setItemQty(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Precio Venta Neto ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={itemPrice}
                      onChange={(e) => setItemPrice(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddLine}
                      className="w-full h-9 px-3 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold cursor-pointer"
                    >
                      Agregar
                    </button>
                  </div>
                </div>

                {items.length > 0 && (
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                          <th className="py-2">Producto</th>
                          <th className="py-2 text-right">Cant.</th>
                          <th className="py-2 text-right">Precio Neto</th>
                          <th className="py-2 text-right">Subtotal</th>
                          <th className="py-2 text-right">Quitar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {items.map((it) => (
                          <tr key={it.id}>
                            <td className="py-2 font-medium">
                              {it.sku} · {it.productName}
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums">
                              {it.quantity}
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums">
                              {formatCLP(it.unitPrice)}
                            </td>
                            <td className="py-2 text-right font-mono tabular-nums font-semibold">
                              {formatCLP(it.subtotal)}
                            </td>
                            <td className="py-2 text-right">
                              <button
                                type="button"
                                onClick={() =>
                                  setItems((prev) =>
                                    prev.filter((l) => l.id !== it.id)
                                  )
                                }
                                className="text-red-600 hover:underline cursor-pointer"
                              >
                                Quitar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <div className="bg-slate-50 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 min-w-[240px] space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Neto:</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatCLP(draftNet)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">IVA (19%):</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatCLP(draftIva)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-slate-700 text-sm font-bold text-[#0D243C] dark:text-white">
                    <span>Total:</span>
                    <span className="font-mono tabular-nums">
                      {formatCLP(draftTotal)}
                    </span>
                  </div>
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDocModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-sm font-semibold cursor-pointer"
                >
                  {docModalMode === 'direct_invoice'
                    ? 'Emitir Factura'
                    : 'Guardar Cotización'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Cobro de Factura */}
      {payingInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                  Registrar Cobro {payingInvoice.invoiceNumber}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {payingInvoice.clientName} ·{' '}
                  <span className="font-mono font-bold">
                    {formatCLP(payingInvoice.total)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="p-1 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Fecha de Pago
                </label>
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Medio de Pago
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                >
                  <option value="Transferencia Bancaria">
                    Transferencia Bancaria
                  </option>
                  <option value="Caja / Efectivo">Caja / Efectivo</option>
                  <option value="Pago con Tarjeta">Pago con Tarjeta</option>
                  <option value="Cheque al Día">Cheque al Día</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayingInvoice(null)}
                className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onPayInvoice(payingInvoice.id, payDate, payMethod);
                  setPayingInvoice(null);
                }}
                className="h-9 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs font-semibold cursor-pointer"
              >
                Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Crear o Editar Guía de Despacho */}
      {(guideModalInvoice || editingGuide) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                  {editingGuide
                    ? `Editar Guía ${editingGuide.guideNumber}`
                    : `Emitir Guía de Despacho (${guideModalInvoice?.invoiceNumber})`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Cliente:{' '}
                  {editingGuide?.clientName ?? guideModalInvoice?.clientName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGuideModalInvoice(null);
                  setEditingGuide(null);
                }}
                className="p-1 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Fecha de Despacho
                </label>
                <input
                  type="date"
                  value={guideDate}
                  onChange={(e) => setGuideDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Bodega de Salida
                </label>
                <select
                  value={guideWarehouse}
                  onChange={(e) => setGuideWarehouse(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                >
                  {WAREHOUSE_OPTIONS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Transporte / Responsable
                </label>
                <input
                  type="text"
                  value={guideTransport}
                  onChange={(e) => setGuideTransport(e.target.value)}
                  placeholder="Ej: Despacho propio / Chilexpress"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setGuideModalInvoice(null);
                  setEditingGuide(null);
                }}
                className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (editingGuide) {
                    onUpdateDispatchGuide({
                      ...editingGuide,
                      dispatchDate: guideDate,
                      warehouse: guideWarehouse,
                      driverOrTransport: guideTransport.trim(),
                    });
                    setEditingGuide(null);
                  } else if (guideModalInvoice) {
                    onCreateDispatchGuide(
                      guideModalInvoice,
                      guideDate,
                      guideWarehouse,
                      guideTransport.trim()
                    );
                    setGuideModalInvoice(null);
                  }
                }}
                className="h-9 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs font-semibold cursor-pointer"
              >
                Guardar Guía
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Previsualizar Factura */}
      {previewInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-xl p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  {previewInvoice.invoiceNumber} ·{' '}
                  {formatShortDate(previewInvoice.date)}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                  Cliente: {previewInvoice.clientName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewInvoice(null)}
                className="p-1 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2">Producto</th>
                  <th className="py-2 text-right">Cant.</th>
                  <th className="py-2 text-right">Unit. Neto</th>
                  <th className="py-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {previewInvoice.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2">
                      {it.sku} · {it.productName}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      {it.quantity}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums">
                      {formatCLP(it.unitPrice)}
                    </td>
                    <td className="py-2 text-right font-mono tabular-nums font-semibold">
                      {formatCLP(it.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 text-right space-y-1 text-xs">
              <p>
                Neto:{' '}
                <span className="font-mono font-semibold">
                  {formatCLP(previewInvoice.netTotal)}
                </span>
              </p>
              <p>
                IVA (19%):{' '}
                <span className="font-mono font-semibold">
                  {formatCLP(previewInvoice.ivaAmount)}
                </span>
              </p>
              <p className="text-sm font-bold text-[#0D243C] dark:text-white">
                Total:{' '}
                <span className="font-mono">
                  {formatCLP(previewInvoice.total)}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal Previsualizar Guía */}
      {previewGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md p-6 space-y-3 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  {previewGuide.guideNumber}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                  Guía de Despacho
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewGuide(null)}
                className="p-1 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-sm border-t border-slate-200 dark:border-slate-800 pt-3">
              <p>
                <span className="text-slate-500">Factura:</span>{' '}
                <span className="font-mono font-semibold">
                  {previewGuide.invoiceNumber}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Cliente:</span>{' '}
                <span className="font-semibold">{previewGuide.clientName}</span>
              </p>
              <p>
                <span className="text-slate-500">Fecha despacho:</span>{' '}
                <span className="font-mono">
                  {formatShortDate(previewGuide.dispatchDate)}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Bodega:</span>{' '}
                <span>{previewGuide.warehouse}</span>
              </p>
              <p>
                <span className="text-slate-500">Transporte:</span>{' '}
                <span>
                  {previewGuide.driverOrTransport || 'Despacho estándar'}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
