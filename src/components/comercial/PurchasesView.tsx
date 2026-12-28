import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  IVA_RATE,
  formatShortDate,
  generateDocumentCode,
} from '../../data/commercialCatalogData';
import { formatCLP } from '../../data/hrCatalogData';
import {
  CommercialLineItem,
  CommercialProduct,
  PurchaseOrder,
  PurchaseOrderStatus,
  SimulatedCompany,
  ThirdPartyRecord,
} from '../../types/workspace';
import {
  ActiveCompanyBanner,
  NoActiveCompanyState,
} from './ActiveCompanyBanner';

interface PurchasesViewProps {
  mode: 'oc' | 'pagar';
  activeCompany: SimulatedCompany | null;
  thirdParties: ThirdPartyRecord[];
  products: CommercialProduct[];
  purchaseOrders: PurchaseOrder[];
  onSavePurchaseOrder: (po: PurchaseOrder) => void;
  onReceivePurchaseOrder: (poId: string) => void;
  onPayPurchaseOrder: (
    poId: string,
    paymentDate: string,
    paymentMethod: string
  ) => void;
  onDeletePurchaseOrder: (poId: string) => void;
  onGoToCompanies: () => void;
  onGoToThirdParties: () => void;
  onGoToProducts: () => void;
}

export const PurchasesView: React.FC<PurchasesViewProps> = ({
  mode,
  activeCompany,
  thirdParties,
  products,
  purchaseOrders,
  onSavePurchaseOrder,
  onReceivePurchaseOrder,
  onPayPurchaseOrder,
  onDeletePurchaseOrder,
  onGoToCompanies,
  onGoToThirdParties,
  onGoToProducts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PurchaseOrder | null>(null);
  const [stockReportOpen, setStockReportOpen] = useState(false);
  const [previewPO, setPreviewPO] = useState<PurchaseOrder | null>(null);
  const [payingPO, setPayingPO] = useState<PurchaseOrder | null>(null);
  const [payDate, setPayDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [payMethod, setPayMethod] = useState('Transferencia Bancaria');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Campos del formulario Nueva / Editar OC
  const [supplierId, setSupplierId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<PurchaseOrderStatus>('Emitida');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<CommercialLineItem[]>([]);
  const [selectedProdId, setSelectedProdId] = useState('');
  const [itemQty, setItemQty] = useState<number>(1);
  const [itemCost, setItemCost] = useState<number>(0);
  const [formError, setFormError] = useState<string | null>(null);

  const suppliers = useMemo(
    () => thirdParties.filter((t) => t.type === 'Proveedor'),
    [thirdParties]
  );

  const filteredPOs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return purchaseOrders.filter((po) => {
      if (!q) return true;
      return (
        po.orderNumber.toLowerCase().includes(q) ||
        po.supplierName.toLowerCase().includes(q) ||
        po.status.toLowerCase().includes(q)
      );
    });
  }, [purchaseOrders, searchQuery]);

  const ocMetrics = useMemo(() => {
    const total = purchaseOrders.length;
    const drafts = purchaseOrders.filter((p) => p.status === 'Borrador').length;
    const issued = purchaseOrders.filter((p) => p.status === 'Emitida').length;
    const uniqueSuppliers = new Set(purchaseOrders.map((p) => p.supplierId))
      .size;
    return { total, drafts, issued, uniqueSuppliers };
  }, [purchaseOrders]);

  const paymentMetrics = useMemo(() => {
    const payable = purchaseOrders.filter(
      (p) => p.status !== 'Borrador' && p.paymentStatus === 'Pendiente'
    );
    const paid = purchaseOrders.filter((p) => p.paymentStatus === 'Pagada');
    const totalPending = payable.reduce((sum, p) => sum + p.total, 0);
    return {
      pendingCount: payable.length,
      totalPending,
      paidCount: paid.length,
    };
  }, [purchaseOrders]);

  if (!activeCompany) {
    return (
      <NoActiveCompanyState
        moduleLabel={mode === 'oc' ? 'Órdenes de Compra' : 'Pagar OC'}
        onGoToCompanies={onGoToCompanies}
      />
    );
  }

  const openCreateModal = () => {
    setEditing(null);
    setSupplierId(suppliers[0]?.id ?? '');
    setDate(new Date().toISOString().slice(0, 10));
    setStatus('Emitida');
    setNotes('');
    setItems([]);
    const firstProd = products[0];
    setSelectedProdId(firstProd?.id ?? '');
    setItemQty(1);
    setItemCost(firstProd?.initialCost ?? 0);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (po: PurchaseOrder) => {
    setEditing(po);
    setSupplierId(po.supplierId);
    setDate(po.date);
    setStatus(po.status);
    setNotes(po.notes ?? '');
    setItems(po.items);
    const firstProd = products[0];
    setSelectedProdId(firstProd?.id ?? '');
    setItemQty(1);
    setItemCost(firstProd?.initialCost ?? 0);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSelectProductInForm = (prodId: string) => {
    setSelectedProdId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setItemCost(prod.initialCost);
    }
  };

  const handleAddLineItem = () => {
    const prod = products.find((p) => p.id === selectedProdId);
    if (!prod || itemQty <= 0) return;

    const unitPrice = Math.max(0, Number(itemCost) || 0);
    const qty = Math.max(1, Math.round(itemQty));
    const line: CommercialLineItem = {
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: prod.id,
      sku: prod.sku,
      productName: prod.name,
      quantity: qty,
      unitPrice,
      subtotal: qty * unitPrice,
    };
    setItems((prev) => [...prev, line]);
  };

  const handleRemoveLineItem = (lineId: string) => {
    setItems((prev) => prev.filter((l) => l.id !== lineId));
  };

  const draftNet = items.reduce((s, l) => s + l.subtotal, 0);
  const draftIva = Math.round(draftNet * IVA_RATE);
  const draftTotal = draftNet + draftIva;

  const handleSubmitPO = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const supplier = suppliers.find((s) => s.id === supplierId);
    if (!supplier) {
      setFormError('Debes seleccionar un proveedor registrado.');
      return;
    }
    if (items.length === 0) {
      setFormError('Agrega al menos un producto a la orden de compra.');
      return;
    }

    const record: PurchaseOrder = {
      id: editing?.id ?? `po-${Date.now()}`,
      companyId: activeCompany.id,
      orderNumber: editing?.orderNumber ?? generateDocumentCode('OC'),
      supplierId: supplier.id,
      supplierName: supplier.name,
      supplierRut: supplier.rut,
      date,
      status,
      paymentStatus: editing?.paymentStatus ?? 'Pendiente',
      paymentDate: editing?.paymentDate,
      paymentMethod: editing?.paymentMethod,
      items,
      netTotal: draftNet,
      ivaAmount: draftIva,
      total: draftTotal,
      notes: notes.trim(),
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };

    onSavePurchaseOrder(record);
    setModalOpen(false);
  };

  const handleDownloadPO = (po: PurchaseOrder) => {
    const lines = [
      `ORDEN DE COMPRA ${po.orderNumber}`,
      `Empresa Compradora: ${activeCompany.tradeName} (${activeCompany.rut})`,
      `Proveedor: ${po.supplierName} (${po.supplierRut})`,
      `Fecha: ${formatShortDate(po.date)}`,
      `Estado: ${po.status} · Pago: ${po.paymentStatus}`,
      '------------------------------------------------------',
      ...po.items.map(
        (it) =>
          `${it.sku} | ${it.productName} | Cant: ${it.quantity} x ${formatCLP(it.unitPrice)} = ${formatCLP(it.subtotal)}`
      ),
      '------------------------------------------------------',
      `Neto: ${formatCLP(po.netTotal)}`,
      `IVA (19%): ${formatCLP(po.ivaAmount)}`,
      `Total: ${formatCLP(po.total)}`,
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${po.orderNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const renderStatusLabel = (poStatus: PurchaseOrderStatus) => {
    if (poStatus === 'Recibida Completa') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
          <PackageCheck className="w-3.5 h-3.5" />
          <span>Recibida Completa</span>
        </span>
      );
    }
    if (poStatus === 'Emitida') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#65A30D]">
          <Send className="w-3.5 h-3.5" />
          <span>Emitida</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
        <FileText className="w-3.5 h-3.5" />
        <span>Borrador</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <ActiveCompanyBanner
        company={activeCompany}
        onChangeSimulation={onGoToCompanies}
      />

      {mode === 'oc' ? (
        <>
          {/* Cabecera Órdenes de Compra */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
                Órdenes de Compra
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Gestión de órdenes de compra con proveedores e ingreso de stock
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStockReportOpen(true)}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span>Ver Informe de Stock</span>
              </button>
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva Orden</span>
              </button>
            </div>
          </div>

          {/* 4 KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <ClipboardList className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Órdenes
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {ocMetrics.total}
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
                  {ocMetrics.drafts}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#65A30D] text-white flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Emitidas
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {ocMetrics.issued}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Proveedores Únicos
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {ocMetrics.uniqueSuppliers}
                </p>
              </div>
            </div>
          </div>

          {/* Tabla Gestión de Órdenes */}
          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Gestión de Órdenes
              </h2>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por número, proveedor o estado..."
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            {filteredPOs.length === 0 ? (
              <div className="p-10 text-center">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {purchaseOrders.length === 0
                    ? 'Aún no hay órdenes de compra registradas para esta empresa.'
                    : 'No hay órdenes que coincidan con la búsqueda.'}
                </p>
                {purchaseOrders.length === 0 && (
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Crear Primera Orden de Compra</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">Número</th>
                      <th className="py-3 px-4">Proveedor</th>
                      <th className="py-3 px-4">Fecha</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-4 text-right">Ítems</th>
                      <th className="py-3 px-4 text-right">Total</th>
                      <th className="py-3 px-5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {filteredPOs.map((po) => (
                      <tr
                        key={po.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                          {po.orderNumber}
                        </td>
                        <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                          {po.supplierName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                          {formatShortDate(po.date)}
                        </td>
                        <td className="py-3.5 px-4">
                          {renderStatusLabel(po.status)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {po.items.length}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {formatCLP(po.total)}
                        </td>
                        <td className="py-3.5 px-5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPreviewPO(po)}
                              className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer"
                              title="Ver detalle"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {po.status !== 'Recibida Completa' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditModal(po)}
                                  className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                                  title="Editar orden"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onReceivePurchaseOrder(po.id)}
                                  className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 text-xs font-semibold cursor-pointer whitespace-nowrap"
                                  title="Recibir mercadería y sumar al stock"
                                >
                                  Recibir Stock
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              onClick={() => handleDownloadPO(po)}
                              className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 cursor-pointer"
                              title="Descargar orden TXT"
                            >
                              <Download className="w-4 h-4" />
                            </button>

                            {confirmDeleteId === po.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    onDeletePurchaseOrder(po.id);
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
                                onClick={() => setConfirmDeleteId(po.id)}
                                className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 cursor-pointer"
                                title="Eliminar orden"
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
      ) : (
        /* Modo Pagar OC */
        <>
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
              Pagar Órdenes de Compra
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
              Registra los pagos a proveedores y actualiza automáticamente Caja
              y Bancos en el Libro Diario
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Wallet className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Órdenes por Pagar
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {paymentMetrics.pendingCount}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                <span className="font-mono font-bold text-base">$</span>
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Saldo Pendiente
                </p>
                <p className="font-display text-xl sm:text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {formatCLP(paymentMetrics.totalPending)}
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
              <span className="w-11 h-11 rounded-xl bg-[#65A30D] text-white flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Órdenes Pagadas
                </p>
                <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white">
                  {paymentMetrics.paidCount}
                </p>
              </div>
            </div>
          </div>

          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Control de Pagos a Proveedores
              </h2>
            </div>

            {purchaseOrders.filter((p) => p.status !== 'Borrador').length ===
            0 ? (
              <div className="p-10 text-center text-sm text-slate-600 dark:text-slate-400">
                No hay órdenes emitidas o recibidas para gestionar pagos.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">Número OC</th>
                      <th className="py-3 px-4">Proveedor</th>
                      <th className="py-3 px-4">Fecha OC</th>
                      <th className="py-3 px-4">Estado Recepción</th>
                      <th className="py-3 px-4 text-right">Total OC</th>
                      <th className="py-3 px-4">Estado Pago</th>
                      <th className="py-3 px-5 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {purchaseOrders
                      .filter((p) => p.status !== 'Borrador')
                      .map((po) => (
                        <tr
                          key={po.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        >
                          <td className="py-3.5 px-5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                            {po.orderNumber}
                          </td>
                          <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                            {po.supplierName}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                            {formatShortDate(po.date)}
                          </td>
                          <td className="py-3.5 px-4">
                            {renderStatusLabel(po.status)}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                            {formatCLP(po.total)}
                          </td>
                          <td className="py-3.5 px-4 text-xs">
                            {po.paymentStatus === 'Pagada' ? (
                              <span className="inline-flex items-center gap-1.5 font-semibold text-[#65A30D]">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  Pagada · {formatShortDate(po.paymentDate)}
                                </span>
                              </span>
                            ) : (
                              <span className="font-semibold text-amber-700 dark:text-amber-400">
                                Pendiente de Pago
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            {po.paymentStatus === 'Pendiente' ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setPayingPO(po);
                                  setPayDate(
                                    new Date().toISOString().slice(0, 10)
                                  );
                                }}
                                className="h-8 px-3 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs font-semibold cursor-pointer"
                              >
                                Registrar Pago
                              </button>
                            ) : (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                {po.paymentMethod}
                              </span>
                            )}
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

      {/* Modal Nueva / Editar Orden de Compra */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-3xl my-8 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                {editing
                  ? `Editar Orden ${editing.orderNumber}`
                  : 'Nueva Orden de Compra'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmitPO}
              className="p-6 space-y-5 max-h-[78vh] overflow-y-auto"
            >
              {suppliers.length === 0 || products.length === 0 ? (
                <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg p-4 text-xs text-amber-900 dark:text-amber-200 space-y-2">
                  <p className="font-semibold">
                    Para emitir una orden de compra necesitas al menos un
                    proveedor y un producto en catálogo.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {suppliers.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalOpen(false);
                          onGoToThirdParties();
                        }}
                        className="px-3 py-1.5 rounded bg-[#0D243C] text-white font-semibold cursor-pointer"
                      >
                        Ir a Clientes y Proveedores
                      </button>
                    )}
                    {products.length === 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setModalOpen(false);
                          onGoToProducts();
                        }}
                        className="px-3 py-1.5 rounded bg-[#65A30D] text-white font-semibold cursor-pointer"
                      >
                        Ir a Catálogo de Productos
                      </button>
                    )}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Proveedor *
                  </label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    required
                  >
                    <option value="">Selecciona proveedor...</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.rut})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Fecha *
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Estado Inicial
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as PurchaseOrderStatus)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="Borrador">Borrador</option>
                    <option value="Emitida">Emitida</option>
                    <option value="Recibida Completa">
                      Recibida Completa (Suma Stock)
                    </option>
                  </select>
                </div>
              </div>

              {/* Agregar línea de producto */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-800 space-y-3">
                <p className="text-xs font-bold text-[#0D243C] dark:text-white">
                  Agregar Productos a la Orden
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                  <div className="sm:col-span-5">
                    <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Producto del Catálogo
                    </label>
                    <select
                      value={selectedProdId}
                      onChange={(e) =>
                        handleSelectProductInForm(e.target.value)
                      }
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
                      Costo Unit. Neto ($)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={itemCost}
                      onChange={(e) => setItemCost(Number(e.target.value))}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddLineItem}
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
                          <th className="py-2 text-right">Costo Neto</th>
                          <th className="py-2 text-right">Subtotal</th>
                          <th className="py-2 text-right">Quitar</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {items.map((it) => (
                          <tr key={it.id}>
                            <td className="py-2 font-medium text-slate-800 dark:text-slate-200">
                              <span className="font-mono text-slate-500">
                                {it.sku}
                              </span>{' '}
                              · {it.productName}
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
                                onClick={() => handleRemoveLineItem(it.id)}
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

              {/* Totales */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Observaciones
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Condiciones de entrega u observaciones..."
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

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
                    <span>Total OC:</span>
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
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-sm font-semibold cursor-pointer"
                >
                  Guardar Orden
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Informe de Stock */}
      {stockReportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-2xl overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                Informe de Stock · {activeCompany.tradeName}
              </h3>
              <button
                type="button"
                onClick={() => setStockReportOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              {products.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
                  No hay productos registrados en el catálogo.
                </p>
              ) : (
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                      <th className="py-2">SKU</th>
                      <th className="py-2">Producto</th>
                      <th className="py-2 text-right">Stock</th>
                      <th className="py-2 text-right">Valorizado Costo</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td className="py-2.5 font-mono text-xs">{p.sku}</td>
                        <td className="py-2.5 font-medium">{p.name}</td>
                        <td
                          className={`py-2.5 text-right font-mono font-bold tabular-nums ${
                            p.stock <= 5
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-emerald-700 dark:text-emerald-400'
                          }`}
                        >
                          {p.stock} un.
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums">
                          {formatCLP(p.stock * p.initialCost)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Ver Detalle OC */}
      {previewPO && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-xl p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {previewPO.orderNumber} · {formatShortDate(previewPO.date)}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-0.5">
                  Proveedor: {previewPO.supplierName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPO(null)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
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
                {previewPO.items.map((it) => (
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
                  {formatCLP(previewPO.netTotal)}
                </span>
              </p>
              <p>
                IVA (19%):{' '}
                <span className="font-mono font-semibold">
                  {formatCLP(previewPO.ivaAmount)}
                </span>
              </p>
              <p className="text-sm font-bold text-[#0D243C] dark:text-white">
                Total:{' '}
                <span className="font-mono">{formatCLP(previewPO.total)}</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Modal Registrar Pago de OC */}
      {payingPO && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                  Registrar Pago de {payingPO.orderNumber}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {payingPO.supplierName} · Total:{' '}
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {formatCLP(payingPO.total)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingPO(null)}
                className="p-1 text-slate-500 hover:text-slate-800 cursor-pointer"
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
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Medio de Pago
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="Transferencia Bancaria">
                    Transferencia Bancaria
                  </option>
                  <option value="Caja / Efectivo">Caja / Efectivo</option>
                  <option value="Cheque al Día">Cheque al Día</option>
                  <option value="Tarjeta Corporativa">
                    Tarjeta Corporativa
                  </option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayingPO(null)}
                className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onPayPurchaseOrder(payingPO.id, payDate, payMethod);
                  setPayingPO(null);
                }}
                className="h-9 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs font-semibold cursor-pointer"
              >
                Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
