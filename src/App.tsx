import { fetchAllFromDB, syncKeyToDB } from './services/dbSync';
import React, { useEffect, useMemo, useState } from 'react';
import { Menu, Moon, Plus, Sun } from 'lucide-react';
import { AdminDocenteView } from './components/AdminDocenteView';
import { AccountingReportsView } from './components/comercial/AccountingReportsView';
import { CompaniesView } from './components/comercial/CompaniesView';
import { ProductsCatalogView } from './components/comercial/ProductsCatalogView';
import { PurchasesView } from './components/comercial/PurchasesView';
import { SalesView } from './components/comercial/SalesView';
import { ThirdPartiesView } from './components/comercial/ThirdPartiesView';
import { DocumentsView } from './components/DocumentsView';
import { LoginPortal } from './components/LoginPortal';
import { ModulesLabView } from './components/ModulesLabView';
import { NewProjectModal } from './components/NewProjectModal';
import { OverviewView } from './components/OverviewView';
import { ProjectsView } from './components/ProjectsView';
import { ContractsView } from './components/rrhh/ContractsView';
import { PayrollView } from './components/rrhh/PayrollView';
import { SettlementView } from './components/rrhh/SettlementView';
import { WorkerFileView } from './components/rrhh/WorkerFileView';
import { WorkersBaseView } from './components/rrhh/WorkersBaseView';
import { ScheduleView } from './components/ScheduleView';
import { Sidebar } from './components/Sidebar';
import { SpecialtyLogo } from './components/BrandMarks';
import { IVA_RATE, generateDocumentCode } from './data/commercialCatalogData';
import {
  DEFAULT_ACCESS_KEYS,
  INITIAL_MILESTONES,
  INITIAL_MODULE_SLOTS,
  INITIAL_PROJECTS,
  INITIAL_TEMPLATES,
} from './data/initialWorkspaceData';
import {
  AccessKeysConfig,
  CommercialLineItem,
  CommercialProduct,
  ContractRecord,
  DispatchGuide,
  HRDocumentTemplate,
  HRProject,
  JournalEntry,
  MilestoneItem,
  PayrollRecord,
  PurchaseOrder,
  SalesInvoice,
  SalesQuote,
  SettlementRecord,
  SimulatedCompany,
  SpecialtyModuleSlot,
  ThirdPartyRecord,
  UserRole,
  UserSession,
  WorkerRecord,
  WorkspaceSection,
} from './types/workspace';

const STORAGE_KEYS = {
  session: 'cejc_rrhh_session_v2',
  projects: 'cejc_rrhh_projects_v2',
  milestones: 'cejc_rrhh_milestones_v1',
  modules: 'cejc_rrhh_modules_v1',
  templates: 'cejc_rrhh_templates_v1',
  accessKeys: 'cejc_rrhh_access_keys_v2',
  theme: 'cejc_rrhh_theme_v1',
  workers: 'cejc_rrhh_workers_v1',
  contracts: 'cejc_rrhh_contracts_v1',
  payrolls: 'cejc_rrhh_payrolls_v1',
  settlements: 'cejc_rrhh_settlements_v1',
  companies: 'cejc_gc_companies_v1',
  activeCompanyByRole: 'cejc_gc_active_company_by_role_v1',
  thirdParties: 'cejc_gc_third_parties_v1',
  products: 'cejc_gc_products_v1',
  purchaseOrders: 'cejc_gc_purchase_orders_v1',
  salesQuotes: 'cejc_gc_sales_quotes_v1',
  salesInvoices: 'cejc_gc_sales_invoices_v1',
  dispatchGuides: 'cejc_gc_dispatch_guides_v1',
  manualJournalEntries: 'cejc_gc_manual_journal_v1',
};

