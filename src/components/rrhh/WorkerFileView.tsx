import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AFP_OPTIONS,
  HEALTH_OPTIONS,
  formatCLP,
} from '../../data/hrCatalogData';
import {
  ContractRecord,
  EmployeeStatus,
  PayrollRecord,
  ProcessStatus,
  SettlementRecord,
  SimulatedCompany,
  UserSession,
  WorkerAnnotation,
  WorkerRecord,
} from '../../types/workspace';
import { generatePayrollPdf } from '../../utils/payrollPdfGenerator';

interface WorkerFileViewProps {
  session: UserSession;
  workers: WorkerRecord[];
  contracts: ContractRecord[];
  payrolls: PayrollRecord[];
  settlements: SettlementRecord[];
  companies?: SimulatedCompany[];
  activeCompanyId?: string | null;
  selectedWorkerId: string | null;
  onSelectWorker: (id: string) => void;
  onUpdateWorker: (updated: WorkerRecord) => void;
  onGoToWorkers: () => void;
}

type DossierTab =
  | 'Personal'
  | 'Laboral'
  | 'Salud'
  | 'Estilo Vida'
  | 'Historial'
  | 'Anotaciones';

const TABS: DossierTab[] = [
  'Personal',
  'Laboral',
  'Salud',
  'Estilo Vida',
  'Historial',
  'Anotaciones',
];

