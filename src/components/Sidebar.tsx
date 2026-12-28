import React, { useState } from 'react';
import {
  BadgeCheck,
  Banknote,
  BarChart3,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  ChevronDown,
  ChevronRight,
  FileCheck2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Layers,
  LogOut,
  Package,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Tag,
  Truck,
  UserCog,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { INSTITUTION_INFO } from '../data/initialWorkspaceData';
import { UserSession, WorkspaceSection } from '../types/workspace';
import { InstitutionalInsignia, SpecialtyLogo } from './BrandMarks';

interface SidebarProps {
  session: UserSession;
  activeSection: WorkspaceSection;
  activeCompanyName?: string;
  onSelectSection: (section: WorkspaceSection) => void;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  id: WorkspaceSection;
  label: string;
  icon: React.FC<{ className?: string }>;
  adminOnly?: boolean;
}

const TOP_NAV_ITEMS: NavItem[] = [
  { id: 'resumen', label: 'Resumen del Entorno', icon: LayoutDashboard },
];

const RRHH_SUBMODULES: NavItem[] = [
  {
    id: 'rrhh_trabajadores',
    label: 'Base de Trabajadores',
    icon: UserCog,
  },
  { id: 'rrhh_contratos', label: 'Contratos', icon: FileCheck2 },
  { id: 'rrhh_remuneraciones', label: 'Remuneraciones', icon: Banknote },
  { id: 'rrhh_finiquitos', label: 'Finiquitos', icon: FileText },
  { id: 'rrhh_ficha', label: 'Ficha de Trabajador', icon: BadgeCheck },
];

const COMPRAS_SUBMODULES: NavItem[] = [
  { id: 'gc_compras_oc', label: 'Órdenes de Compra', icon: Receipt },
  { id: 'gc_compras_pagar', label: 'Pagar OC', icon: Wallet },
];

const VENTAS_SUBMODULES: NavItem[] = [
  { id: 'gc_ventas_cotizaciones', label: 'Cotizaciones', icon: FileText },
  { id: 'gc_ventas_facturas', label: 'Facturas', icon: Receipt },
  { id: 'gc_ventas_guias', label: 'Guías de Despacho', icon: Truck },
];

const SECONDARY_NAV_ITEMS: NavItem[] = [
  { id: 'proyectos', label: 'Proyectos RR.HH.', icon: FolderKanban },
  { id: 'cronograma', label: 'Cronograma', icon: CalendarClock },
  { id: 'repositorio', label: 'Repositorio RR.HH.', icon: FileText },
  { id: 'modulos', label: 'Módulos Especialidad', icon: Layers },
  {
    id: 'docentes',
    label: 'Gestión Docente',
    icon: ShieldCheck,
    adminOnly: true,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  session,
  activeSection,
  activeCompanyName,
  onSelectSection,
  onLogout,
  mobileOpen,
  onCloseMobile,
}) => {
  const isRRHHActive = activeSection.startsWith('rrhh_');
  const isGCActive = activeSection.startsWith('gc_');
  const isComprasActive = activeSection.startsWith('gc_compras_');
  const isVentasActive = activeSection.startsWith('gc_ventas_');
  const isContabilidadActive = activeSection === 'gc_contabilidad';

  const [rrhhOpen, setRrhhOpen] = useState<boolean>(false);
  const [gcOpen, setGcOpen] = useState<boolean>(isGCActive);
  const [comprasOpen, setComprasOpen] = useState<boolean>(isComprasActive);
  const [ventasOpen, setVentasOpen] = useState<boolean>(isVentasActive);
  const [contabilidadOpen, setContabilidadOpen] =
    useState<boolean>(isContabilidadActive);

  const visibleSecondary = SECONDARY_NAV_ITEMS.filter(
    (item) => !item.adminOnly || session.role === 'docente_admin'
  );

  const roleLabel =
    session.role === 'docente_admin'
      ? 'Administrador / Docente'
      : session.role === '3ro_medio'
        ? 'Estudiante · 3° Medio'
        : 'Estudiante · 4° Medio';

  const handleNavClick = (id: WorkspaceSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const handleToggleGestionComercial = () => {
    const nextOpen = !gcOpen;
    setGcOpen(nextOpen);
    if (!isGCActive) {
      onSelectSection('gc_empresas');
      onCloseMobile();
    }
  };

  const content = (
    <div className="h-full flex flex-col justify-between bg-[#0D243C] text-slate-100 w-[268px] shrink-0 border-r border-slate-800">
      <div className="flex-1 overflow-y-auto">
        {/* Cabecera Institucional */}
        <div className="px-5 py-5 border-b border-white/10 relative">
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden absolute top-3 right-3 p-1.5 text-slate-300 hover:text-white rounded-md cursor-pointer"
            aria-label="Cerrar menú lateral"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center justify-center gap-3.5">
            <InstitutionalInsignia size={44} />
            <SpecialtyLogo size={46} />
          </div>
          <div className="mt-3 text-center">
            <p className="font-display font-bold text-sm text-white leading-snug">
              Administración y RR.HH.
            </p>
            <p className="text-xs text-slate-300 mt-0.5 truncate">
              {INSTITUTION_INFO.name}
            </p>
          </div>
        </div>

        {/* Navegación principal */}
        <nav className="px-3 py-4 space-y-1.5" aria-label="Módulos del entorno">
          {TOP_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                  active
                    ? 'bg-white/12 text-white'
                    : 'text-slate-300 hover:bg-white/6 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#F5B800]' : 'text-slate-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {/* Menú desplegable de Recursos Humanos (3°, 4° y Docentes) */}
          <div className="pt-1">
            <button
              type="button"
              aria-expanded={rrhhOpen}
              onClick={() => setRrhhOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                isRRHHActive || rrhhOpen
                  ? 'bg-white/10 text-white'
                  : 'text-slate-200 hover:bg-white/6 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-white" />
                </span>
                <span className="text-left leading-tight">
                  Recursos Humanos
                </span>
              </div>
              {rrhhOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-300 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
              )}
            </button>

            {rrhhOpen && (
              <div className="mt-1.5 p-2 rounded-xl bg-white/7 border border-white/10 space-y-1">
                {RRHH_SUBMODULES.map((sub) => {
                  const Icon = sub.icon;
                  const active = activeSection === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleNavClick(sub.id)}
                      className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                        active
                          ? 'bg-[#65A30D] text-white shadow-xs'
                          : 'text-slate-200 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                          active ? 'bg-white/18' : 'bg-white/10'
                        }`}
                      >
                        <Icon className="w-4 h-4 text-white" />
                      </span>
                      <span className="text-left leading-tight">
                        {sub.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Menú desplegable de Gestión Comercial (3°, 4° y Docentes) */}
          <div className="pt-1">
            <button
              type="button"
              aria-expanded={gcOpen}
              onClick={handleToggleGestionComercial}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                isGCActive || gcOpen
                  ? 'bg-white/10 text-white'
                  : 'text-slate-200 hover:bg-white/6 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4 text-white" />
                </span>
                <span className="text-left leading-tight">
                  Gestión Comercial
                </span>
              </div>
              {gcOpen ? (
                <ChevronDown className="w-4 h-4 text-slate-300 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
              )}
            </button>

            {gcOpen && (
              <div className="mt-1.5 p-2 rounded-xl bg-white/7 border border-white/10 space-y-1.5">
                {activeCompanyName && (
                  <div className="px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] text-slate-300 truncate">
                    Empresa:{' '}
                    <span className="font-semibold text-[#F5B800]">
                      {activeCompanyName}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => handleNavClick('gc_empresas')}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                    activeSection === 'gc_empresas'
                      ? 'bg-[#65A30D] text-white shadow-xs'
                      : 'text-slate-200 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      activeSection === 'gc_empresas'
                        ? 'bg-white/18'
                        : 'bg-white/10'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-white" />
                  </span>
                  <span className="text-left leading-tight">
                    Empresas y Simulación
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('gc_terceros')}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                    activeSection === 'gc_terceros'
                      ? 'bg-[#65A30D] text-white shadow-xs'
                      : 'text-slate-200 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      activeSection === 'gc_terceros'
                        ? 'bg-white/18'
                        : 'bg-white/10'
                    }`}
                  >
                    <Users className="w-4 h-4 text-white" />
                  </span>
                  <span className="text-left leading-tight">
                    Clientes y Proveedores
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleNavClick('gc_productos')}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                    activeSection === 'gc_productos'
                      ? 'bg-[#65A30D] text-white shadow-xs'
                      : 'text-slate-200 hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                      activeSection === 'gc_productos'
                        ? 'bg-white/18'
                        : 'bg-white/10'
                    }`}
                  >
                    <Package className="w-4 h-4 text-white" />
                  </span>
                  <span className="text-left leading-tight">
                    Catálogo de Productos
                  </span>
                </button>

                {/* Submenú Compras */}
                <div>
                  <button
                    type="button"
                    aria-expanded={comprasOpen}
                    onClick={() => setComprasOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isComprasActive || comprasOpen
                        ? 'bg-white/10 text-white'
                        : 'text-slate-200 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                        <ShoppingCart className="w-4 h-4 text-white" />
                      </span>
                      <span>Compras</span>
                    </div>
                    {comprasOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                    )}
                  </button>

                  {comprasOpen && (
                    <div className="mt-1 pl-2 space-y-1">
                      {COMPRAS_SUBMODULES.map((sub) => {
                        const Icon = sub.icon;
                        const active = activeSection === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleNavClick(sub.id)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#65A30D] text-white'
                                : 'text-slate-300 hover:bg-white/8 hover:text-white'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0 text-white" />
                            <span className="text-left leading-tight">
                              {sub.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Submenú Ventas */}
                <div>
                  <button
                    type="button"
                    aria-expanded={ventasOpen}
                    onClick={() => setVentasOpen((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isVentasActive || ventasOpen
                        ? 'bg-white/10 text-white'
                        : 'text-slate-200 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                        <Tag className="w-4 h-4 text-white" />
                      </span>
                      <span>Ventas</span>
                    </div>
                    {ventasOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                    )}
                  </button>

                  {ventasOpen && (
                    <div className="mt-1 pl-2 space-y-1">
                      {VENTAS_SUBMODULES.map((sub) => {
                        const Icon = sub.icon;
                        const active = activeSection === sub.id;
                        return (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => handleNavClick(sub.id)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#65A30D] text-white'
                                : 'text-slate-300 hover:bg-white/8 hover:text-white'
                            }`}
                          >
                            <Icon className="w-4 h-4 shrink-0 text-white" />
                            <span className="text-left leading-tight">
                              {sub.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Submenú Contabilidad */}
                <div>
                  <button
                    type="button"
                    aria-expanded={contabilidadOpen}
                    onClick={() => {
                      const next = !contabilidadOpen;
                      setContabilidadOpen(next);
                      if (next && activeSection !== 'gc_contabilidad') {
                        handleNavClick('gc_contabilidad');
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                      isContabilidadActive || contabilidadOpen
                        ? 'bg-white/10 text-white'
                        : 'text-slate-200 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 text-white" />
                      </span>
                      <span>Contabilidad</span>
                    </div>
                    {contabilidadOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
                    )}
                  </button>

                  {contabilidadOpen && (
                    <div className="mt-1 pl-2 space-y-1">
                      <button
                        type="button"
                        onClick={() => handleNavClick('gc_contabilidad')}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          activeSection === 'gc_contabilidad'
                            ? 'bg-[#65A30D] text-white'
                            : 'text-slate-300 hover:bg-white/8 hover:text-white'
                        }`}
                      >
                        <BarChart3 className="w-4 h-4 shrink-0 text-white" />
                        <span className="text-left leading-tight">
                          Reportes Contables
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Módulos complementarios de gestión educativa */}
          <div className="pt-2 border-t border-white/10 space-y-1">
            {visibleSecondary.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B800] ${
                    active
                      ? 'bg-white/12 text-white'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-[#F5B800]' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Perfil activo y cierre de sesión */}
      <div className="p-4 border-t border-white/10 bg-[#091B2E]">
        <div className="mb-3">
          <p className="text-xs text-[#F5B800] font-medium">{roleLabel}</p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">
            {session.displayName}
          </p>
          <p className="text-xs text-slate-300 truncate mt-0.5">
            {session.courseSection}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 h-10 px-3 rounded-lg border border-white/15 bg-white/5 text-xs font-semibold text-slate-100 hover:bg-white/12 transition-colors whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 shrink-0" />
          <span>Cambiar de Usuario</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Escritorio */}
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0">
        {content}
      </aside>

      {/* Móvil / Tablet drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{content}</aside>
        </div>
      )}
    </>
  );
};
