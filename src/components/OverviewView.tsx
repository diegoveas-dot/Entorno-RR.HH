import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FolderKanban,
  Layers,
  Plus,
} from 'lucide-react';
import {
  HRProject,
  MilestoneItem,
  SpecialtyModuleSlot,
  UserSession,
  WorkspaceSection,
} from '../types/workspace';
import { StageTextIndicator } from './StageTextIndicator';

interface OverviewViewProps {
  session: UserSession;
  projects: HRProject[];
  milestones: MilestoneItem[];
  modules: SpecialtyModuleSlot[];
  onNavigate: (section: WorkspaceSection) => void;
  onOpenNewProject: () => void;
  onSelectProject: (projectId: string) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  session,
  projects,
  milestones,
  modules,
  onNavigate,
  onOpenNewProject,
  onSelectProject,
}) => {
  const relevantProjects =
    session.role === 'docente_admin'
      ? projects
      : projects.filter((p) =>
          session.role === '3ro_medio'
            ? p.courseLevel === '3° Medio'
            : p.courseLevel === '4° Medio'
        );

  const studentLevel: '3° Medio' | '4° Medio' | null =
    session.role === '3ro_medio'
      ? '3° Medio'
      : session.role === '4to_medio'
        ? '4° Medio'
        : null;

  const visibleModules = studentLevel
    ? modules.filter(
        (m) =>
          m.targetCourse === studentLevel || m.targetCourse === '3° y 4° Medio'
      )
    : modules;

  const inProgressCount = relevantProjects.filter(
    (p) => p.stage === 'En Ejecución' || p.stage === 'Planificación'
  ).length;
  const reviewCount = relevantProjects.filter(
    (p) => p.stage === 'Revisión Docente'
  ).length;
  const completedCount = relevantProjects.filter(
    (p) => p.stage === 'Finalizado'
  ).length;
  const activeModulesCount = visibleModules.filter((m) => m.enabled).length;

  const pendingMilestones = milestones
    .filter((m) => !m.completed)
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Encabezado de bienvenida y propósito del entorno */}
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 transition-colors">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#B47B00] dark:text-[#F5B800]">
            {session.courseSection} · Especialidad Administración mención RR.HH.
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D243C] dark:text-white mt-1.5 text-balance">
            Bienvenido al entorno de trabajo, {session.displayName}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2.5 leading-relaxed">
            Este espacio centraliza la gestión de proyectos educativos del área
            de Recursos Humanos y la arquitectura modular donde iremos
            incorporando las herramientas específicas de la especialidad.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {session.role === 'docente_admin' && (
            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-sm font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Proyecto</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onNavigate('modulos')}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-slate-800 dark:text-slate-200 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#0D243C] dark:text-[#F5B800]" />
            <span>Ver Módulos</span>
          </button>
        </div>
      </section>

      {/* Franja de métricas clave */}
      <section
        aria-label="Indicadores del entorno"
        className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 transition-colors"
      >
        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Proyectos Activos ({session.role === 'docente_admin' ? 'Total' : session.role === '3ro_medio' ? '3° Medio' : '4° Medio'})
          </p>
          <p className="font-display text-3xl font-bold text-[#0D243C] dark:text-white mt-2 tabular-nums">
            {relevantProjects.length}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
            {inProgressCount} en planificación o ejecución
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            En Revisión Docente
          </p>
          <p className="font-display text-3xl font-bold text-[#0D243C] dark:text-white mt-2 tabular-nums">
            {reviewCount}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Pendientes de retroalimentación
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Proyectos Finalizados
          </p>
          <p className="font-display text-3xl font-bold text-[#0D243C] dark:text-white mt-2 tabular-nums">
            {completedCount}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Con entregables aprobados
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Módulos Habilitados
          </p>
          <p className="font-display text-3xl font-bold text-[#0D243C] dark:text-white mt-2 tabular-nums">
            {activeModulesCount} / {visibleModules.length}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            {studentLevel ? `Módulos de ${studentLevel}` : 'Base curricular RR.HH. activa'}
          </p>
        </div>
      </section>

      {/* Grilla principal: Proyectos Recientes + Hitos y Arquitectura Modular */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tabla de proyectos */}
        <section className="lg:col-span-8 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <FolderKanban className="w-5 h-5 text-[#0D243C] dark:text-[#F5B800]" />
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Proyectos de Especialidad
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('proyectos')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D243C] dark:text-[#F5B800] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Abrir gestor completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-6">Proyecto</th>
                  <th className="py-3 px-4">Curso / Módulo</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-6 text-right">Avance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                {relevantProjects.slice(0, 5).map((project) => {
                  const done = project.tasks.filter((t) => t.completed).length;
                  const total = project.tasks.length || 1;
                  const pct = Math.round((done / total) * 100);
                  return (
                    <tr
                      key={project.id}
                      onClick={() => onSelectProject(project.id)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">
                          {project.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className="font-mono">{project.code}</span>
                          <span aria-hidden="true"> · </span>
                          <span>{project.leadStudentOrTeam}</span>
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {project.section}
                        </p>
                        <p className="text-[#0D243C] dark:text-[#F5B800] font-medium mt-0.5">
                          {project.moduleTitle || project.area}
                        </p>
                        {project.moduleTitle && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {project.area}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StageTextIndicator stage={project.stage} />
                      </td>
                      <td className="py-3.5 px-6 text-right font-mono tabular-nums text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {pct}% ({done}/{total})
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Columna derecha: Próximos Hitos + Estructura Modular */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 transition-colors">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Próximos Hitos
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('cronograma')}
                className="text-xs font-semibold text-[#0D243C] dark:text-[#F5B800] hover:underline cursor-pointer"
              >
                Ver cronograma
              </button>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 mt-2">
              {pendingMilestones.length === 0 ? (
                <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                  Todos los hitos registrados figuran completados.
                </p>
              ) : (
                pendingMilestones.map((m) => (
                  <div key={m.id} className="py-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>{m.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans">{m.courseLevel}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {m.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {m.deliverable}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 transition-colors">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Módulos de Especialidad
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('modulos')}
                className="text-xs font-semibold text-[#0D243C] dark:text-[#F5B800] hover:underline cursor-pointer"
              >
                {session.role === 'docente_admin' ? 'Configurar' : 'Ver detalle'}
              </button>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 mt-2">
              {visibleModules.length === 0 ? (
                <p className="py-4 text-xs text-slate-500 dark:text-slate-400">
                  No hay módulos asignados a este curso todavía.
                </p>
              ) : (
                visibleModules.map((mod) => (
                  <div
                    key={mod.id}
                    className="py-3 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {String(mod.order).padStart(2, '0')}. {mod.targetCourse}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-0.5">
                        {mod.title}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 mt-1 ${
                        mod.enabled
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{mod.enabled ? 'Activo' : 'En pausa'}</span>
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
