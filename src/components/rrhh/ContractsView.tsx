import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { formatCLP } from '../../data/hrCatalogData';
import {
  ContractRecord,
  ContractStatus,
  ContractType,
  SimulatedCompany,
  WorkerRecord,
} from '../../types/workspace';

interface ContractsViewProps {
  workers: WorkerRecord[];
  contracts: ContractRecord[];
  companies?: SimulatedCompany[];
  activeCompanyId?: string | null;
  onSaveContract: (contract: ContractRecord) => void;
  onDeleteContract: (id: string) => void;
  onGoToWorkers: () => void;
}

const CONTRACT_TYPES: ContractType[] = [
  'Indefinido',
  'Plazo Fijo',
  'Part-time',
  'Por Obra o Faena',
];

const CONTRACT_STATUSES: ContractStatus[] = [
  'Vigente',
  'Vencido',
  'Finalizado',
];

export const ContractsView: React.FC<ContractsViewProps> = ({
  workers,
  contracts,
  companies = [],
  activeCompanyId = null,
  onSaveContract,
  onDeleteContract,
  onGoToWorkers,
}) => {
  const [activeTab, setActiveTab] = useState<'contratos' | 'candidatos'>(
    'contratos'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | ContractStatus>(
    'Todos'
  );
  const [typeFilter, setTypeFilter] = useState<'Todos' | ContractType>('Todos');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<ContractRecord | null>(
    null
  );
  const [previewContract, setPreviewContract] = useState<ContractRecord | null>(
    null
  );

  // Form state
  const [workerId, setWorkerId] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contractType, setContractType] = useState<ContractType>('Indefinido');
  const [workSchedule, setWorkSchedule] = useState('40 horas semanales');
  const [startDate, setStartDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [endDate, setEndDate] = useState('');
  const [salary, setSalary] = useState('500000');
  const [workplace, setWorkplace] = useState('Casa Matriz · Administración');
  const [additionalClauses, setAdditionalClauses] = useState('');
  const [status, setStatus] = useState<ContractStatus>('Vigente');
  const [formError, setFormError] = useState<string | null>(null);

  const approvedCandidates = useMemo(
    () =>
      workers.filter(
        (w) =>
          w.processStatus === 'Aprobado' && w.employeeStatus !== 'Finiquitado'
      ),
    [workers]
  );

  const filteredContracts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contracts.filter((c) => {
      const matchQ =
        !q ||
        c.workerName.toLowerCase().includes(q) ||
        c.jobTitle.toLowerCase().includes(q) ||
        c.workerRut.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'Todos' || c.status === statusFilter;
      const matchType =
        typeFilter === 'Todos' || c.contractType === typeFilter;
      return matchQ && matchStatus && matchType;
    });
  }, [contracts, searchQuery, statusFilter, typeFilter]);

  const totalContracts = contracts.length;
  const activeContracts = contracts.filter((c) => c.status === 'Vigente').length;
  const inactiveContracts = contracts.filter(
    (c) => c.status !== 'Vigente'
  ).length;
  const indefiniteContracts = contracts.filter(
    (c) => c.contractType === 'Indefinido'
  ).length;

  const openNewModal = (preselectedWorkerId?: string) => {
    setEditingContract(null);
    setFormError(null);
    const firstAvailable =
      preselectedWorkerId ||
      approvedCandidates[0]?.id ||
      workers[0]?.id ||
      '';
    setWorkerId(firstAvailable);
    const chosen = workers.find((w) => w.id === firstAvailable);
    const defaultCompany =
      (activeCompanyId
        ? companies.find((c) => c.id === activeCompanyId)
        : undefined) || companies[0];
    setCompanyId(defaultCompany ? defaultCompany.id : '');
    setCompanyName(
      defaultCompany ? defaultCompany.tradeName : 'Casa Matriz · Administración'
    );
    setContractType('Indefinido');
    setWorkSchedule('40 horas semanales');
    setStartDate(new Date().toISOString().slice(0, 10));
    setEndDate('');
    setSalary(chosen?.baseSalary ? String(chosen.baseSalary) : '500000');
    setWorkplace('Casa Matriz · Administración');
    setAdditionalClauses('');
    setStatus('Vigente');
    setModalOpen(true);
  };

  const openEditModal = (contract: ContractRecord) => {
    setEditingContract(contract);
    setFormError(null);
    setWorkerId(contract.workerId);
    const matchedComp = contract.companyId
      ? companies.find((c) => c.id === contract.companyId)
      : undefined;
    setCompanyId(matchedComp ? matchedComp.id : '');
    setCompanyName(
      matchedComp?.tradeName ||
        contract.companyName ||
        contract.workplace ||
        ''
    );
    setContractType(contract.contractType);
    setWorkSchedule(contract.workSchedule);
    setStartDate(contract.startDate);
    setEndDate(contract.endDate || '');
    setSalary(String(contract.salary));
    setWorkplace(contract.workplace);
    setAdditionalClauses(contract.additionalClauses || '');
    setStatus(contract.status);
    setModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const worker = workers.find((w) => w.id === workerId);
    if (!worker) {
      setFormError('Seleccione un trabajador registrado en la base.');
      return;
    }
    const numericSalary = Number(salary);
    if (!startDate || Number.isNaN(numericSalary) || numericSalary <= 0) {
      setFormError('Ingrese una fecha de inicio y un salario válido mayor a $0.');
      return;
    }
    if (contractType !== 'Indefinido' && !endDate) {
      setFormError(
        'Para contratos de plazo fijo, part-time u obra, especifique la fecha de término.'
      );
      return;
    }

    const matchedCompany = companyId
      ? companies.find((c) => c.id === companyId)
      : undefined;
    const resolvedCompanyName =
      matchedCompany?.tradeName ||
      companyName.trim() ||
      workplace.trim() ||
      'Casa Matriz';

    const record: ContractRecord = {
      id: editingContract ? editingContract.id : `cnt-${Date.now()}`,
      workerId: worker.id,
      workerName: worker.fullName,
      workerRut: worker.rut,
      companyId: matchedCompany?.id || undefined,
      companyName: resolvedCompanyName,
      jobTitle: worker.jobTitle,
      department: worker.department,
      contractType,
      workSchedule,
      startDate,
      endDate: contractType === 'Indefinido' ? undefined : endDate,
      salary: numericSalary,
      workplace: workplace.trim() || 'Casa Matriz',
      additionalClauses: additionalClauses.trim() || undefined,
      status,
      createdAt:
        editingContract?.createdAt || new Date().toISOString().slice(0, 10),
    };

    onSaveContract(record);
    setModalOpen(false);
    setActiveTab('contratos');
  };

  const resolveContractCompany = (c: ContractRecord) => {
    const comp = c.companyId
      ? companies.find((item) => item.id === c.companyId)
      : undefined;
    return comp?.tradeName || c.companyName || c.workplace;
  };

  const buildContractText = (c: ContractRecord) => {
    return [
      'CONTRATO INDIVIDUAL DE TRABAJO',
      '====================================================',
      '',
      `Empresa Empleadora: ${resolveContractCompany(c)}`,
      `Trabajador/a: ${c.workerName}`,
      `RUT: ${c.workerRut}`,
      `Cargo: ${c.jobTitle} (${c.department})`,
      `Tipo de Contrato: ${c.contractType}`,
      `Estado del Contrato: ${c.status}`,
      `Fecha de Inicio: ${c.startDate}`,
      `Fecha de Término: ${c.endDate || 'Duración Indefinida'}`,
      `Jornada Laboral: ${c.workSchedule}`,
      `Lugar de Prestación de Servicios: ${c.workplace}`,
      `Remuneración Base Mensual: ${formatCLP(c.salary)}`,
      '',
      c.additionalClauses
        ? `Cláusulas Adicionales:\n${c.additionalClauses}`
        : 'Cláusulas sujetas al Código del Trabajo vigente (Art. 10).',
    ].join('\n');
  };

  const handleDownloadContract = (c: ContractRecord) => {
    const blob = new Blob([buildContractText(c)], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Contrato_${c.workerName.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const header = [
      'Empleado',
      'RUT',
      'Cargo',
      'Tipo de Contrato',
      'Fecha Inicio',
      'Fecha Termino',
      'Salario',
      'Estado',
    ];
    const rows = contracts.map((c) => [
      c.workerName,
      c.workerRut,
      c.jobTitle,
      c.contractType,
      c.startDate,
      c.endDate || 'Indefinido',
      String(c.salary),
      c.status,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contratos_rrhh.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase())
      .join('');

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
            Gestión de Contratos
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Administra candidatos aprobados y contratos laborales
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={contracts.length === 0}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Exportar CSV</span>
        </button>
      </section>

      {/* Tabs Contratos / Candidatos Aprobados */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('contratos')}
          className={`inline-flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'contratos'
              ? 'border-[#65A30D] text-[#0D243C] dark:text-white'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Contratos ({totalContracts})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('candidatos')}
          className={`inline-flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === 'candidatos'
              ? 'border-[#65A30D] text-[#0D243C] dark:text-white'
              : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          <span>Candidatos Aprobados ({approvedCandidates.length})</span>
        </button>
      </div>

      {/* 4 Tarjetas KPI */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-full bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#0D243C] dark:text-white tabular-nums">
              {totalContracts}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Total Contratos
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#0D243C] dark:text-white tabular-nums">
              {activeContracts}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Contratos Activos
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-full bg-red-50 dark:bg-red-950/60 flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#0D243C] dark:text-white tabular-nums">
              {inactiveContracts}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Contratos Inactivos
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-full bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </span>
          <div>
            <p className="font-display text-2xl font-bold text-[#0D243C] dark:text-white tabular-nums">
              {indefiniteContracts}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Indefinidos
            </p>
          </div>
        </div>
      </section>

      {activeTab === 'contratos' ? (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                Lista de Contratos
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {filteredContracts.length} contratos encontrados
              </p>
            </div>

            <button
              type="button"
              onClick={() => openNewModal()}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Contrato</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por empleado, RUT o cargo..."
                className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
              />
            </div>
            <div className="md:col-span-3">
              <select
                aria-label="Filtrar por estado de contrato"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as 'Todos' | ContractStatus)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                <option value="Todos">Todos los estados</option>
                {CONTRACT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                aria-label="Filtrar por tipo de contrato"
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as 'Todos' | ContractType)
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-medium text-slate-800 dark:text-slate-200"
              >
                <option value="Todos">Todos los tipos</option>
                {CONTRACT_TYPES.map((tp) => (
                  <option key={tp} value={tp}>
                    {tp}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {contracts.length === 0 ? (
            <div className="py-10 text-center border-t border-slate-200 dark:border-slate-800">
              <p className="text-sm font-semibold text-[#0D243C] dark:text-white">
                No hay contratos registrados todavía
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {workers.length === 0
                  ? 'Primero registre trabajadores en Base de Trabajadores para poder emitir sus contratos.'
                  : 'Cree un nuevo contrato o seleccione un candidato aprobado en la pestaña superior.'}
              </p>
              {workers.length === 0 ? (
                <button
                  type="button"
                  onClick={onGoToWorkers}
                  className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold cursor-pointer"
                >
                  Ir a Base de Trabajadores
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openNewModal()}
                  className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear Primer Contrato</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-4">EMPLEADO</th>
                    <th className="py-3 px-4">TIPO DE CONTRATO</th>
                    <th className="py-3 px-4">FECHA DE INICIO</th>
                    <th className="py-3 px-4">FECHA DE TÉRMINO</th>
                    <th className="py-3 px-4 text-right">SALARIO</th>
                    <th className="py-3 px-4">ESTADO</th>
                    <th className="py-3 px-4 text-right">ACCIONES</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  {filteredContracts.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <span className="w-9 h-9 rounded-full bg-[#65A30D] text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
                            {getInitials(c.workerName)}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900 dark:text-white">
                              {c.workerName}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {c.jobTitle} ·{' '}
                              <span className="font-mono">{c.workerRut}</span>
                              {resolveContractCompany(c)
                                ? ` · ${resolveContractCompany(c)}`
                                : ''}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-sky-700 dark:text-sky-300">
                        {c.contractType}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {c.startDate}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {c.endDate || 'Indefinido'}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {formatCLP(c.salary)}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold">
                        <span
                          className={
                            c.status === 'Vigente'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : c.status === 'Vencido'
                                ? 'text-red-700 dark:text-red-400'
                                : 'text-slate-600 dark:text-slate-400'
                          }
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPreviewContract(c)}
                            title="Ver documento de contrato"
                            className="p-2 rounded-lg text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(c)}
                            title="Editar contrato"
                            className="p-2 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadContract(c)}
                            title="Descargar contrato"
                            className="p-2 rounded-lg text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteContract(c.id)}
                            title="Eliminar contrato"
                            className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
              Candidatos Aprobados Listos para Contratación
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Personas registradas con estado de proceso Aprobado en Base de
              Trabajadores.
            </p>
          </div>

          {approvedCandidates.length === 0 ? (
            <div className="py-10 text-center border-t border-slate-200 dark:border-slate-800">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No hay candidatos con estado Aprobado registrados actualmente.
              </p>
              <button
                type="button"
                onClick={onGoToWorkers}
                className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold cursor-pointer"
              >
                Ir a Base de Trabajadores
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {approvedCandidates.map((w) => {
                const existing = contracts.find(
                  (c) => c.workerId === w.id && c.status === 'Vigente'
                );
                return (
                  <div
                    key={w.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {w.fullName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-mono">{w.rut}</span> ·{' '}
                        {w.jobTitle} · {w.department}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {existing && (
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          Contrato vigente ({existing.contractType})
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => openNewModal(w.id)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Generar Contrato</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Modal Nuevo / Editar Contrato */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contract-modal-title"
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#111E31] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2
                id="contract-modal-title"
                className="font-display text-lg font-bold text-[#0D243C] dark:text-white"
              >
                {editingContract ? 'Editar Contrato' : 'Nuevo Contrato Laboral'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="cnt-worker"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Trabajador *
                </label>
                <select
                  id="cnt-worker"
                  value={workerId}
                  onChange={(e) => {
                    setWorkerId(e.target.value);
                    const found = workers.find((w) => w.id === e.target.value);
                    if (found?.baseSalary) {
                      setSalary(String(found.baseSalary));
                    }
                  }}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="">Seleccione un trabajador...</option>
                  {workers.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.fullName} · {w.rut} ({w.jobTitle})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="cnt-company"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Empresa Asociada *
                </label>
                {companies.length > 0 ? (
                  <div className="space-y-2">
                    <select
                      id="cnt-company"
                      value={companyId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setCompanyId(nextId);
                        if (nextId) {
                          const foundComp = companies.find(
                            (comp) => comp.id === nextId
                          );
                          if (foundComp) {
                            setCompanyName(foundComp.tradeName);
                          }
                        } else {
                          setCompanyName('');
                        }
                      }}
                      className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    >
                      {companies.map((comp) => (
                        <option key={comp.id} value={comp.id}>
                          {comp.tradeName} · {comp.rut}
                        </option>
                      ))}
                      <option value="">
                        Otra empresa (ingreso manual)...
                      </option>
                    </select>
                    {!companyId && (
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Escribe el nombre de la empresa empleadora..."
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                      />
                    )}
                  </div>
                ) : (
                  <input
                    id="cnt-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Ej: RetailTech Inc. o nombre de la empresa..."
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cnt-type"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Tipo de Contrato *
                  </label>
                  <select
                    id="cnt-type"
                    value={contractType}
                    onChange={(e) =>
                      setContractType(e.target.value as ContractType)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    {CONTRACT_TYPES.map((tp) => (
                      <option key={tp} value={tp}>
                        {tp}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cnt-status"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Estado del Contrato *
                  </label>
                  <select
                    id="cnt-status"
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as ContractStatus)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    {CONTRACT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="cnt-start"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Fecha de Inicio *
                  </label>
                  <input
                    id="cnt-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cnt-end"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Fecha de Término
                  </label>
                  <input
                    id="cnt-end"
                    type="date"
                    disabled={contractType === 'Indefinido'}
                    value={contractType === 'Indefinido' ? '' : endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cnt-salary"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Sueldo Base Mensual (CLP) *
                  </label>
                  <input
                    id="cnt-salary"
                    type="number"
                    min={1}
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cnt-schedule"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Jornada Laboral
                  </label>
                  <select
                    id="cnt-schedule"
                    value={workSchedule}
                    onChange={(e) => setWorkSchedule(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="40 horas semanales">40 horas semanales</option>
                    <option value="44 horas semanales">44 horas semanales</option>
                    <option value="Part-time 30 horas semanales">
                      Part-time 30 horas semanales
                    </option>
                    <option value="Part-time 20 horas semanales">
                      Part-time 20 horas semanales
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="cnt-place"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Lugar de Prestación de Servicios
                </label>
                <input
                  id="cnt-place"
                  type="text"
                  value={workplace}
                  onChange={(e) => setWorkplace(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="cnt-clauses"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Cláusulas Adicionales (Opcional)
                </label>
                <textarea
                  id="cnt-clauses"
                  rows={2}
                  value={additionalClauses}
                  onChange={(e) => setAdditionalClauses(e.target.value)}
                  placeholder="Ej. Asignación de colación y movilización mensual..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold cursor-pointer"
                >
                  {editingContract ? 'Guardar Cambios' : 'Emitir Contrato'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Vista Previa Documento de Contrato */}
      {previewContract && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-[#111E31] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                Documento de Contrato · {previewContract.workerName}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewContract(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Cerrar vista previa"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-800 rounded-lg p-5 leading-relaxed">
                {buildContractText(previewContract)}
              </pre>
              <div className="mt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handleDownloadContract(previewContract)}
                  className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Contrato</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