const SECTION_TITLES: Record<WorkspaceSection, string> = {
  resumen: 'Resumen del Entorno',
  rrhh_trabajadores: 'Base de Trabajadores',
  rrhh_contratos: 'Gestión de Contratos',
  rrhh_remuneraciones: 'Remuneraciones',
  rrhh_finiquitos: 'Finiquitos',
  rrhh_ficha: 'Ficha de Trabajador',
  gc_empresas: 'Empresas y Simulación',
  gc_terceros: 'Clientes y Proveedores',
  gc_productos: 'Catálogo de Productos',
  gc_compras_oc: 'Órdenes de Compra',
  gc_compras_pagar: 'Pagar Órdenes de Compra',
  gc_ventas_cotizaciones: 'Cotizaciones',
  gc_ventas_facturas: 'Facturas de Venta',
  gc_ventas_guias: 'Guías de Despacho',
  gc_contabilidad: 'Reportes Contables',
  proyectos: 'Proyectos RR.HH.',
  cronograma: 'Cronograma',
  repositorio: 'Repositorio RR.HH.',
  modulos: 'Módulos de Especialidad',
  docentes: 'Gestión Docente',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadFromStorage<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  );
  const [session, setSession] = useState<UserSession | null>(() =>
    loadFromStorage<UserSession | null>(STORAGE_KEYS.session, null)
  );
  const [activeSection, setActiveSection] =
    useState<WorkspaceSection>('resumen');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [projects, setProjects] = useState<HRProject[]>(() =>
    loadFromStorage<HRProject[]>(STORAGE_KEYS.projects, INITIAL_PROJECTS)
  );
  const [milestones, setMilestones] = useState<MilestoneItem[]>(() =>
    loadFromStorage<MilestoneItem[]>(STORAGE_KEYS.milestones, INITIAL_MILESTONES)
  );
  const [modules, setModules] = useState<SpecialtyModuleSlot[]>(() =>
    loadFromStorage<SpecialtyModuleSlot[]>(
      STORAGE_KEYS.modules,
      INITIAL_MODULE_SLOTS
    )
  );
  const [templates, setTemplates] = useState<HRDocumentTemplate[]>(() =>
    loadFromStorage<HRDocumentTemplate[]>(
      STORAGE_KEYS.templates,
      INITIAL_TEMPLATES
    )
  );
  const [accessKeys, setAccessKeys] = useState<AccessKeysConfig>(() =>
    loadFromStorage<AccessKeysConfig>(
      STORAGE_KEYS.accessKeys,
      DEFAULT_ACCESS_KEYS
    )
  );

  const [workers, setWorkers] = useState<WorkerRecord[]>(() =>
    loadFromStorage<WorkerRecord[]>(STORAGE_KEYS.workers, [])
  );
  const [contracts, setContracts] = useState<ContractRecord[]>(() =>
    loadFromStorage<ContractRecord[]>(STORAGE_KEYS.contracts, [])
  );
  const [payrolls, setPayrolls] = useState<PayrollRecord[]>(() =>
    loadFromStorage<PayrollRecord[]>(STORAGE_KEYS.payrolls, [])
  );
  const [settlements, setSettlements] = useState<SettlementRecord[]>(() =>
    loadFromStorage<SettlementRecord[]>(STORAGE_KEYS.settlements, [])
  );

  // Estado del Módulo de Gestión Comercial
  const [companies, setCompanies] = useState<SimulatedCompany[]>(() =>
    loadFromStorage<SimulatedCompany[]>(STORAGE_KEYS.companies, [])
  );
  const [activeCompanyByRole, setActiveCompanyByRole] = useState<
    Record<UserRole, string | null>
  >(() =>
    loadFromStorage<Record<UserRole, string | null>>(
      STORAGE_KEYS.activeCompanyByRole,
      {
        '3ro_medio': null,
        '4to_medio': null,
        docente_admin: null,
      }
    )
  );
  const [thirdParties, setThirdParties] = useState<ThirdPartyRecord[]>(() =>
    loadFromStorage<ThirdPartyRecord[]>(STORAGE_KEYS.thirdParties, [])
  );
  const [commercialProducts, setCommercialProducts] = useState<
    CommercialProduct[]
  >(() => loadFromStorage<CommercialProduct[]>(STORAGE_KEYS.products, []));
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() =>
    loadFromStorage<PurchaseOrder[]>(STORAGE_KEYS.purchaseOrders, [])
  );
  const [salesQuotes, setSalesQuotes] = useState<SalesQuote[]>(() =>
    loadFromStorage<SalesQuote[]>(STORAGE_KEYS.salesQuotes, [])
  );
  const [salesInvoices, setSalesInvoices] = useState<SalesInvoice[]>(() =>
    loadFromStorage<SalesInvoice[]>(STORAGE_KEYS.salesInvoices, [])
  );
  const [dispatchGuides, setDispatchGuides] = useState<DispatchGuide[]>(() =>
    loadFromStorage<DispatchGuide[]>(STORAGE_KEYS.dispatchGuides, [])
  );
  const [manualJournalEntries, setManualJournalEntries] = useState<
    JournalEntry[]
  >(() =>
    loadFromStorage<JournalEntry[]>(STORAGE_KEYS.manualJournalEntries, [])
  );

  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);

      const [dbLoaded, setDbLoaded] = useState(false);

  const applyDbSnapshot = (dbData: Record<string, unknown>) => {
    if (dbData[STORAGE_KEYS.projects]) setProjects(dbData[STORAGE_KEYS.projects] as HRProject[]);
    if (dbData[STORAGE_KEYS.milestones]) setMilestones(dbData[STORAGE_KEYS.milestones] as MilestoneItem[]);
    if (dbData[STORAGE_KEYS.modules]) setModules(dbData[STORAGE_KEYS.modules] as SpecialtyModuleSlot[]);
    if (dbData[STORAGE_KEYS.templates]) setTemplates(dbData[STORAGE_KEYS.templates] as HRDocumentTemplate[]);
    if (dbData[STORAGE_KEYS.accessKeys]) setAccessKeys(dbData[STORAGE_KEYS.accessKeys] as AccessKeysConfig);
    if (dbData[STORAGE_KEYS.workers]) setWorkers(dbData[STORAGE_KEYS.workers] as WorkerRecord[]);
    if (dbData[STORAGE_KEYS.contracts]) setContracts(dbData[STORAGE_KEYS.contracts] as ContractRecord[]);
    if (dbData[STORAGE_KEYS.payrolls]) setPayrolls(dbData[STORAGE_KEYS.payrolls] as PayrollRecord[]);
    if (dbData[STORAGE_KEYS.settlements]) setSettlements(dbData[STORAGE_KEYS.settlements] as SettlementRecord[]);
    if (dbData[STORAGE_KEYS.companies]) setCompanies(dbData[STORAGE_KEYS.companies] as SimulatedCompany[]);
    if (dbData[STORAGE_KEYS.thirdParties]) setThirdParties(dbData[STORAGE_KEYS.thirdParties] as ThirdPartyRecord[]);
    if (dbData[STORAGE_KEYS.products]) setCommercialProducts(dbData[STORAGE_KEYS.products] as CommercialProduct[]);
    if (dbData[STORAGE_KEYS.purchaseOrders]) setPurchaseOrders(dbData[STORAGE_KEYS.purchaseOrders] as PurchaseOrder[]);
    if (dbData[STORAGE_KEYS.salesQuotes]) setSalesQuotes(dbData[STORAGE_KEYS.salesQuotes] as SalesQuote[]);
    if (dbData[STORAGE_KEYS.salesInvoices]) setSalesInvoices(dbData[STORAGE_KEYS.salesInvoices] as SalesInvoice[]);
    if (dbData[STORAGE_KEYS.dispatchGuides]) setDispatchGuides(dbData[STORAGE_KEYS.dispatchGuides] as DispatchGuide[]);
    if (dbData[STORAGE_KEYS.manualJournalEntries]) setManualJournalEntries(dbData[STORAGE_KEYS.manualJournalEntries] as JournalEntry[]);
  };

  useEffect(() => {
    fetchAllFromDB().then((dbData) => {
      if (dbData) applyDbSnapshot(dbData);
      setDbLoaded(true);
    });

    // Sincroniza cambios de otros PCs de la sala cada 4 segundos
    const interval = setInterval(() => {
      fetchAllFromDB().then((dbData) => {
        if (dbData) applyDbSnapshot(dbData);
      });
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  // 2. Tema y sesión (se mantienen locales por navegador/PC)
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [theme]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
      } else {
        localStorage.removeItem(STORAGE_KEYS.session);
      }
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [session]);

  // 3. Sincronización automática hacia SQLite (datos.db) cada vez que algo cambia
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.projects, projects); }, [projects, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.milestones, milestones); }, [milestones, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.modules, modules); }, [modules, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.templates, templates); }, [templates, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.accessKeys, accessKeys); }, [accessKeys, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.workers, workers); }, [workers, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.contracts, contracts); }, [contracts, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.payrolls, payrolls); }, [payrolls, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.settlements, settlements); }, [settlements, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.companies, companies); }, [companies, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.activeCompanyByRole, activeCompanyByRole); }, [activeCompanyByRole, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.thirdParties, thirdParties); }, [thirdParties, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.products, commercialProducts); }, [commercialProducts, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.purchaseOrders, purchaseOrders); }, [purchaseOrders, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.salesQuotes, salesQuotes); }, [salesQuotes, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.salesInvoices, salesInvoices); }, [salesInvoices, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.dispatchGuides, dispatchGuides); }, [dispatchGuides, dbLoaded]);
  useEffect(() => { if (dbLoaded) syncKeyToDB(STORAGE_KEYS.manualJournalEntries, manualJournalEntries); }, [manualJournalEntries, dbLoaded]);


  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogin = (nextSession: UserSession) => {
    setSession(nextSession);
    setActiveSection('resumen');
    setSelectedProjectId(null);
    setSelectedWorkerId(null);
    setNewProjectModalOpen(false);
  };

  const handleLogout = () => {
    setSession(null);
    setActiveSection('resumen');
    setSelectedWorkerId(null);
    setNewProjectModalOpen(false);
    setMobileMenuOpen(false);
  };

  const handleCreateProject = (project: HRProject) => {
    if (session?.role !== 'docente_admin') return;
    setProjects((prev) => [project, ...prev]);
    setSelectedProjectId(project.id);
    setActiveSection('proyectos');
  };

  const handleUpdateProject = (updated: HRProject) => {
    if (session?.role !== 'docente_admin') return;
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
  };

  const handleDeleteProject = (id: string) => {
    if (session?.role !== 'docente_admin') return;
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleOpenProjectFromElsewhere = (projectId: string) => {
    setSelectedProjectId(projectId);
    setActiveSection('proyectos');
  };

  const handleToggleMilestone = (id: string) => {
    if (session?.role !== 'docente_admin') return;
    setMilestones((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
  };

  const handleAddMilestone = (milestone: MilestoneItem) => {
    if (session?.role !== 'docente_admin') return;
    setMilestones((prev) =>
      [...prev, milestone].sort((a, b) => a.date.localeCompare(b.date))
    );
  };

  const handleDeleteMilestone = (id: string) => {
    if (session?.role !== 'docente_admin') return;
    setMilestones((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveTemplate = (template: HRDocumentTemplate) => {
    if (session?.role !== 'docente_admin') return;
    setTemplates((prev) => {
      const exists = prev.some((t) => t.id === template.id);
      if (exists) {
        return prev.map((t) => (t.id === template.id ? template : t));
      }
      return [template, ...prev];
    });
  };

  const handleDeleteTemplate = (id: string) => {
    if (session?.role !== 'docente_admin') return;
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const handleToggleModule = (id: string) => {
    if (session?.role !== 'docente_admin') return;
    setModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, enabled: !m.enabled } : m))
    );
  };

  const handleUpdateModuleNotes = (id: string, notes: string) => {
    if (session?.role !== 'docente_admin') return;
    setModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, notes } : m))
    );
  };

  const handleSaveModule = (mod: SpecialtyModuleSlot) => {
    if (session?.role !== 'docente_admin') return;
    setModules((prev) => {
      const exists = prev.some((m) => m.id === mod.id);
      const next = exists
        ? prev.map((m) => (m.id === mod.id ? mod : m))
        : [...prev, mod];
      return [...next].sort((a, b) => a.order - b.order);
    });
    // Mantener sincronizado el título del módulo en proyectos ya asociados
    setProjects((prev) =>
      prev.map((p) =>
        p.moduleId === mod.id ? { ...p, moduleTitle: mod.title } : p
      )
    );
  };

  const handleDeleteModule = (id: string) => {
    if (session?.role !== 'docente_admin') return;
    setModules((prev) => prev.filter((m) => m.id !== id));
  };

  const handleResetWorkspaceData = () => {
    if (session?.role !== 'docente_admin') return;
    setProjects(INITIAL_PROJECTS);
    setMilestones(INITIAL_MILESTONES);
    setModules(INITIAL_MODULE_SLOTS);
    setTemplates(INITIAL_TEMPLATES);
    setSelectedProjectId(null);
  };

  /* ---- Filtrado estricto por curso (solo Gestión Comercial y RR.HH.) ---- */
  const visibleWorkers = useMemo(() => {
    if (!session) return [];
    if (session.role === 'docente_admin') return workers;
    return workers.filter((w) => w.createdByCourse === session.courseSection);
  }, [workers, session]);

  const visibleWorkerIds = useMemo(
    () => new Set(visibleWorkers.map((w) => w.id)),
    [visibleWorkers]
  );

  const visibleContracts = useMemo(() => {
    if (!session) return [];
    if (session.role === 'docente_admin') return contracts;
    return contracts.filter((c) =>
      c.createdByCourse
        ? c.createdByCourse === session.courseSection
        : visibleWorkerIds.has(c.workerId)
    );
  }, [contracts, session, visibleWorkerIds]);

  const visiblePayrolls = useMemo(() => {
    if (!session) return [];
    if (session.role === 'docente_admin') return payrolls;
    return payrolls.filter((p) =>
      p.createdByCourse
        ? p.createdByCourse === session.courseSection
        : visibleWorkerIds.has(p.workerId)
    );
  }, [payrolls, session, visibleWorkerIds]);

  const visibleSettlements = useMemo(() => {
    if (!session) return [];
    if (session.role === 'docente_admin') return settlements;
    return settlements.filter((s) =>
      s.createdByCourse
        ? s.createdByCourse === session.courseSection
        : visibleWorkerIds.has(s.workerId)
    );
  }, [settlements, session, visibleWorkerIds]);

  const visibleCompanies = useMemo(() => {
    if (!session) return [];
    if (session.role === 'docente_admin') return companies;
    return companies.filter((c) => c.createdByCourse === session.courseSection);
  }, [companies, session]);

  const activeCompanyId = useMemo(() => {
    if (!session) return null;
    const candidateId = activeCompanyByRole[session.role] ?? null;
    if (!candidateId) return null;
    return visibleCompanies.some((c) => c.id === candidateId)
      ? candidateId
      : null;
  }, [session, activeCompanyByRole, visibleCompanies]);

  const handleSelectActiveCompany = (companyId: string | null) => {
    if (!session) return;
    setActiveCompanyByRole((prev) => ({
      ...prev,
      [session.role]: companyId,
    }));
  };

  /* ---- Handlers del Módulo de Recursos Humanos ---- */
  const handleSaveWorker = (worker: WorkerRecord) => {
    const scopedWorker: WorkerRecord =
      session && session.role !== 'docente_admin'
        ? { ...worker, createdByCourse: session.courseSection }
        : worker;
    setWorkers((prev) => {
      const exists = prev.some((w) => w.id === scopedWorker.id);
      if (exists) {
        return prev.map((w) => (w.id === scopedWorker.id ? scopedWorker : w));
      }
      return [scopedWorker, ...prev];
    });
  };

  const handleDeleteWorker = (id: string) => {
    setWorkers((prev) => prev.filter((w) => w.id !== id));
    if (selectedWorkerId === id) {
      setSelectedWorkerId(null);
    }
  };

  const handleOpenWorkerFile = (workerId: string) => {
    setSelectedWorkerId(workerId);
    setActiveSection('rrhh_ficha');
  };

  const handleSaveContract = (contract: ContractRecord) => {
    const targetWorker = workers.find((w) => w.id === contract.workerId);
    const resolvedCourse =
      session && session.role !== 'docente_admin'
        ? session.courseSection
        : contract.createdByCourse ||
          targetWorker?.createdByCourse ||
          session?.courseSection;

    const scopedContract: ContractRecord = {
      ...contract,
      createdByCourse: resolvedCourse,
    };

    setContracts((prev) => {
      const exists = prev.some((c) => c.id === scopedContract.id);
      if (exists) {
        return prev.map((c) => (c.id === scopedContract.id ? scopedContract : c));
      }
      return [scopedContract, ...prev];
    });

    if (scopedContract.status === 'Vigente') {
      setWorkers((prev) =>
        prev.map((w) =>
          w.id === scopedContract.workerId
            ? {
                ...w,
                employeeStatus: 'Activo',
                hireDate: scopedContract.startDate || w.hireDate,
                baseSalary: scopedContract.salary,
                jobTitle: scopedContract.jobTitle || w.jobTitle,
                department: scopedContract.department || w.department,
              }
            : w
        )
      );
    }
  };

  const handleDeleteContract = (id: string) => {
    setContracts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleSavePayroll = (payroll: PayrollRecord) => {
    const targetWorker = workers.find((w) => w.id === payroll.workerId);
    const resolvedCourse =
      session && session.role !== 'docente_admin'
        ? session.courseSection
        : payroll.createdByCourse ||
          targetWorker?.createdByCourse ||
          session?.courseSection;
    setPayrolls((prev) => [
      { ...payroll, createdByCourse: resolvedCourse },
      ...prev,
    ]);
  };

  const handleDeletePayroll = (id: string) => {
    setPayrolls((prev) => prev.filter((p) => p.id !== id));
  };

  const handleConfirmSettlement = (settlement: SettlementRecord) => {
    const targetWorker = workers.find((w) => w.id === settlement.workerId);
    const resolvedCourse =
      session && session.role !== 'docente_admin'
        ? session.courseSection
        : settlement.createdByCourse ||
          targetWorker?.createdByCourse ||
          session?.courseSection;

    setSettlements((prev) => [
      { ...settlement, createdByCourse: resolvedCourse },
      ...prev,
    ]);
    setWorkers((prev) =>
      prev.map((w) =>
        w.id === settlement.workerId
          ? { ...w, employeeStatus: 'Finiquitado' }
          : w
      )
    );
    setContracts((prev) =>
      prev.map((c) =>
        c.workerId === settlement.workerId && c.status === 'Vigente'
          ? {
              ...c,
              status: 'Finalizado',
              endDate: settlement.terminationDate,
            }
          : c
      )
    );
  };

  const handleDeleteSettlement = (id: string) => {
    setSettlements((prev) => prev.filter((s) => s.id !== id));
  };

  /* ---- Datos filtrados y handlers de Gestión Comercial ---- */
  const activeCompany = useMemo(
    () => visibleCompanies.find((c) => c.id === activeCompanyId) ?? null,
    [visibleCompanies, activeCompanyId]
  );

  const companyThirdParties = useMemo(
    () =>
      activeCompany
        ? thirdParties.filter((t) => t.companyId === activeCompany.id)
        : [],
    [thirdParties, activeCompany]
  );

  const companyProducts = useMemo(
    () =>
      activeCompany
        ? commercialProducts.filter((p) => p.companyId === activeCompany.id)
        : [],
    [commercialProducts, activeCompany]
  );

  const companyPOs = useMemo(
    () =>
      activeCompany
        ? purchaseOrders.filter((po) => po.companyId === activeCompany.id)
        : [],
    [purchaseOrders, activeCompany]
  );

  const companyQuotes = useMemo(
    () =>
      activeCompany
        ? salesQuotes.filter((q) => q.companyId === activeCompany.id)
        : [],
    [salesQuotes, activeCompany]
  );

  const companyInvoices = useMemo(
    () =>
      activeCompany
        ? salesInvoices.filter((i) => i.companyId === activeCompany.id)
        : [],
    [salesInvoices, activeCompany]
  );

  const companyGuides = useMemo(
    () =>
      activeCompany
        ? dispatchGuides.filter((g) => g.companyId === activeCompany.id)
        : [],
    [dispatchGuides, activeCompany]
  );

  const companyManualEntries = useMemo(
    () =>
      activeCompany
        ? manualJournalEntries.filter((e) => e.companyId === activeCompany.id)
        : [],
    [manualJournalEntries, activeCompany]
  );

  const handleSaveCompany = (company: SimulatedCompany) => {
    const scopedCompany: SimulatedCompany =
      session && session.role !== 'docente_admin'
        ? { ...company, createdByCourse: session.courseSection }
        : company;
    setCompanies((prev) => {
      const exists = prev.some((c) => c.id === scopedCompany.id);
      if (exists) {
        return prev.map((c) =>
          c.id === scopedCompany.id ? scopedCompany : c
        );
      }
      return [scopedCompany, ...prev];
    });
    handleSelectActiveCompany(scopedCompany.id);
  };

  const handleDeleteCompany = (companyId: string) => {
    setCompanies((prev) => prev.filter((c) => c.id !== companyId));
    setThirdParties((prev) => prev.filter((t) => t.companyId !== companyId));
    setCommercialProducts((prev) =>
      prev.filter((p) => p.companyId !== companyId)
    );
    setPurchaseOrders((prev) =>
      prev.filter((po) => po.companyId !== companyId)
    );
    setSalesQuotes((prev) => prev.filter((q) => q.companyId !== companyId));
    setSalesInvoices((prev) => prev.filter((i) => i.companyId !== companyId));
    setDispatchGuides((prev) => prev.filter((g) => g.companyId !== companyId));
    setManualJournalEntries((prev) =>
      prev.filter((e) => e.companyId !== companyId)
    );
    setActiveCompanyByRole((prev) => ({
      '3ro_medio': prev['3ro_medio'] === companyId ? null : prev['3ro_medio'],
      '4to_medio': prev['4to_medio'] === companyId ? null : prev['4to_medio'],
      docente_admin:
        prev.docente_admin === companyId ? null : prev.docente_admin,
    }));
  };

  const handleSaveThirdParty = (record: ThirdPartyRecord) => {
    setThirdParties((prev) => {
      const exists = prev.some((t) => t.id === record.id);
      if (exists) {
        return prev.map((t) => (t.id === record.id ? record : t));
      }
      return [record, ...prev];
    });
  };

  const handleDeleteThirdParty = (id: string) => {
    setThirdParties((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSaveProduct = (product: CommercialProduct) => {
    setCommercialProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
  };

  const handleDeleteProduct = (id: string) => {
    setCommercialProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const addStockFromPO = (po: PurchaseOrder) => {
    const qtyByProd = new Map<string, number>();
    po.items.forEach((it) => {
      qtyByProd.set(
        it.productId,
        (qtyByProd.get(it.productId) ?? 0) + it.quantity
      );
    });
    setCommercialProducts((prev) =>
      prev.map((p) => {
        const added = qtyByProd.get(p.id);
        return added ? { ...p, stock: p.stock + added } : p;
      })
    );
  };

  const handleSavePurchaseOrder = (po: PurchaseOrder) => {
    const existing = purchaseOrders.find((item) => item.id === po.id);
    const newlyReceived =
      po.status === 'Recibida Completa' &&
      existing?.status !== 'Recibida Completa';

    setPurchaseOrders((prev) => {
      if (existing) {
        return prev.map((p) => (p.id === po.id ? po : p));
      }
      return [po, ...prev];
    });

    if (newlyReceived) {
      addStockFromPO(po);
    }
  };

  const handleReceivePurchaseOrder = (poId: string) => {
    const target = purchaseOrders.find((p) => p.id === poId);
    if (!target || target.status === 'Recibida Completa') return;
    setPurchaseOrders((prev) =>
      prev.map((p) =>
        p.id === poId ? { ...p, status: 'Recibida Completa' } : p
      )
    );
    addStockFromPO(target);
  };

  const handlePayPurchaseOrder = (
    poId: string,
    paymentDate: string,
    paymentMethod: string
  ) => {
    setPurchaseOrders((prev) =>
      prev.map((p) =>
        p.id === poId
          ? { ...p, paymentStatus: 'Pagada', paymentDate, paymentMethod }
          : p
      )
    );
  };

  const handleDeletePurchaseOrder = (poId: string) => {
    setPurchaseOrders((prev) => prev.filter((p) => p.id !== poId));
  };

  const handleSaveQuote = (quote: SalesQuote) => {
    setSalesQuotes((prev) => {
      const exists = prev.some((q) => q.id === quote.id);
      if (exists) {
        return prev.map((q) => (q.id === quote.id ? quote : q));
      }
      return [quote, ...prev];
    });
  };

  const handleDeleteQuote = (id: string) => {
    setSalesQuotes((prev) => prev.filter((q) => q.id !== id));
  };

  const issueInvoiceFromItems = (
    companyId: string,
    clientId: string,
    clientName: string,
    clientRut: string,
    date: string,
    lineItems: CommercialLineItem[],
    quoteId?: string
  ): { ok: boolean; error?: string; invoiceId?: string } => {
    const neededByProduct = new Map<string, number>();
    for (const item of lineItems) {
      neededByProduct.set(
        item.productId,
        (neededByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    for (const [prodId, neededQty] of neededByProduct.entries()) {
      const prod = commercialProducts.find((p) => p.id === prodId);
      if (!prod) {
        return {
          ok: false,
          error: 'Uno de los productos ya no existe en el catálogo.',
        };
      }
      if (prod.stock < neededQty) {
        return {
          ok: false,
          error: `Stock insuficiente para "${prod.name}" (disponible: ${prod.stock}, solicitado: ${neededQty}). Registra una Orden de Compra o ajusta el stock primero.`,
        };
      }
    }

    let cogs = 0;
    for (const item of lineItems) {
      const prod = commercialProducts.find((p) => p.id === item.productId);
      if (prod) {
        cogs += prod.initialCost * item.quantity;
      }
    }

    const netTotal = lineItems.reduce((s, it) => s + it.subtotal, 0);
    const ivaAmount = Math.round(netTotal * IVA_RATE);
    const total = netTotal + ivaAmount;
    const invoiceId = `fac-${Date.now()}`;

    const invoice: SalesInvoice = {
      id: invoiceId,
      companyId,
      invoiceNumber: generateDocumentCode('FAC'),
      quoteId,
      clientId,
      clientName,
      clientRut,
      date,
      status: 'Pendiente',
      items: lineItems,
      netTotal,
      ivaAmount,
      total,
      costOfGoodsSold: cogs,
      createdAt: new Date().toISOString(),
    };

    // Descontar stock
    setCommercialProducts((prev) =>
      prev.map((p) => {
        const deducted = neededByProduct.get(p.id);
        return deducted ? { ...p, stock: Math.max(0, p.stock - deducted) } : p;
      })
    );

    setSalesInvoices((prev) => [invoice, ...prev]);
    return { ok: true, invoiceId };
  };

  const handleConvertQuoteToInvoice = (
    quoteId: string
  ): { ok: boolean; error?: string } => {
    const quote = salesQuotes.find((q) => q.id === quoteId);
    if (!quote) return { ok: false, error: 'Cotización no encontrada.' };
    if (quote.status === 'Facturada') {
      return { ok: false, error: 'Esta cotización ya fue facturada.' };
    }

    const res = issueInvoiceFromItems(
      quote.companyId,
      quote.clientId,
      quote.clientName,
      quote.clientRut,
      new Date().toISOString().slice(0, 10),
      quote.items,
      quote.id
    );

    if (res.ok && res.invoiceId) {
      setSalesQuotes((prev) =>
        prev.map((q) =>
          q.id === quote.id
            ? { ...q, status: 'Facturada', linkedInvoiceId: res.invoiceId }
            : q
        )
      );
    }

    return res;
  };

  const handleCreateDirectInvoice = (
    client: ThirdPartyRecord,
    date: string,
    items: CommercialLineItem[]
  ): { ok: boolean; error?: string } => {
    if (!activeCompany) {
      return { ok: false, error: 'No hay empresa seleccionada.' };
    }
    return issueInvoiceFromItems(
      activeCompany.id,
      client.id,
      client.name,
      client.rut,
      date,
      items
    );
  };

  const handlePayInvoice = (
    invoiceId: string,
    paymentDate: string,
    paymentMethod: string
  ) => {
    setSalesInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: 'Pagada', paymentDate, paymentMethod }
          : inv
      )
    );
  };

  const handleDeleteInvoice = (invoiceId: string) => {
    setSalesInvoices((prev) => prev.filter((inv) => inv.id !== invoiceId));
  };

  const handleCreateDispatchGuide = (
    invoice: SalesInvoice,
    dispatchDate: string,
    warehouse: string,
    driverOrTransport: string
  ) => {
    const guide: DispatchGuide = {
      id: `gd-${Date.now()}`,
      companyId: invoice.companyId,
      guideNumber: generateDocumentCode('GD'),
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
      clientId: invoice.clientId,
      clientName: invoice.clientName,
      dispatchDate,
      warehouse,
      driverOrTransport,
      itemsCount: invoice.items.reduce((s, it) => s + it.quantity, 0),
      createdAt: new Date().toISOString(),
    };
    setDispatchGuides((prev) => [guide, ...prev]);
    setSalesInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoice.id ? { ...inv, dispatchGuideId: guide.id } : inv
      )
    );
  };

  const handleUpdateDispatchGuide = (updated: DispatchGuide) => {
    setDispatchGuides((prev) =>
      prev.map((g) => (g.id === updated.id ? updated : g))
    );
  };

  const handleDeleteDispatchGuide = (guideId: string) => {
    setDispatchGuides((prev) => prev.filter((g) => g.id !== guideId));
  };

  const handleAddManualJournalEntry = (entry: JournalEntry) => {
    setManualJournalEntries((prev) => [entry, ...prev]);
  };

  if (!session) {
    return (
      <LoginPortal
        accessKeys={accessKeys}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#09121E] text-slate-900 dark:text-slate-100 flex transition-colors">
      <Sidebar
        session={session}
        activeSection={activeSection}
        activeCompanyName={activeCompany?.tradeName}
        onSelectSection={setActiveSection}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar del Workspace */}
        <header className="sticky top-0 z-30 bg-white dark:bg-[#0D1A2B] border-b border-slate-200 dark:border-slate-800 px-6 py-3.5 flex items-center justify-between gap-6 transition-colors">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
              aria-label="Abrir menú lateral"
            >
              <Menu className="w-5 h-5" />
            </button>

            <SpecialtyLogo size={32} />

            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 min-w-0"
            >
              <span className="hidden sm:inline truncate">
                Liceo Javiera Carrera
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="hidden md:inline truncate">
                Administración y RR.HH.
              </span>
              <span className="hidden md:inline" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-[#0D243C] dark:text-white truncate">
                {SECTION_TITLES[activeSection]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Cambiar a modo claro'
                  : 'Cambiar a modo oscuro'
              }
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F5B800]" />
                  <span className="hidden sm:inline">Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0D243C]" />
                  <span className="hidden sm:inline">Oscuro</span>
                </>
              )}
            </button>

            {session.role === 'docente_admin' && (
              <button
                type="button"
                onClick={() => setNewProjectModalOpen(true)}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo Proyecto</span>
              </button>
            )}
          </div>
        </header>

        {/* Área de Trabajo Principal */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 py-8">
          {activeSection === 'resumen' && (
            <OverviewView
              session={session}
              projects={projects}
              milestones={milestones}
              modules={modules}
              onNavigate={setActiveSection}
              onOpenNewProject={() => setNewProjectModalOpen(true)}
              onSelectProject={handleOpenProjectFromElsewhere}
            />
          )}

          {activeSection === 'rrhh_trabajadores' && (
            <WorkersBaseView
              session={session}
              workers={visibleWorkers}
              onSaveWorker={handleSaveWorker}
              onDeleteWorker={handleDeleteWorker}
              onOpenWorkerFile={handleOpenWorkerFile}
            />
          )}

          {activeSection === 'rrhh_contratos' && (
            <ContractsView
              workers={visibleWorkers}
              contracts={visibleContracts}
              companies={visibleCompanies}
              activeCompanyId={activeCompanyId}
              onSaveContract={handleSaveContract}
              onDeleteContract={handleDeleteContract}
              onGoToWorkers={() => setActiveSection('rrhh_trabajadores')}
            />
          )}

          {activeSection === 'rrhh_remuneraciones' && (
            <PayrollView
              workers={visibleWorkers}
              contracts={visibleContracts}
              payrolls={visiblePayrolls}
              companies={visibleCompanies}
              activeCompanyId={activeCompanyId}
              onSavePayroll={handleSavePayroll}
              onDeletePayroll={handleDeletePayroll}
              onGoToWorkers={() => setActiveSection('rrhh_trabajadores')}
            />
          )}

          {activeSection === 'rrhh_finiquitos' && (
            <SettlementView
              workers={visibleWorkers}
              settlements={visibleSettlements}
              onConfirmSettlement={handleConfirmSettlement}
              onDeleteSettlement={handleDeleteSettlement}
              onGoToWorkers={() => setActiveSection('rrhh_trabajadores')}
            />
          )}

          {activeSection === 'rrhh_ficha' && (
            <WorkerFileView
              session={session}
              workers={visibleWorkers}
              contracts={visibleContracts}
              payrolls={visiblePayrolls}
              settlements={visibleSettlements}
              companies={visibleCompanies}
              activeCompanyId={activeCompanyId}
              selectedWorkerId={selectedWorkerId}
              onSelectWorker={setSelectedWorkerId}
              onUpdateWorker={handleSaveWorker}
              onGoToWorkers={() => setActiveSection('rrhh_trabajadores')}
            />
          )}

          {activeSection === 'gc_empresas' && (
            <CompaniesView
              session={session}
              companies={visibleCompanies}
              activeCompanyId={activeCompanyId}
              onSelectCompany={handleSelectActiveCompany}
              onSaveCompany={handleSaveCompany}
              onDeleteCompany={handleDeleteCompany}
              onContinueToThirdParties={() => setActiveSection('gc_terceros')}
            />
          )}

          {activeSection === 'gc_terceros' && (
            <ThirdPartiesView
              activeCompany={activeCompany}
              thirdParties={companyThirdParties}
              onSaveThirdParty={handleSaveThirdParty}
              onDeleteThirdParty={handleDeleteThirdParty}
              onGoToCompanies={() => setActiveSection('gc_empresas')}
            />
          )}

          {activeSection === 'gc_productos' && (
            <ProductsCatalogView
              activeCompany={activeCompany}
              products={companyProducts}
              onSaveProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onGoToCompanies={() => setActiveSection('gc_empresas')}
            />
          )}

          {(activeSection === 'gc_compras_oc' ||
            activeSection === 'gc_compras_pagar') && (
            <PurchasesView
              mode={activeSection === 'gc_compras_oc' ? 'oc' : 'pagar'}
              activeCompany={activeCompany}
              thirdParties={companyThirdParties}
              products={companyProducts}
              purchaseOrders={companyPOs}
              onSavePurchaseOrder={handleSavePurchaseOrder}
              onReceivePurchaseOrder={handleReceivePurchaseOrder}
              onPayPurchaseOrder={handlePayPurchaseOrder}
              onDeletePurchaseOrder={handleDeletePurchaseOrder}
              onGoToCompanies={() => setActiveSection('gc_empresas')}
              onGoToThirdParties={() => setActiveSection('gc_terceros')}
              onGoToProducts={() => setActiveSection('gc_productos')}
            />
          )}

          {(activeSection === 'gc_ventas_cotizaciones' ||
            activeSection === 'gc_ventas_facturas' ||
            activeSection === 'gc_ventas_guias') && (
            <SalesView
              mode={
                activeSection === 'gc_ventas_cotizaciones'
                  ? 'cotizaciones'
                  : activeSection === 'gc_ventas_facturas'
                    ? 'facturas'
                    : 'guias'
              }
              activeCompany={activeCompany}
              thirdParties={companyThirdParties}
              products={companyProducts}
              quotes={companyQuotes}
              invoices={companyInvoices}
              guides={companyGuides}
              onSaveQuote={handleSaveQuote}
              onDeleteQuote={handleDeleteQuote}
              onConvertQuoteToInvoice={handleConvertQuoteToInvoice}
              onCreateDirectInvoice={handleCreateDirectInvoice}
              onPayInvoice={handlePayInvoice}
              onDeleteInvoice={handleDeleteInvoice}
              onCreateDispatchGuide={handleCreateDispatchGuide}
              onUpdateDispatchGuide={handleUpdateDispatchGuide}
              onDeleteDispatchGuide={handleDeleteDispatchGuide}
              onGoToCompanies={() => setActiveSection('gc_empresas')}
              onGoToThirdParties={() => setActiveSection('gc_terceros')}
              onGoToProducts={() => setActiveSection('gc_productos')}
            />
          )}

          {activeSection === 'gc_contabilidad' && (
            <AccountingReportsView
              activeCompany={activeCompany}
              products={companyProducts}
              purchaseOrders={companyPOs}
              invoices={companyInvoices}
              manualEntries={companyManualEntries}
              onAddManualEntry={handleAddManualJournalEntry}
              onGoToCompanies={() => setActiveSection('gc_empresas')}
            />
          )}

          {activeSection === 'proyectos' && (
            <ProjectsView
              session={session}
              projects={projects}
              modules={modules}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              onOpenNewProject={() => setNewProjectModalOpen(true)}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}

          {activeSection === 'cronograma' && (
            <ScheduleView
              session={session}
              milestones={milestones}
              onToggleMilestone={handleToggleMilestone}
              onAddMilestone={handleAddMilestone}
              onDeleteMilestone={handleDeleteMilestone}
            />
          )}

          {activeSection === 'repositorio' && (
            <DocumentsView
              session={session}
              templates={templates}
              onSaveTemplate={handleSaveTemplate}
              onDeleteTemplate={handleDeleteTemplate}
            />
          )}

          {activeSection === 'modulos' && (
            <ModulesLabView
              session={session}
              modules={modules}
              onToggleModule={handleToggleModule}
              onUpdateModuleNotes={handleUpdateModuleNotes}
              onSaveModule={handleSaveModule}
              onDeleteModule={handleDeleteModule}
            />
          )}

          {activeSection === 'docentes' && session.role === 'docente_admin' && (
            <AdminDocenteView
              session={session}
              projects={projects}
              modules={modules}
              accessKeys={accessKeys}
              onUpdateAccessKeys={setAccessKeys}
              onSelectProject={handleOpenProjectFromElsewhere}
              onResetWorkspaceData={handleResetWorkspaceData}
            />
          )}
        </main>

        {/* Pie de página institucional */}
        <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1A2B] py-4 px-6 text-center text-xs text-slate-600 dark:text-slate-400 transition-colors">
          Aplicación creada por Psicólogo PIE Diego Veas Álvarez · Uso
          formativo técnico-profesional
        </footer>
      </div>

      {session.role === 'docente_admin' && (
        <NewProjectModal
          open={newProjectModalOpen}
          session={session}
          modules={modules}
          onClose={() => setNewProjectModalOpen(false)}
          onCreate={handleCreateProject}
        />
      )}
    </div>
  );
}
