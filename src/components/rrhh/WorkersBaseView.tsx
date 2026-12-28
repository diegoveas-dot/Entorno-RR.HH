import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  User,
  Users,
  XCircle,
} from 'lucide-react';
import { formatCLP } from '../../data/hrCatalogData';
import {
  EmployeeStatus,
  ProcessStatus,
  UserSession,
  WorkerRecord,
} from '../../types/workspace';
import { WorkerFormModal } from './WorkerFormModal';

interface WorkersBaseViewProps {
  session: UserSession;
  workers: WorkerRecord[];
  onSaveWorker: (worker: WorkerRecord) => void;
  onDeleteWorker: (id: string) => void;
  onOpenWorkerFile: (workerId: string) => void;
}

export const WorkersBaseView: React.FC<WorkersBaseViewProps> = ({
  session,
  workers,
  onSaveWorker,
  onDeleteWorker,
  onOpenWorkerFile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [processFilter, setProcessFilter] = useState<'Todos' | ProcessStatus>(
    'Todos'
  );
  const [statusFilter, setStatusFilter] = useState<'Todos' | EmployeeStatus>(
    'Todos'
  );
  const [deptFilter, setDeptFilter] = useState('Todos');
  const [courseFilter, setCourseFilter] = useState('Todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingWorker, setEditingWorker] = useState<WorkerRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isDocente = session.role === 'docente_admin';

  const departments = useMemo(() => {
    const set = new Set<string>();
    workers.forEach((w) => {
      if (w.department) set.add(w.department);
    });
    return Array.from(set).sort();
  }, [workers]);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workers.filter((w) => {
      const matchQ =
        !q ||
        w.fullName.toLowerCase().includes(q) ||
        w.email.toLowerCase().includes(q) ||
        w.jobTitle.toLowerCase().includes(q) ||
        w.rut.toLowerCase().includes(q);
      const matchProcess =
        processFilter === 'Todos' || w.processStatus === processFilter;
      const matchStatus =
        statusFilter === 'Todos' || w.employeeStatus === statusFilter;
      const matchDept =
        deptFilter === 'Todos' || w.department === deptFilter;
      const matchCourse =
        !isDocente ||
        courseFilter === 'Todos' ||
        w.createdByCourse === courseFilter;
      return (
        matchQ && matchProcess && matchStatus && matchDept && matchCourse
      );
    });
  }, [
    workers,
    searchQuery,
    processFilter,
    statusFilter,
    deptFilter,
    isDocente,
    courseFilter,
  ]);

  const totalCount = workers.length;
  const pendingCount = workers.filter(
    (w) => w.processStatus === 'Pendiente'
  ).length;
  const approvedCount = workers.filter(
    (w) => w.processStatus === 'Aprobado'
  ).length;
  const rejectedCount = workers.filter(
    (w) => w.processStatus === 'Rechazado'
  ).length;

  const handleOpenAdd = () => {
    setEditingWorker(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (worker: WorkerRecord) => {
    setEditingWorker(worker);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
            Base de Trabajadores
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Gestión integral del personal de la empresa ({totalCount}{' '}
            {totalCount === 1 ? 'persona' : 'personas'})
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Persona</span>
        </button>
      </section>

      {/* 4 Tarjetas KPI */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Users className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span>Total Personas</span>
          </div>
          <p className="font-display text-3xl font-bold text-[#0D243C] dark:text-white mt-2 tabular-nums">
            {totalCount}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Pendientes</span>
          </div>
          <p className="font-display text-3xl font-bold text-amber-600 dark:text-amber-400 mt-2 tabular-nums">
            {pendingCount}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Aprobados</span>
          </div>
          <p className="font-display text-3xl font-bold text-emerald-600 dark:text-emerald-400 mt-2 tabular-nums">
            {approvedCount}
          </p>
        </div>

        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span>Rechazados</span>
          </div>
          <p className="font-display text-3xl font-bold text-red-600 dark:text-red-400 mt-2 tabular-nums">
            {rejectedCount}
          </p>
        </div>
      </section>

      {/* Filtros de búsqueda */}
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por nombre, correo, cargo o RUT..."
            className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
          />
        </div>

        <div
          className={`md:col-span-7 grid grid-cols-1 ${
            isDocente ? 'sm:grid-cols-4' : 'sm:grid-cols-3'
          } gap-3`}
        >
          <select
            aria-label="Filtrar por estado del proceso"
            value={processFilter}
            onChange={(e) =>
              setProcessFilter(e.target.value as 'Todos' | ProcessStatus)
            }
            className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="Todos">Estado del proceso: Todos</option>
            <option value="Pendiente">Pendiente</option>
            <option value="Aprobado">Aprobado</option>
            <option value="Rechazado">Rechazado</option>
          </select>

          <select
            aria-label="Filtrar por estado del empleado"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'Todos' | EmployeeStatus)
            }
            className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="Todos">Estado empleado: Todos</option>
            <option value="Activo">Activo</option>
            <option value="Inactivo">Inactivo</option>
            <option value="Finiquitado">Finiquitado</option>
          </select>

          <select
            aria-label="Filtrar por departamento"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-medium text-slate-800 dark:text-slate-200"
          >
            <option value="Todos">Departamento: Todos</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          {isDocente && (
            <select
              aria-label="Filtrar trabajadores por curso"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="Todos">Curso: Todos</option>
              <option value="3° Medio C">3° Medio C</option>
              <option value="4° Medio C">4° Medio C</option>
              <option value="Coordinación Docente">Coordinación Docente</option>
            </select>
          )}
        </div>
      </section>

      {/* Tabla de Trabajadores */}
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {workers.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-10 h-10 text-slate-400 mx-auto" />
            <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white mt-3">
              Aún no hay trabajadores registrados
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
              Comience agregando la primera persona para gestionar su ficha,
              generar contratos, calcular remuneraciones o tramitar finiquitos.
            </p>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="mt-5 inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Primera Persona</span>
            </button>
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No se encontraron personas con los filtros aplicados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3.5 px-5">PERSONA</th>
                  <th className="py-3.5 px-4">CARGO</th>
                  <th className="py-3.5 px-4">DEPARTAMENTO</th>
                  <th className="py-3.5 px-4">ESTADO PROCESO</th>
                  <th className="py-3.5 px-4">ESTADO</th>
                  <th className="py-3.5 px-4">FECHA INGRESO</th>
                  <th className="py-3.5 px-4 text-right">SALARIO</th>
                  <th className="py-3.5 px-5 text-right">ACCIONES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {filteredWorkers.map((worker) => (
                  <tr
                    key={worker.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-full bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center shrink-0">
                          <User className="w-4 h-4 text-sky-700 dark:text-sky-300" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 dark:text-white truncate">
                            {worker.fullName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {worker.email} ·{' '}
                            <span className="font-mono">{worker.rut}</span>
                            {isDocente && worker.createdByCourse
                              ? ` · ${worker.createdByCourse}`
                              : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">
                      {worker.jobTitle}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{worker.department}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {worker.processStatus === 'Aprobado' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Aprobado</span>
                        </span>
                      ) : worker.processStatus === 'Rechazado' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-400">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Rechazado</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Pendiente</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          worker.employeeStatus === 'Activo'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : worker.employeeStatus === 'Finiquitado'
                              ? 'text-red-700 dark:text-red-400'
                              : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {worker.employeeStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {worker.hireDate ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{worker.hireDate}</span>
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {formatCLP(worker.baseSalary)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenWorkerFile(worker.id)}
                          title="Ver Ficha de Trabajador"
                          aria-label={`Ver ficha de ${worker.fullName}`}
                          className="p-2 rounded-lg text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(worker)}
                          title="Editar Persona"
                          aria-label={`Editar a ${worker.fullName}`}
                          className="p-2 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {confirmDeleteId === worker.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteWorker(worker.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-1 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700 cursor-pointer"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(worker.id)}
                            title="Eliminar Persona"
                            aria-label={`Eliminar a ${worker.fullName}`}
                            className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 cursor-pointer"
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

      <WorkerFormModal
        open={modalOpen}
        session={session}
        editingWorker={editingWorker}
        onClose={() => setModalOpen(false)}
        onSave={onSaveWorker}
      />
    </div>
  );
};
