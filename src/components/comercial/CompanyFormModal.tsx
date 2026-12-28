import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  COMPANY_ICON_OPTIONS,
  COMPANY_RUBROS,
  LEGAL_STRUCTURES,
  TAX_REGIMES,
} from '../../data/commercialCatalogData';
import {
  CompanyIconKey,
  SimulatedCompany,
  UserSession,
} from '../../types/workspace';
import { CompanyIconGlyph } from './ActiveCompanyBanner';

interface CompanyFormModalProps {
  open: boolean;
  session: UserSession;
  initialData: SimulatedCompany | null;
  onClose: () => void;
  onSave: (company: SimulatedCompany) => void;
}

export const CompanyFormModal: React.FC<CompanyFormModalProps> = ({
  open,
  session,
  initialData,
  onClose,
  onSave,
}) => {
  const [tradeName, setTradeName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [rut, setRut] = useState('');
  const [legalStructure, setLegalStructure] = useState(LEGAL_STRUCTURES[0]);
  const [rubro, setRubro] = useState(COMPANY_RUBROS[0]);
  const [customRubro, setCustomRubro] = useState('');
  const [giroSii, setGiroSii] = useState('');
  const [taxRegime, setTaxRegime] = useState(TAX_REGIMES[0]);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [legalRepName, setLegalRepName] = useState('');
  const [legalRepRut, setLegalRepRut] = useState('');
  const [initialCapital, setInitialCapital] = useState<number>(10000000);
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<CompanyIconKey>('retail');
  const [lines, setLines] = useState<string[]>(['', '', '', '']);
  const [assignedCourse, setAssignedCourse] = useState<string>(
    session.courseSection
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (initialData) {
      setTradeName(initialData.tradeName);
      setLegalName(initialData.legalName);
      setRut(initialData.rut);
      setLegalStructure(initialData.legalStructure);
      const knownRubro = COMPANY_RUBROS.includes(initialData.rubro);
      setRubro(knownRubro ? initialData.rubro : '__custom__');
      setCustomRubro(knownRubro ? '' : initialData.rubro);
      setGiroSii(initialData.giroSii);
      setTaxRegime(initialData.taxRegime);
      setAddress(initialData.address);
      setCity(initialData.city);
      setEmail(initialData.email);
      setPhone(initialData.phone);
      setLegalRepName(initialData.legalRepName);
      setLegalRepRut(initialData.legalRepRut);
      setInitialCapital(initialData.initialCapital);
      setStartDate(initialData.startDate);
      setDescription(initialData.description);
      setIcon(initialData.icon);
      const padded = [...initialData.productLines];
      while (padded.length < 4) padded.push('');
      setLines(padded.slice(0, 4));
      setAssignedCourse(initialData.createdByCourse || session.courseSection);
    } else {
      setTradeName('');
      setLegalName('');
      setRut('');
      setLegalStructure(LEGAL_STRUCTURES[0]);
      setRubro(COMPANY_RUBROS[0]);
      setCustomRubro('');
      setGiroSii('');
      setTaxRegime(TAX_REGIMES[0]);
      setAddress('');
      setCity('');
      setEmail('');
      setPhone('');
      setLegalRepName('');
      setLegalRepRut('');
      setInitialCapital(10000000);
      setStartDate(new Date().toISOString().slice(0, 10));
      setDescription('');
      setIcon('retail');
      setLines(['', '', '', '']);
      setAssignedCourse(
        session.role === 'docente_admin' ? '3° Medio C' : session.courseSection
      );
    }
  }, [open, initialData, session.role, session.courseSection]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const resolvedRubro =
      rubro === '__custom__' ? customRubro.trim() : rubro.trim();

    if (
      !tradeName.trim() ||
      !legalName.trim() ||
      !rut.trim() ||
      !resolvedRubro ||
      !address.trim()
    ) {
      setError(
        'Completa los campos obligatorios: Nombre Comercial, Razón Social, RUT, Rubro y Dirección.'
      );
      return;
    }

    const cleanLines = lines.map((l) => l.trim()).filter(Boolean);

    const record: SimulatedCompany = {
      id: initialData?.id ?? `emp-${Date.now()}`,
      tradeName: tradeName.trim(),
      legalName: legalName.trim(),
      rut: rut.trim(),
      legalStructure,
      rubro: resolvedRubro,
      giroSii:
        giroSii.trim() || `Actividades de ${resolvedRubro.toLowerCase()}`,
      taxRegime,
      address: address.trim(),
      city: city.trim() || 'Chile',
      email: email.trim(),
      phone: phone.trim(),
      legalRepName: legalRepName.trim() || session.displayName,
      legalRepRut: legalRepRut.trim(),
      initialCapital: Math.max(0, Number(initialCapital) || 0),
      startDate: startDate || new Date().toISOString().slice(0, 10),
      description:
        description.trim() ||
        `Simulación comercial y contable de empresa del rubro ${resolvedRubro.toLowerCase()}.`,
      productLines: cleanLines,
      icon,
      createdAt: initialData?.createdAt ?? new Date().toISOString(),
      createdByCourse:
        session.role === 'docente_admin'
          ? assignedCourse
          : initialData?.createdByCourse || session.courseSection,
    };

    onSave(record);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-modal-title"
    >
      <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl w-full max-w-3xl my-8 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="company-modal-title"
              className="font-display text-lg font-bold text-[#0D243C] dark:text-white"
            >
              {initialData
                ? 'Editar Empresa Simulada'
                : 'Crear Nueva Empresa Simulada'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Registra los antecedentes tributarios, comerciales y el capital
              inicial para simular compras, ventas y contabilidad.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white rounded-lg cursor-pointer"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6 max-h-[78vh] overflow-y-auto"
        >
          {/* 1. Identificación Legal y Tributaria */}
          <section className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[#0D243C] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              1. Identificación Tributaria y Legal
            </h3>

            {session.role === 'docente_admin' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Curso Propietario de la Empresa
                </label>
                <select
                  value={assignedCourse}
                  onChange={(e) => setAssignedCourse(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                >
                  <option value="3° Medio C">3° Medio C</option>
                  <option value="4° Medio C">4° Medio C</option>
                  <option value="Coordinación Docente">
                    Coordinación Docente (Solo Docentes)
                  </option>
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nombre Comercial / Fantasía *
                </label>
                <input
                  type="text"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  placeholder="Ej: Distribuidora Austral"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Razón Social *
                </label>
                <input
                  type="text"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                  placeholder="Ej: Comercializadora Austral SpA"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  RUT Empresa *
                </label>
                <input
                  type="text"
                  value={rut}
                  onChange={(e) => setRut(e.target.value)}
                  placeholder="Ej: 77.450.210-8"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tipo de Sociedad / Forma Jurídica
                </label>
                <select
                  value={legalStructure}
                  onChange={(e) => setLegalStructure(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                >
                  {LEGAL_STRUCTURES.map((ls) => (
                    <option key={ls} value={ls}>
                      {ls}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Rubro / Actividad Económica *
                </label>
                <select
                  value={rubro}
                  onChange={(e) => setRubro(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                >
                  {COMPANY_RUBROS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                  <option value="__custom__">+ Otro rubro personalizado</option>
                </select>
                {rubro === '__custom__' && (
                  <input
                    type="text"
                    value={customRubro}
                    onChange={(e) => setCustomRubro(e.target.value)}
                    placeholder="Escribe el rubro de la empresa"
                    className="mt-2 w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    required
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Régimen Tributario SII
                </label>
                <select
                  value={taxRegime}
                  onChange={(e) => setTaxRegime(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                >
                  {TAX_REGIMES.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Giro Comercial (Descripción de actividad ante SII)
                </label>
                <input
                  type="text"
                  value={giroSii}
                  onChange={(e) => setGiroSii(e.target.value)}
                  placeholder="Ej: Venta al por mayor y menor de artículos tecnológicos y accesorios"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                />
              </div>
            </div>
          </section>

          {/* 2. Casa Matriz, Contacto y Representación */}
          <section className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[#0D243C] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              2. Ubicación, Contacto y Representante Legal
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Dirección Comercial *
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: Av. Principal 1240, Local 3"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  required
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
                  placeholder="Ej: Santiago / Concepción / Temuco"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Correo Corporativo
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contacto@miempresa.cl"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Teléfono Comercial
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+56 9 8765 4321"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Representante Legal
                </label>
                <input
                  type="text"
                  value={legalRepName}
                  onChange={(e) => setLegalRepName(e.target.value)}
                  placeholder="Nombre del estudiante o equipo"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  RUT Representante Legal
                </label>
                <input
                  type="text"
                  value={legalRepRut}
                  onChange={(e) => setLegalRepRut(e.target.value)}
                  placeholder="Ej: 21.345.678-9"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </section>

          {/* 3. Parámetros Contables y Presentación de la Simulación */}
          <section className="space-y-4">
            <h3 className="font-display text-sm font-bold text-[#0D243C] dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
              3. Capital Inicial y Líneas del Negocio
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Capital Inicial ($ CLP) *
                </label>
                <input
                  type="number"
                  min={0}
                  step={10000}
                  value={initialCapital}
                  onChange={(e) => setInitialCapital(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Genera automáticamente el asiento de apertura en el Libro
                  Diario.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Fecha de Inicio de Actividades
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Ícono de la Tarjeta de Simulación
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COMPANY_ICON_OPTIONS.map((opt) => {
                  const selected = icon === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setIcon(opt.key)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-500'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <CompanyIconGlyph iconKey={opt.key} className="w-4 h-4" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Descripción breve de la empresa simulada
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ej: Simulación de empresa comercializadora de artículos de librería y oficina."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Principales Líneas de Productos o Servicios (hasta 4)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lines.map((val, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={val}
                    onChange={(e) => {
                      const next = [...lines];
                      next[idx] = e.target.value;
                      setLines(next);
                    }}
                    placeholder={`Línea ${idx + 1} (ej: Insumos computacionales)`}
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                  />
                ))}
              </div>
            </div>
          </section>

          {error && (
            <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {initialData ? 'Guardar Cambios' : 'Crear Empresa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
