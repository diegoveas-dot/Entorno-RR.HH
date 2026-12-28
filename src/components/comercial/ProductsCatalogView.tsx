import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  Package,
  Pencil,
  Plus,
  Search,
  Tag,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { formatCLP } from '../../data/hrCatalogData';
import {
  CommercialProduct,
  ProductStatus,
  SimulatedCompany,
} from '../../types/workspace';
import {
  ActiveCompanyBanner,
  NoActiveCompanyState,
} from './ActiveCompanyBanner';

interface ProductsCatalogViewProps {
  activeCompany: SimulatedCompany | null;
  products: CommercialProduct[];
  onSaveProduct: (product: CommercialProduct) => void;
  onDeleteProduct: (id: string) => void;
  onGoToCompanies: () => void;
}

export const ProductsCatalogView: React.FC<ProductsCatalogViewProps> = ({
  activeCompany,
  products,
  onSaveProduct,
  onDeleteProduct,
  onGoToCompanies,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [statusFilter, setStatusFilter] = useState<'Todos' | ProductStatus>(
    'Todos'
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CommercialProduct | null>(null);
  const [previewProduct, setPreviewProduct] =
    useState<CommercialProduct | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Campos del formulario (imagen Agregar Nuevo Producto)
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [initialCost, setInitialCost] = useState<number>(0);
  const [salePrice, setSalePrice] = useState<number>(0);
  const [stock, setStock] = useState<number>(0);
  const [status, setStatus] = useState<ProductStatus>('Activo');
  const [formError, setFormError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'Todas' && p.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== 'Todos' && p.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, categoryFilter, statusFilter]);

  const metrics = useMemo(() => {
    const total = products.length;
    const activeCount = products.filter((p) => p.status === 'Activo').length;
    const inventoryValue = products.reduce(
      (sum, p) => sum + p.stock * p.initialCost,
      0
    );
    const stockUnits = products.reduce((sum, p) => sum + p.stock, 0);
    return { total, activeCount, inventoryValue, stockUnits };
  }, [products]);

  if (!activeCompany) {
    return (
      <NoActiveCompanyState
        moduleLabel="Catálogo de Productos"
        onGoToCompanies={onGoToCompanies}
      />
    );
  }

  const openCreateModal = () => {
    setEditing(null);
    setSku('');
    setName('');
    setCategory('');
    setDescription('');
    setInitialCost(0);
    setSalePrice(0);
    setStock(0);
    setStatus('Activo');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (product: CommercialProduct) => {
    setEditing(product);
    setSku(product.sku);
    setName(product.name);
    setCategory(product.category);
    setDescription(product.description);
    setInitialCost(product.initialCost);
    setSalePrice(product.salePrice);
    setStock(product.stock);
    setStatus(product.status);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!sku.trim() || !name.trim() || !category.trim()) {
      setFormError(
        'Completa SKU, Nombre del Producto y Categoría para guardar.'
      );
      return;
    }

    const record: CommercialProduct = {
      id: editing?.id ?? `prod-${Date.now()}`,
      companyId: activeCompany.id,
      sku: sku.trim(),
      name: name.trim(),
      category: category.trim(),
      description: description.trim(),
      initialCost: Math.max(0, Number(initialCost) || 0),
      salePrice: Math.max(0, Number(salePrice) || 0),
      stock: Math.max(0, Math.round(Number(stock) || 0)),
      status,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };

    onSaveProduct(record);
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    const header =
      'SKU,Producto,Categoria,Costo Inicial,Precio Venta,Stock,Estado';
    const rows = filteredProducts.map(
      (p) =>
        `"${p.sku}","${p.name}","${p.category}",${p.initialCost},${p.salePrice},${p.stock},"${p.status}"`
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `catalogo_${activeCompany.tradeName.replace(/\s+/g, '_')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <ActiveCompanyBanner
        company={activeCompany}
        onChangeSimulation={onGoToCompanies}
      />

      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
            Catálogo de Productos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Gestión completa del inventario y productos de{' '}
            {activeCompany.tradeName}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredProducts.length === 0}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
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
              Productos Totales
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white mt-0.5">
              {metrics.total}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-xl bg-[#65A30D] text-white flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Productos Activos
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white mt-0.5">
              {metrics.activeCount}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
            <span className="font-mono font-bold text-base">$</span>
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Valor Inventario
            </p>
            <p className="font-display text-xl sm:text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white mt-0.5">
              {formatCLP(metrics.inventoryValue)}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
            <Tag className="w-5 h-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Unidades en Stock
            </p>
            <p className="font-display text-2xl font-bold tabular-nums text-[#0D243C] dark:text-white mt-0.5">
              {metrics.stockUnits}
            </p>
          </div>
        </div>
      </div>

      {/* Contenedor Tabla + Filtros */}
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
              Gestión de Productos
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1
                ? 'producto encontrado'
                : 'productos encontrados'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre o SKU..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Todas">Todas las categorías</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'Todos' | ProductStatus)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Todos">Todos los estados</option>
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-3">
              {products.length === 0
                ? 'Aún no hay productos en el catálogo de esta empresa.'
                : 'No hay productos que coincidan con los filtros.'}
            </p>
            {products.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Primer Producto</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-5">SKU</th>
                  <th className="py-3 px-4">Producto</th>
                  <th className="py-3 px-4">Categoría</th>
                  <th className="py-3 px-4 text-right">Costo Inicial</th>
                  <th className="py-3 px-4 text-right">Precio Venta</th>
                  <th className="py-3 px-4 text-right">Stock</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {product.sku}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                      {product.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      {product.category}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatCLP(product.initialCost)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                      {formatCLP(product.salePrice)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {product.stock}
                    </td>
                    <td className="py-3.5 px-4">
                      {product.status === 'Activo' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Activo</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Inactivo</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewProduct(product)}
                          className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 cursor-pointer"
                          title="Ver detalle"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                          title="Editar producto"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        {confirmDeleteId === product.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(product.id);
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
                            onClick={() => setConfirmDeleteId(product.id)}
                            className="p-1.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 cursor-pointer"
                            title="Eliminar producto"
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

      {/* Modal Agregar / Editar Nuevo Producto (Imagen 6) */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-lg overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                {editing ? 'Editar Producto' : 'Agregar Nuevo Producto'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    SKU *
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="Ej: PR-001"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre del Producto *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Notebook Profesional"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Categoría *
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Ej: Software, Servicios, Electrónica, Insumos"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Descripción
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Añadir descripción..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Costo Inicial
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={initialCost}
                    onChange={(e) => setInitialCost(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Precio Venta
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={salePrice}
                    onChange={(e) => setSalePrice(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Estado
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="Activo">Activo</option>
                  <option value="Inactivo">Inactivo</option>
                </select>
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
                  Guardar Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Ver Detalle de Producto */}
      {previewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-md p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  SKU: {previewProduct.sku} · {previewProduct.category}
                </p>
                <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-0.5">
                  {previewProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewProduct(null)}
                className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300">
              {previewProduct.description || 'Sin descripción registrada.'}
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Costo Inicial
                </p>
                <p className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                  {formatCLP(previewProduct.initialCost)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Precio Venta
                </p>
                <p className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                  {formatCLP(previewProduct.salePrice)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Stock Actual
                </p>
                <p className="text-sm font-mono font-bold text-slate-900 dark:text-white">
                  {previewProduct.stock} un.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
