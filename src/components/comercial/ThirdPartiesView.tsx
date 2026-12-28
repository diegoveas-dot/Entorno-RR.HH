import React, { useMemo, useState } from 'react';
import {
  Building2,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { PAYMENT_TERMS_OPTIONS } from '../../data/commercialCatalogData';
import {
  SimulatedCompany,
  ThirdPartyRecord,
  ThirdPartyType,
} from '../../types/workspace';
import {
  ActiveCompanyBanner,
  NoActiveCompanyState,
} from './ActiveCompanyBanner';

interface ThirdPartiesViewProps {
  activeCompany: SimulatedCompany | null;
  thirdParties: ThirdPartyRecord[];
  onSaveThirdParty: (record: ThirdPartyRecord) => void;
  onDeleteThirdParty: (id: string) => void;
  onGoToCompanies: () => void;
}

export const ThirdPartiesView: React.FC<ThirdPartiesViewProps> = ({
  activeCompany,
  thirdParties,
  onSaveThirdParty,
  onDeleteThirdParty,
  onGoToCompanies,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ThirdPartyRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Estado del modal
  const [type, setType] = useState<ThirdPartyType>('Cliente');
  const [name, setName] = useState('');
  const [rut, setRut] = useState('');
  const [giro, setGiro] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [paymentTerms, setPaymentTerms] = useState(PAYMENT_TERMS_OPTIONS[0]);
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return thirdParties;
    return thirdParties.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.rut.toLowerCase().includes(q) ||
        item.giro.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q)
    );
  }, [thirdParties, searchQuery]);

  const clients = useMemo(
    () => filtered.filter((t) => t.type === 'Cliente'),
    [filtered]
  );
  const suppliers = useMemo(
    () => filtered.filter((t) => t.type === 'Proveedor'),
    [filtered]
  );

  if (!activeCompany) {
    return (
      <NoActiveCompanyState
        moduleLabel="Clientes y Proveedores"
        onGoToCompanies={onGoToCompanies}
      />
    );
  }

  const openCreateModal = (defaultType: ThirdPartyType) => {
    setEditing(null);
    setType(defaultType);
    setName('');
    setRut('');
    setGiro('');
    setEmail('');
    setPhone('');
    setAddress('');
    setCity('');
    setPaymentTerms(PAYMENT_TERMS_OPTIONS[0]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (record: ThirdPartyRecord) => {
    setEditing(record);
    setType(record.type);
    setName(record.name);
    setRut(record.rut);
    setGiro(record.giro);
    setEmail(record.email);
    setPhone(record.phone);
    setAddress(record.address);
    setCity(record.city);
    setPaymentTerms(record.paymentTerms);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !rut.trim()) {
      setFormError('El nombre o razón social y el RUT son obligatorios.');
      return;
    }

    const record: ThirdPartyRecord = {
      id: editing?.id ?? `tp-${Date.now()}`,
      companyId: activeCompany.id,
      type,
      name: name.trim(),
      rut: rut.trim(),
      giro: giro.trim() || 'Actividad comercial general',
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      paymentTerms,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };

    onSaveThirdParty(record);
    setModalOpen(false);
  };

  const renderCard = (item: ThirdPartyRecord) => (
    <div
      key={item.id}
      className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-4 transition-colors"
    >
      <div className="min-w-0 space-y-1">
        <p className="font-display text-sm sm:text-base font-bold text-[#0D243C] dark:text-white truncate">
          {item.name}
        </p>
        <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
          RUT: {item.rut}
        </p>
        <p className="text-xs italic text-slate-500 dark:text-slate-400">
          {item.type}
          {item.giro ? ` · ${item.giro}` : ''}
        </p>
        {(item.email || item.phone || item.city) && (
          <div className="pt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            {item.email && (
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3 h-3" />
                <span>{item.email}</span>
              </span>
            )}
            {item.phone && (
              <span className="inline-flex items-center gap-1 font-mono">
                <Phone className="w-3 h-3" />
                <span>{item.phone}</span>
              </span>
            )}
            {item.city && <span>{item.city}</span>}
          </div>
        )}
        <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
          Condición: {item.paymentTerms}
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => openEditModal(item)}
          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label={`Editar ${item.name}`}
          title="Editar"
        >
          <Pencil className="w-4 h-4" />
        </button>

        {confirmDeleteId === item.id ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onDeleteThirdParty(item.id);
                setConfirmDeleteId(null);
              }}
              className="px-2 py-1 rounded bg-red-600 text-white text-xs font-semibold cursor-pointer"
            >
              Eliminar
            </button>
            <button
              type="button"
              onClick={() => setConfirmDeleteId(null)}
              className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDeleteId(item.id)}
            className="p-2 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
            aria-label={`Eliminar ${item.name}`}
            title="Eliminar"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <ActiveCompanyBanner
        company={activeCompany}
        onChangeSimulation={onGoToCompanies}
      />

      {/* Barra de búsqueda y acciones */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar cliente o proveedor por nombre, RUT o giro..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => openCreateModal('Cliente')}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Cliente</span>
          </button>
          <button
            type="button"
            onClick={() => openCreateModal('Proveedor')}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Proveedor</span>
          </button>
        </div>
      </div>

      {/* Dos columnas: Clientes y Proveedores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Columna Clientes */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1D4ED8] dark:text-[#60A5FA]" />
            <h2 className="font-display text-lg font-bold text-[#1D4ED8] dark:text-[#60A5FA] tabular-nums">
              Clientes ({clients.length})
            </h2>
          </div>

          {clients.length === 0 ? (
            <div className="bg-white dark:bg-[#111E31] border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No hay clientes registrados para {activeCompany.tradeName}.
              </p>
              <button
                type="button"
                onClick={() => openCreateModal('Cliente')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar primer cliente</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">{clients.map(renderCard)}</div>
          )}
        </section>

        {/* Columna Proveedores */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#65A30D]" />
            <h2 className="font-display text-lg font-bold text-[#65A30D] tabular-nums">
              Proveedores ({suppliers.length})
            </h2>
          </div>

          {suppliers.length === 0 ? (
            <div className="bg-white dark:bg-[#111E31] border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No hay proveedores registrados para {activeCompany.tradeName}.
              </p>
              <button
                type="button"
                onClick={() => openCreateModal('Proveedor')}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#65A30D] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Registrar primer proveedor</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">{suppliers.map(renderCard)}</div>
          )}
        </section>
      </div>

      {/* Modal Agregar / Editar Cliente o Proveedor */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-xl my-8 overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
              <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                {editing
                  ? `Editar ${editing.type}`
                  : `Agregar Nuevo ${type}`}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tipo de Entidad *
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-[#0B1524] rounded-lg">
                  {(['Cliente', 'Proveedor'] as ThirdPartyType[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setType(opt)}
                      className={`h-9 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                        type === opt
                          ? 'bg-white dark:bg-[#192A44] text-[#0D243C] dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre o Razón Social *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      type === 'Cliente'
                        ? 'Ej: Comercial Cordillera Ltda.'
                        : 'Ej: Importadora Pacífico SpA'
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    RUT *
                  </label>
                  <input
                    type="text"
                    value={rut}
                    onChange={(e) => setRut(e.target.value)}
                    placeholder="Ej: 76.222.111-K"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Giro Comercial
                  </label>
                  <input
                    type="text"
                    value={giro}
                    onChange={(e) => setGiro(e.target.value)}
                    placeholder="Ej: Venta mayorista de artículos comerciales"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contacto@entidad.cl"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+56 9 1234 5678"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Dirección
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Calle y número"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Comuna / Ciudad
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ej: Santiago"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Condición de Pago Acordada
                  </label>
                  <select
                    value={paymentTerms}
                    onChange={(e) => setPaymentTerms(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    {PAYMENT_TERMS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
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
                  {editing ? 'Guardar Cambios' : `Guardar ${type}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