export const WorkerFileView: React.FC<WorkerFileViewProps> = ({
  session,
  workers,
  contracts,
  payrolls,
  settlements,
  companies = [],
  activeCompanyId = null,
  selectedWorkerId,
  onSelectWorker,
  onUpdateWorker,
  onGoToWorkers,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<DossierTab>('Personal');

  // Edit modes
  const [editingSection, setEditingSection] = useState<DossierTab | null>(null);

  // Personal form draft
  const [personalDraft, setPersonalDraft] = useState({
    email: '',
    birthDate: '',
    nationality: '',
    maritalStatus: '',
    gender: '',
    phone: '',
    address: '',
  });

  // Emergency contact modal/inline
  const [addingContact, setAddingContact] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactRelation, setContactRelation] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Laboral draft
  const [laboralDraft, setLaboralDraft] = useState({
    jobTitle: '',
    department: '',
    hireDate: '',
    baseSalary: '',
    afp: 'AFP Modelo',
    healthSystem: 'FONASA',
    processStatus: 'Pendiente' as ProcessStatus,
    employeeStatus: 'Inactivo' as EmployeeStatus,
  });

  // Salud draft
  const [healthDraft, setHealthDraft] = useState({
    bloodType: '',
    allergies: '',
    medicalConditions: '',
    mutual: '',
  });

  // Estilo vida draft
  const [lifestyleDraft, setLifestyleDraft] = useState({
    shirtSize: '',
    shoeSize: '',
    commuteMode: '',
    interests: '',
  });

  // Anotación form
  const [annType, setAnnType] =
    useState<WorkerAnnotation['type']>('Reconocimiento');
  const [annTitle, setAnnTitle] = useState('');
  const [annDetail, setAnnDetail] = useState('');

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workers.filter(
      (w) =>
        !q ||
        w.fullName.toLowerCase().includes(q) ||
        w.jobTitle.toLowerCase().includes(q) ||
        w.rut.toLowerCase().includes(q)
    );
  }, [workers, searchQuery]);

  const activeWorker = useMemo(() => {
    if (selectedWorkerId) {
      const found = workers.find((w) => w.id === selectedWorkerId);
      if (found) return found;
    }
    return filteredWorkers[0] || workers[0] || null;
  }, [workers, filteredWorkers, selectedWorkerId]);

  const startEditing = (tab: DossierTab, w: WorkerRecord) => {
    setEditingSection(tab);
    if (tab === 'Personal') {
      setPersonalDraft({
        email: w.email,
        birthDate: w.birthDate || '',
        nationality: w.nationality || '',
        maritalStatus: w.maritalStatus || '',
        gender: w.gender,
        phone: w.phone,
        address: w.address,
      });
    } else if (tab === 'Laboral') {
      setLaboralDraft({
        jobTitle: w.jobTitle,
        department: w.department,
        hireDate: w.hireDate || '',
        baseSalary: w.baseSalary ? String(w.baseSalary) : '',
        afp: w.afp || 'AFP Modelo',
        healthSystem: w.healthSystem || 'FONASA',
        processStatus: w.processStatus,
        employeeStatus: w.employeeStatus,
      });
    } else if (tab === 'Salud') {
      setHealthDraft({
        bloodType: w.healthInfo?.bloodType || '',
        allergies: w.healthInfo?.allergies || '',
        medicalConditions: w.healthInfo?.medicalConditions || '',
        mutual: w.healthInfo?.mutual || '',
      });
    } else if (tab === 'Estilo Vida') {
      setLifestyleDraft({
        shirtSize: w.lifestyleInfo?.shirtSize || '',
        shoeSize: w.lifestyleInfo?.shoeSize || '',
        commuteMode: w.lifestyleInfo?.commuteMode || '',
        interests: w.lifestyleInfo?.interests || '',
      });
    }
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker) return;
    onUpdateWorker({
      ...activeWorker,
      email: personalDraft.email.trim() || activeWorker.email,
      birthDate: personalDraft.birthDate || undefined,
      nationality: personalDraft.nationality.trim() || undefined,
      maritalStatus: personalDraft.maritalStatus.trim() || undefined,
      gender: personalDraft.gender || activeWorker.gender,
      phone: personalDraft.phone.trim() || activeWorker.phone,
      address: personalDraft.address.trim() || activeWorker.address,
    });
    setEditingSection(null);
  };

  const handleAddEmergencyContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker || !contactName.trim() || !contactPhone.trim()) return;
    onUpdateWorker({
      ...activeWorker,
      emergencyContacts: [
        ...activeWorker.emergencyContacts,
        {
          id: `ec-${Date.now()}`,
          name: contactName.trim(),
          relationship: contactRelation.trim() || 'Familiar / Cercano',
          phone: contactPhone.trim(),
        },
      ],
    });
    setContactName('');
    setContactRelation('');
    setContactPhone('');
    setAddingContact(false);
  };

  const handleDeleteEmergencyContact = (contactId: string) => {
    if (!activeWorker) return;
    onUpdateWorker({
      ...activeWorker,
      emergencyContacts: activeWorker.emergencyContacts.filter(
        (c) => c.id !== contactId
      ),
    });
  };

  const handleSaveLaboral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker) return;
    onUpdateWorker({
      ...activeWorker,
      jobTitle: laboralDraft.jobTitle.trim() || activeWorker.jobTitle,
      department: laboralDraft.department.trim() || activeWorker.department,
      hireDate: laboralDraft.hireDate || undefined,
      baseSalary: laboralDraft.baseSalary
        ? Number(laboralDraft.baseSalary)
        : undefined,
      afp: laboralDraft.afp,
      healthSystem: laboralDraft.healthSystem,
      processStatus: laboralDraft.processStatus,
      employeeStatus: laboralDraft.employeeStatus,
    });
    setEditingSection(null);
  };

  const handleSaveHealth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker) return;
    onUpdateWorker({
      ...activeWorker,
      healthInfo: {
        bloodType: healthDraft.bloodType.trim() || undefined,
        allergies: healthDraft.allergies.trim() || undefined,
        medicalConditions: healthDraft.medicalConditions.trim() || undefined,
        mutual: healthDraft.mutual.trim() || undefined,
      },
    });
    setEditingSection(null);
  };

  const handleSaveLifestyle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker) return;
    onUpdateWorker({
      ...activeWorker,
      lifestyleInfo: {
        shirtSize: lifestyleDraft.shirtSize.trim() || undefined,
        shoeSize: lifestyleDraft.shoeSize.trim() || undefined,
        commuteMode: lifestyleDraft.commuteMode.trim() || undefined,
        interests: lifestyleDraft.interests.trim() || undefined,
      },
    });
    setEditingSection(null);
  };

  const handleAddAnnotation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWorker || !annTitle.trim() || !annDetail.trim()) return;
    const entry: WorkerAnnotation = {
      id: `ann-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      type: annType,
      title: annTitle.trim(),
      detail: annDetail.trim(),
      author: session.displayName,
    };
    onUpdateWorker({
      ...activeWorker,
      annotations: [entry, ...activeWorker.annotations],
    });
    setAnnTitle('');
    setAnnDetail('');
  };

  const handleDeleteAnnotation = (annId: string) => {
    if (!activeWorker) return;
    onUpdateWorker({
      ...activeWorker,
      annotations: activeWorker.annotations.filter((a) => a.id !== annId),
    });
  };

  const workerContracts = activeWorker
    ? contracts.filter((c) => c.workerId === activeWorker.id)
    : [];
  const workerPayrolls = activeWorker
    ? payrolls.filter((p) => p.workerId === activeWorker.id)
    : [];
  const workerSettlements = activeWorker
    ? settlements.filter((s) => s.workerId === activeWorker.id)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
          Fichas de Trabajadores
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
          Información detallada personal, laboral e histórica de empleados
        </p>
      </div>

      {workers.length === 0 ? (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <Users className="w-10 h-10 text-slate-400 mx-auto" />
          <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white mt-3">
            Sin fichas disponibles todavía
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Registre personas en Base de Trabajadores para visualizar y editar
            su ficha completa aquí.
          </p>
          <button
            type="button"
            onClick={onGoToWorkers}
            className="mt-4 inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold cursor-pointer"
          >
            Ir a Base de Trabajadores
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Lista izquierda de trabajadores */}
          <aside className="lg:col-span-4 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
              Trabajadores ({workers.length})
            </h2>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar trabajador..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>

            <div className="space-y-2 max-h-[540px] overflow-y-auto">
              {filteredWorkers.map((w) => {
                const selected = activeWorker?.id === w.id;
                const initial = w.fullName.trim()[0]?.toUpperCase() || 'T';
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      onSelectWorker(w.id);
                      setEditingSection(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center gap-3 cursor-pointer ${
                      selected
                        ? 'bg-lime-50 dark:bg-lime-950/30 border-[#65A30D]'
                        : 'bg-white dark:bg-[#0B1524] border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="w-10 h-10 rounded-full bg-[#65A30D] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
                      {initial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                        {w.fullName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {w.jobTitle}
                      </p>
                      <p
                        className={`text-[11px] font-semibold mt-0.5 ${
                          w.employeeStatus === 'Activo'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : w.employeeStatus === 'Finiquitado'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {w.employeeStatus}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Ficha derecha */}
          {activeWorker && (
            <section className="lg:col-span-8 space-y-6">
              <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
                {/* Cabecera trabajador */}
                <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                  <span className="w-14 h-14 rounded-full bg-[#65A30D] text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
                    {activeWorker.fullName.trim()[0]?.toUpperCase() || 'T'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl font-bold text-[#0D243C] dark:text-white truncate">
                      {activeWorker.fullName}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      <span>{activeWorker.jobTitle}</span>
                      <span aria-hidden="true"> · </span>
                      <span
                        className={
                          activeWorker.employeeStatus === 'Activo'
                            ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                            : activeWorker.employeeStatus === 'Finiquitado'
                              ? 'text-red-700 dark:text-red-400 font-semibold'
                              : 'font-semibold'
                        }
                      >
                        {activeWorker.employeeStatus}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono">
                        RUT: {activeWorker.rut}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Navegación por pestañas */}
                <div className="flex flex-wrap items-center gap-2">
                  {TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab);
                        setEditingSection(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        activeTab === tab
                          ? 'bg-[#65A30D] text-white'
                          : 'bg-slate-100 dark:bg-[#0B1524] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* TAB 1: PERSONAL */}
                {activeTab === 'Personal' && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                        Datos Personales
                      </h3>
                      {editingSection !== 'Personal' && (
                        <button
                          type="button"
                          onClick={() => startEditing('Personal', activeWorker)}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#65A30D] text-xs font-semibold text-[#4D7C0F] dark:text-[#A3E635] hover:bg-lime-50 dark:hover:bg-lime-950/30 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar Datos Personales</span>
                        </button>
                      )}
                    </div>

                    {editingSection === 'Personal' ? (
                      <form
                        onSubmit={handleSavePersonal}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Email
                          </label>
                          <input
                            type="email"
                            value={personalDraft.email}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                email: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Fecha de Nacimiento
                          </label>
                          <input
                            type="date"
                            value={personalDraft.birthDate}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                birthDate: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Nacionalidad
                          </label>
                          <input
                            type="text"
                            value={personalDraft.nationality}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                nationality: e.target.value,
                              }))
                            }
                            placeholder="Ej. Chilena"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Estado Civil
                          </label>
                          <select
                            value={personalDraft.maritalStatus}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                maritalStatus: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          >
                            <option value="">No especificado</option>
                            <option value="Soltero/a">Soltero/a</option>
                            <option value="Casado/a">Casado/a</option>
                            <option value="Acuerdo de Unión Civil">
                              Acuerdo de Unión Civil
                            </option>
                            <option value="Divorciado/a">Divorciado/a</option>
                            <option value="Viudo/a">Viudo/a</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Género
                          </label>
                          <select
                            value={personalDraft.gender}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                gender: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          >
                            <option value="Femenino">Femenino</option>
                            <option value="Masculino">Masculino</option>
                            <option value="Otro">Otro</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Teléfono
                          </label>
                          <input
                            type="tel"
                            value={personalDraft.phone}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                phone: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Dirección
                          </label>
                          <input
                            type="text"
                            value={personalDraft.address}
                            onChange={(e) =>
                              setPersonalDraft((p) => ({
                                ...p,
                                address: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Guardar Datos</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <FieldBox label="EMAIL" value={activeWorker.email} />
                        <FieldBox
                          label="FECHA DE NACIMIENTO"
                          value={activeWorker.birthDate || 'No especificado'}
                        />
                        <FieldBox
                          label="NACIONALIDAD"
                          value={activeWorker.nationality || 'No especificado'}
                        />
                        <FieldBox
                          label="ESTADO CIVIL"
                          value={
                            activeWorker.maritalStatus || 'No especificado'
                          }
                        />
                        <FieldBox label="GÉNERO" value={activeWorker.gender} />
                        <FieldBox
                          label="TELÉFONO"
                          value={activeWorker.phone}
                        />
                        <div className="sm:col-span-2">
                          <FieldBox
                            label="DIRECCIÓN"
                            value={activeWorker.address}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: LABORAL */}
                {activeTab === 'Laboral' && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                        Antecedentes Laborales y Previsionales
                      </h3>
                      {editingSection !== 'Laboral' && (
                        <button
                          type="button"
                          onClick={() => startEditing('Laboral', activeWorker)}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#65A30D] text-xs font-semibold text-[#4D7C0F] dark:text-[#A3E635] hover:bg-lime-50 dark:hover:bg-lime-950/30 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar Datos Laborales</span>
                        </button>
                      )}
                    </div>

                    {editingSection === 'Laboral' ? (
                      <form
                        onSubmit={handleSaveLaboral}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Cargo
                          </label>
                          <input
                            type="text"
                            value={laboralDraft.jobTitle}
                            onChange={(e) =>
                              setLaboralDraft((p) => ({
                                ...p,
                                jobTitle: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Departamento
                          </label>
                          <input
                            type="text"
                            value={laboralDraft.department}
                            onChange={(e) =>
                              setLaboralDraft((p) => ({
                                ...p,
                                department: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Fecha de Ingreso
                          </label>
                          <input
                            type="date"
                            value={laboralDraft.hireDate}
                            onChange={(e) =>
                              setLaboralDraft((p) => ({
                                ...p,
                                hireDate: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Sueldo Base (CLP)
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={laboralDraft.baseSalary}
                            onChange={(e) =>
                              setLaboralDraft((p) => ({
                                ...p,
                                baseSalary: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            AFP
                          </label>
                          <select
                            value={laboralDraft.afp}
                            onChange={(e) =>
                              setLaboralDraft((p) => ({
                                ...p,
                                afp: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          >
                            {AFP_OPTIONS.map((a) => (
                              <option key={a.name} value={a.name}>
                                {a.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Previsión de Salud
                          </label>
                          <select
                            value={laboralDraft.healthSystem}
                            onChange={(e) =>
                              setLaboralDraft((p) => ({
                                ...p,
                                healthSystem: e.target.value,
                              }))
                            }
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          >
                            {HEALTH_OPTIONS.map((h) => (
                              <option key={h.name} value={h.name}>
                                {h.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Guardar Laboral</span>
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <FieldBox label="CARGO" value={activeWorker.jobTitle} />
                        <FieldBox
                          label="DEPARTAMENTO"
                          value={activeWorker.department}
                        />
                        <FieldBox
                          label="FECHA DE INGRESO"
                          value={activeWorker.hireDate || 'Sin fecha asignada'}
                        />
                        <FieldBox
                          label="SUELDO BASE"
                          value={formatCLP(activeWorker.baseSalary)}
                        />
                        <FieldBox
                          label="AFP"
                          value={activeWorker.afp || 'No especificada'}
                        />
                        <FieldBox
                          label="SALUD"
                          value={activeWorker.healthSystem || 'No especificada'}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 3: SALUD */}
                {activeTab === 'Salud' && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                        Salud Ocupacional y Antecedentes Médicos
                      </h3>
                      {editingSection !== 'Salud' && (
                        <button
                          type="button"
                          onClick={() => startEditing('Salud', activeWorker)}
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#65A30D] text-xs font-semibold text-[#4D7C0F] dark:text-[#A3E635] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar Salud</span>
                        </button>
                      )}
                    </div>

                    {editingSection === 'Salud' ? (
                      <form
                        onSubmit={handleSaveHealth}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Grupo Sanguíneo
                          </label>
                          <input
                            type="text"
                            value={healthDraft.bloodType}
                            onChange={(e) =>
                              setHealthDraft((p) => ({
                                ...p,
                                bloodType: e.target.value,
                              }))
                            }
                            placeholder="Ej. O+"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Mutualidad / Organismo Administrador
                          </label>
                          <input
                            type="text"
                            value={healthDraft.mutual}
                            onChange={(e) =>
                              setHealthDraft((p) => ({
                                ...p,
                                mutual: e.target.value,
                              }))
                            }
                            placeholder="Ej. ACHS / Mutual de Seguridad / IST"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Alergias Conocidas
                          </label>
                          <input
                            type="text"
                            value={healthDraft.allergies}
                            onChange={(e) =>
                              setHealthDraft((p) => ({
                                ...p,
                                allergies: e.target.value,
                              }))
                            }
                            placeholder="Ninguna o especificar"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Observaciones Médicas
                          </label>
                          <input
                            type="text"
                            value={healthDraft.medicalConditions}
                            onChange={(e) =>
                              setHealthDraft((p) => ({
                                ...p,
                                medicalConditions: e.target.value,
                              }))
                            }
                            placeholder="Información relevante en caso de urgencia"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                          >
                            Guardar Salud
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <FieldBox
                          label="GRUPO SANGUÍNEO"
                          value={
                            activeWorker.healthInfo?.bloodType ||
                            'No especificado'
                          }
                        />
                        <FieldBox
                          label="MUTUALIDAD"
                          value={
                            activeWorker.healthInfo?.mutual || 'No especificado'
                          }
                        />
                        <FieldBox
                          label="ALERGIAS"
                          value={
                            activeWorker.healthInfo?.allergies ||
                            'No especificado'
                          }
                        />
                        <FieldBox
                          label="OBSERVACIONES MÉDICAS"
                          value={
                            activeWorker.healthInfo?.medicalConditions ||
                            'No especificado'
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 4: ESTILO VIDA */}
                {activeTab === 'Estilo Vida' && (
                  <div className="space-y-4 pt-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                        Equipamiento, Traslado y Perfil Complementario
                      </h3>
                      {editingSection !== 'Estilo Vida' && (
                        <button
                          type="button"
                          onClick={() =>
                            startEditing('Estilo Vida', activeWorker)
                          }
                          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#65A30D] text-xs font-semibold text-[#4D7C0F] dark:text-[#A3E635] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar Información</span>
                        </button>
                      )}
                    </div>

                    {editingSection === 'Estilo Vida' ? (
                      <form
                        onSubmit={handleSaveLifestyle}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Talla Vestuario Corporativo
                          </label>
                          <input
                            type="text"
                            value={lifestyleDraft.shirtSize}
                            onChange={(e) =>
                              setLifestyleDraft((p) => ({
                                ...p,
                                shirtSize: e.target.value,
                              }))
                            }
                            placeholder="Ej. M / L"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Número de Calzado
                          </label>
                          <input
                            type="text"
                            value={lifestyleDraft.shoeSize}
                            onChange={(e) =>
                              setLifestyleDraft((p) => ({
                                ...p,
                                shoeSize: e.target.value,
                              }))
                            }
                            placeholder="Ej. 40"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Medio de Traslado
                          </label>
                          <input
                            type="text"
                            value={lifestyleDraft.commuteMode}
                            onChange={(e) =>
                              setLifestyleDraft((p) => ({
                                ...p,
                                commuteMode: e.target.value,
                              }))
                            }
                            placeholder="Ej. Locomoción colectiva"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Intereses / Bienestar
                          </label>
                          <input
                            type="text"
                            value={lifestyleDraft.interests}
                            onChange={(e) =>
                              setLifestyleDraft((p) => ({
                                ...p,
                                interests: e.target.value,
                              }))
                            }
                            placeholder="Ej. Talleres de liderazgo, deporte"
                            className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm"
                          />
                        </div>
                        <div className="sm:col-span-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingSection(null)}
                            className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                          >
                            Guardar
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <FieldBox
                          label="TALLA VESTUARIO"
                          value={
                            activeWorker.lifestyleInfo?.shirtSize ||
                            'No especificado'
                          }
                        />
                        <FieldBox
                          label="NÚMERO CALZADO"
                          value={
                            activeWorker.lifestyleInfo?.shoeSize ||
                            'No especificado'
                          }
                        />
                        <FieldBox
                          label="TRASLADO"
                          value={
                            activeWorker.lifestyleInfo?.commuteMode ||
                            'No especificado'
                          }
                        />
                        <FieldBox
                          label="INTERESES / BIENESTAR"
                          value={
                            activeWorker.lifestyleInfo?.interests ||
                            'No especificado'
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 5: HISTORIAL */}
                {activeTab === 'Historial' && (
                  <div className="space-y-5 pt-2 text-sm">
                    <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                      Historial Contractual y de Pagos
                    </h3>

                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Contratos ({workerContracts.length})
                      </p>
                      {workerContracts.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Sin contratos emitidos aún.
                        </p>
                      ) : (
                        workerContracts.map((c) => (
                          <div
                            key={c.id}
                            className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                Contrato {c.contractType} · {c.status}
                              </p>
                              <p className="text-slate-500 font-mono">
                                Desde {c.startDate}{' '}
                                {c.endDate ? `hasta ${c.endDate}` : ''}
                              </p>
                            </div>
                            <span className="font-mono font-bold tabular-nums">
                              {formatCLP(c.salary)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Liquidaciones de Sueldo ({workerPayrolls.length})
                      </p>
                      {workerPayrolls.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          Sin liquidaciones emitidas aún.
                        </p>
                      ) : (
                        workerPayrolls.map((p) => (
                          <div
                            key={p.id}
                            className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                Liquidación {p.month} {p.year}
                              </p>
                              <p className="text-slate-500 font-mono">
                                Emitida el {p.createdAt}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-bold tabular-nums text-[#65A30D] dark:text-[#A3E635]">
                                Líquido {formatCLP(p.netSalary)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const activeC =
                                    workerContracts.find(
                                      (c) => c.status === 'Vigente'
                                    ) ??
                                    workerContracts[0] ??
                                    null;
                                  generatePayrollPdf(
                                    p,
                                    activeWorker,
                                    activeC,
                                    companies,
                                    activeCompanyId
                                  );
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 hover:bg-sky-100 font-semibold cursor-pointer"
                                title="Descargar liquidación en PDF"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>PDF</span>
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {workerSettlements.length > 0 && (
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Finiquitos ({workerSettlements.length})
                        </p>
                        {workerSettlements.map((s) => (
                          <div
                            key={s.id}
                            className="p-3 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-semibold text-red-700 dark:text-red-300">
                                Término: {s.terminationCause}
                              </p>
                              <p className="text-slate-500 font-mono">
                                Fecha término: {s.terminationDate}
                              </p>
                            </div>
                            <span className="font-mono font-bold tabular-nums">
                              {formatCLP(s.totalSettlement)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 6: ANOTACIONES */}
                {activeTab === 'Anotaciones' && (
                  <div className="space-y-5 pt-2">
                    <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                      Anotaciones y Registro de Conducta Laboral
                    </h3>

                    <form
                      onSubmit={handleAddAnnotation}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select
                          value={annType}
                          onChange={(e) =>
                            setAnnType(
                              e.target.value as WorkerAnnotation['type']
                            )
                          }
                          className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-semibold"
                        >
                          <option value="Reconocimiento">Reconocimiento</option>
                          <option value="Observación">Observación</option>
                          <option value="Amonestación">Amonestación</option>
                        </select>
                        <input
                          type="text"
                          value={annTitle}
                          onChange={(e) => setAnnTitle(e.target.value)}
                          placeholder="Título breve de la anotación..."
                          className="sm:col-span-2 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs"
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={annDetail}
                        onChange={(e) => setAnnDetail(e.target.value)}
                        placeholder="Detalle de la observación o reconocimiento..."
                        className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs"
                      />
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Registrar Anotación</span>
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2.5">
                      {activeWorker.annotations.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          No hay anotaciones registradas para este trabajador.
                        </p>
                      ) : (
                        activeWorker.annotations.map((ann) => (
                          <div
                            key={ann.id}
                            className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3"
                          >
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                <span
                                  className={`font-semibold ${
                                    ann.type === 'Reconocimiento'
                                      ? 'text-emerald-700 dark:text-emerald-400'
                                      : ann.type === 'Amonestación'
                                        ? 'text-red-700 dark:text-red-400'
                                        : 'text-amber-700 dark:text-amber-400'
                                  }`}
                                >
                                  {ann.type}
                                </span>
                                <span aria-hidden="true"> · </span>
                                <span className="font-mono">{ann.date}</span>
                                <span aria-hidden="true"> · </span>
                                <span>{ann.author}</span>
                              </p>
                              <p className="font-semibold text-sm text-slate-900 dark:text-white mt-1">
                                {ann.title}
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                                {ann.detail}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteAnnotation(ann.id)}
                              className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md cursor-pointer"
                              aria-label="Eliminar anotación"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bloque inferior: Contactos de Emergencia (visible siempre bajo la ficha) */}
              <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                    Contactos de Emergencia
                  </h3>
                  {!addingContact && (
                    <button
                      type="button"
                      onClick={() => setAddingContact(true)}
                      className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[#65A30D] text-xs font-semibold text-[#4D7C0F] dark:text-[#A3E635] hover:bg-lime-50 dark:hover:bg-lime-950/30 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agregar Contacto</span>
                    </button>
                  )}
                </div>

                {addingContact && (
                  <form
                    onSubmit={handleAddEmergencyContact}
                    className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Nombre Completo *
                      </label>
                      <input
                        type="text"
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        placeholder="Ej. Ana Pérez"
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Parentesco / Relación
                      </label>
                      <input
                        type="text"
                        value={contactRelation}
                        onChange={(e) => setContactRelation(e.target.value)}
                        placeholder="Ej. Madre / Cónyuge"
                        className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Teléfono *
                        </label>
                        <input
                          type="tel"
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="+56 9 ..."
                          className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        className="self-end h-9 px-3 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddingContact(false)}
                        className="self-end h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                        aria-label="Cancelar contacto"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                )}

                {activeWorker.emergencyContacts.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No hay contactos de emergencia registrados.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeWorker.emergencyContacts.map((ec) => (
                      <div
                        key={ec.id}
                        className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Phone className="w-4 h-4 text-[#65A30D] shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                              {ec.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {ec.relationship} ·{' '}
                              <span className="font-mono">{ec.phone}</span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteEmergencyContact(ec.id)}
                          className="p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-md cursor-pointer"
                          aria-label={`Eliminar contacto ${ec.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};

const FieldBox: React.FC<{ label: string; value: string }> = ({
  label,
  value,
}) => (
  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0B1524] px-4 py-3">
    <p className="text-[11px] font-semibold text-[#65A30D] dark:text-[#A3E635] tracking-wide">
      {label}
    </p>
    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mt-1 break-words">
      {value}
    </p>
  </div>
);
