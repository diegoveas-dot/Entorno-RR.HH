import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Layers,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { formatCLP } from '../../data/hrCatalogData';
import { SimulatedCompany, UserSession } from '../../types/workspace';
import { CompanyIconGlyph } from './ActiveCompanyBanner';
import { CompanyFormModal } from './CompanyFormModal';

interface CompaniesViewProps {
  session: UserSession;
  companies: SimulatedCompany[];
  activeCompanyId: string | null;
  onSelectCompany: (companyId: string) => void;
  onSaveCompany: (company: SimulatedCompany) => void;
  onDeleteCompany: (companyId: string) => void;
  onContinueToThirdParties: () => void;
}

export const CompaniesView: React.FC<CompaniesViewProps> = ({
  session,
  companies,
  activeCompanyId,
  onSelectCompany,
  onSaveCompany,
  onDeleteCompany,
  onContinueToThirdParties,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompany, setEditingCompany] = useState<SimulatedCompany | null>(
    null
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [courseFilter, setCourseFilter] = useState<string>('Todos');

  const isDocente = session.role === 'docente_admin';
  const displayedCompanies =
    isDocente && courseFilter !== 'Todos'
      ? companies.filter((c) => c.createdByCourse === courseFilter)
      : companies;

  const handleOpenCreate = () => {
    setEditingCompany(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (
    e: React.MouseEvent,
    company: SimulatedCompany
  ) => {
    e.stopPropagation();
    setEditingCompany(company);
    setModalOpen(true);
  };

  const handleCardSelect = (companyId: string) => {
    onSelectCompany(companyId);
  };

  return (
    <div className="space-y-8">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D243C] dark:text-white text-balance">
            Selección de Simulación
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Crea empresas ficticias o reales desde cero y selecciona una para
            administrar sus clientes, proveedores, catálogo, compras, ventas y
            contabilidad.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDocente && (
            <select
              aria-label="Filtrar empresas por curso"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              <option value="Todos">Todos los cursos ({companies.length})</option>
              <option value="3° Medio C">3° Medio C</option>
              <option value="4° Medio C">4° Medio C</option>
              <option value="Coordinación Docente">Coordinación Docente</option>
            </select>
          )}
          {activeCompanyId && (
            <button
              type="button"
              onClick={onContinueToThirdParties}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Clientes y Proveedores</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Empresa</span>
          </button>
        </div>
      </div>

      {/* Estado vacío o grilla animada de empresas */}
      {displayedCompanies.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center max-w-2xl mx-auto"
        >
          <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto text-[#1D4ED8] dark:text-[#60A5FA]">
            <Building2 className="w-7 h-7" />
          </div>
          <h2 className="font-display text-xl font-bold text-[#0D243C] dark:text-white mt-4">
            Aún no hay empresas creadas en la simulación
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
            Crea tu primera empresa ingresando su nombre comercial, razón
            social, RUT, rubro, régimen tributario y capital inicial para
            comenzar a operar.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-6 inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Primera Empresa</span>
          </button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {displayedCompanies.map((company, index) => {
            const isActive = company.id === activeCompanyId;
            return (
              <motion.div
                key={company.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: index * 0.04 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => handleCardSelect(company.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardSelect(company.id);
                  }
                }}
                aria-pressed={isActive}
                className={`group relative rounded-2xl p-6 flex flex-col justify-between transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#65A30D] ${
                  isActive
                    ? 'bg-white dark:bg-[#111E31] border-2 border-[#65A30D] shadow-md'
                    : 'bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8]/60 dark:hover:border-blue-500/60 shadow-xs'
                }`}
              >
                <div>
                  {/* Acciones superiores editar / eliminar */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 font-mono">
                        {company.rut}
                      </span>
                      {isDocente && (
                        <span className="text-[11px] font-semibold text-sky-700 dark:text-sky-300 truncate">
                          {company.createdByCourse || 'Sin curso'}
                        </span>
                      )}
                    </div>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => handleOpenEdit(e, company)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        title="Editar empresa"
                        aria-label={`Editar ${company.tradeName}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>

                      {confirmDeleteId === company.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteCompany(company.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                          >
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(company.id)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                          title="Eliminar empresa"
                          aria-label={`Eliminar ${company.tradeName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Ícono centrado + Nombre + Descripción */}
                  <div className="mt-3 text-center">
                    <div
                      className={`w-12 h-12 rounded-xl mx-auto flex items-center justify-center transition-colors ${
                        isActive
                          ? 'bg-[#65A30D]/12 text-[#65A30D]'
                          : 'bg-blue-50 dark:bg-blue-950/40 text-[#1D4ED8] dark:text-[#60A5FA]'
                      }`}
                    >
                      <CompanyIconGlyph
                        iconKey={company.icon}
                        className="w-6 h-6"
                      />
                    </div>

                    <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-3.5">
                      {company.tradeName}
                    </h2>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {company.legalName} · {company.rubro}
                    </p>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed line-clamp-2">
                      {company.description}
                    </p>
                  </div>

                  {/* Líneas de productos / servicios */}
                  {company.productLines.length > 0 && (
                    <ul className="mt-5 space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                      {company.productLines.map((line, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                        >
                          <Layers className="w-4 h-4 text-[#1D4ED8] dark:text-[#60A5FA] shrink-0 mt-0.5" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Pie de tarjeta: Capital inicial y estado de selección */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Capital Inicial
                    </p>
                    <p className="text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {formatCLP(company.initialCapital)}
                    </p>
                  </div>

                  {isActive ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#65A30D]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Simulación Activa</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-[#60A5FA] group-hover:translate-x-0.5 transition-transform">
                      <span>Seleccionar</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <CompanyFormModal
        open={modalOpen}
        session={session}
        initialData={editingCompany}
        onClose={() => setModalOpen(false)}
        onSave={onSaveCompany}
      />
    </div>
  );
};
