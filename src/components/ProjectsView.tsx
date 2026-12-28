import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Columns3,
  Eye,
  Layers,
  List,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import {
  HRProject,
  HRSpecialtyArea,
  ProjectEvaluationStatus,
  ProjectStage,
  SpecialtyModuleSlot,
  UserSession,
} from '../types/workspace';
import { StageTextIndicator } from './StageTextIndicator';

interface ProjectsViewProps {
  session: UserSession;
  projects: HRProject[];
  modules: SpecialtyModuleSlot[];
  selectedProjectId: string | null;
  onSelectProject: (id: string | null) => void;
  onOpenNewProject: () => void;
  onUpdateProject: (updated: HRProject) => void;
  onDeleteProject: (id: string) => void;
}

const STAGES: ProjectStage[] = [
  'Planificación',
  'En Ejecución',
  'Revisión Docente',
  'Finalizado',
];

const AREAS: HRSpecialtyArea[] = [
  'Reclutamiento y Selección',
  'Remuneraciones y Finiquitos',
  'Legislación Laboral',
  'Clima y Bienestar',
  'Práctica y Vinculación',
];

const EVAL_STATUSES: ProjectEvaluationStatus[] = [
  'Pendiente',
  'En Proceso',
  'Logrado',
  'Por Mejorar',
];

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  session,
  projects,
  modules,
  selectedProjectId,
  onSelectProject,
  onOpenNewProject,
  onUpdateProject,
  onDeleteProject,
}) => {
  const isDocente = session.role === 'docente_admin';
  const studentCourseLevel: '3° Medio' | '4° Medio' | null =
    session.role === '3ro_medio'
      ? '3° Medio'
      : session.role === '4to_medio'
        ? '4° Medio'
        : null;

  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState<
    'Todos' | '3° Medio' | '4° Medio'
  >(studentCourseLevel ?? 'Todos');
  const [newTaskText, setNewTaskText] = useState('');
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [evalStatusDraft, setEvalStatusDraft] =
    useState<ProjectEvaluationStatus>('Pendiente');
  const [evalGradeDraft, setEvalGradeDraft] = useState('');
  const [evalSavedNotice, setEvalSavedNotice] = useState(false);

  // Edición de datos del proyecto (solo docente)
  const [editingInfo, setEditingInfo] = useState(false);
  const [editDraft, setEditDraft] = useState({
    title: '',
    area: 'Reclutamiento y Selección' as HRSpecialtyArea,
    moduleId: '',
    courseLevel: '3° Medio' as '3° Medio' | '4° Medio',
    section: '3° Medio C',
    leadStudentOrTeam: '',
    dueDate: '',
    objective: '',
  });

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const effectiveCourseFilter = isDocente ? courseFilter : studentCourseLevel;
    return projects.filter((p) => {
      const matchesCourse =
        !effectiveCourseFilter ||
        effectiveCourseFilter === 'Todos' ||
        p.courseLevel === effectiveCourseFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.area.toLowerCase().includes(q) ||
        (p.moduleTitle?.toLowerCase().includes(q) ?? false) ||
        p.code.toLowerCase().includes(q) ||
        p.leadStudentOrTeam.toLowerCase().includes(q);
      return matchesCourse && matchesQuery;
    });
  }, [projects, courseFilter, searchQuery, isDocente, studentCourseLevel]);

  const activeProject = useMemo(
    () => filteredProjects.find((p) => p.id === selectedProjectId) ?? null,
    [filteredProjects, selectedProjectId]
  );

  const editAvailableModules = useMemo(() => {
    return modules
      .filter(
        (m) =>
          m.targetCourse === editDraft.courseLevel ||
          m.targetCourse === '3° y 4° Medio'
      )
      .sort((a, b) => a.order - b.order);
  }, [modules, editDraft.courseLevel]);

  const selectAndSync = (project: HRProject) => {
    onSelectProject(project.id);
    setFeedbackDraft(project.teacherFeedback || '');
    setEvalStatusDraft(project.evaluationStatus || 'Pendiente');
    setEvalGradeDraft(project.evaluationGrade || '');
    setEditingInfo(false);
    setEvalSavedNotice(false);
  };

  const handleToggleTask = (project: HRProject, taskId: string) => {
    if (!isDocente) return;
    const updatedTasks = project.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    onUpdateProject({ ...project, tasks: updatedTasks });
  };

  const handleDeleteTask = (project: HRProject, taskId: string) => {
    if (!isDocente) return;
    const updatedTasks = project.tasks.filter((t) => t.id !== taskId);
    onUpdateProject({ ...project, tasks: updatedTasks });
  };

  const handleAddTask = (project: HRProject, e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocente || !newTaskText.trim()) return;
    onUpdateProject({
      ...project,
      tasks: [
        ...project.tasks,
        {
          id: `t-${Date.now()}`,
          title: newTaskText.trim(),
          completed: false,
        },
      ],
    });
    setNewTaskText('');
  };

  const handleStageChange = (project: HRProject, nextStage: ProjectStage) => {
    if (!isDocente) return;
    onUpdateProject({ ...project, stage: nextStage });
  };

  const handleSaveEvaluation = (project: HRProject) => {
    if (!isDocente) return;
    onUpdateProject({
      ...project,
      evaluationStatus: evalStatusDraft,
      evaluationGrade: evalGradeDraft.trim() || undefined,
      teacherFeedback: feedbackDraft.trim() || undefined,
    });
    setEvalSavedNotice(true);
    setTimeout(() => setEvalSavedNotice(false), 2000);
  };

  const handleStartEditInfo = (project: HRProject) => {
    if (!isDocente) return;
    setEditDraft({
      title: project.title,
      area: project.area,
      moduleId: project.moduleId || '',
      courseLevel: project.courseLevel,
      section: project.section,
      leadStudentOrTeam: project.leadStudentOrTeam,
      dueDate: project.dueDate,
      objective: project.objective,
    });
    setEditingInfo(true);
  };

  const handleSaveEditInfo = (project: HRProject, e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocente || !editDraft.title.trim() || !editDraft.objective.trim()) {
      return;
    }
    const chosenModule = modules.find((m) => m.id === editDraft.moduleId);
    onUpdateProject({
      ...project,
      title: editDraft.title.trim(),
      area: editDraft.area,
      moduleId: chosenModule?.id,
      moduleTitle: chosenModule?.title,
      courseLevel: editDraft.courseLevel,
      section: editDraft.section,
      leadStudentOrTeam:
        editDraft.leadStudentOrTeam.trim() || project.leadStudentOrTeam,
      dueDate: editDraft.dueDate || project.dueDate,
      objective: editDraft.objective.trim(),
    });
    setEditingInfo(false);
  };

  return (
    <div className="space-y-6">
      {/* Barra de herramientas */}
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 transition-colors">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar proyecto, módulo, código o área..."
              className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20 dark:focus:ring-[#F5B800]/30"
            />
          </div>

          {isDocente ? (
            <div
              className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1524] rounded-lg"
              role="group"
              aria-label="Filtrar por nivel"
            >
              {(['Todos', '3° Medio', '4° Medio'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setCourseFilter(lvl)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    courseFilter === lvl
                      ? 'bg-white dark:bg-[#1A2D47] text-[#0D243C] dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          ) : (
            <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0B1524] text-xs font-semibold text-[#0D243C] dark:text-[#F5B800]">
              {session.courseSection}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1524] rounded-lg"
            role="group"
            aria-label="Modo de visualización"
          >
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#1A2D47] text-[#0D243C] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Lista</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-white dark:bg-[#1A2D47] text-[#0D243C] dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>Tablero</span>
            </button>
          </div>

          {isDocente ? (
            <button
              type="button"
              onClick={onOpenNewProject}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Proyecto</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Eye className="w-3.5 h-3.5" />
              <span>Solo visualización</span>
            </span>
          )}
        </div>
      </section>

      {/* Vista Tabla o Tablero + Panel Lateral de Detalle */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className={activeProject ? 'xl:col-span-7' : 'xl:col-span-12'}>
          {filteredProjects.length === 0 ? (
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
              <p className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                No hay proyectos que coincidan con el filtro
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
                {isDocente
                  ? 'Ajuste la búsqueda o cree un nuevo proyecto educativo para el curso seleccionado.'
                  : 'Ajuste la búsqueda para visualizar los proyectos asignados.'}
              </p>
              {isDocente && (
                <button
                  type="button"
                  onClick={onOpenNewProject}
                  className="mt-4 inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear Primer Proyecto</span>
                </button>
              )}
            </div>
          ) : viewMode === 'table' ? (
            <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="py-3 px-5">Proyecto</th>
                      <th className="py-3 px-4">Curso / Módulo Asignado</th>
                      <th className="py-3 px-4">Entrega</th>
                      <th className="py-3 px-4">Estado</th>
                      <th className="py-3 px-5 text-right">Avance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {filteredProjects.map((project) => {
                      const done = project.tasks.filter(
                        (t) => t.completed
                      ).length;
                      const total = project.tasks.length || 1;
                      const pct = Math.round((done / total) * 100);
                      const isSelected = project.id === selectedProjectId;
                      return (
                        <tr
                          key={project.id}
                          onClick={() => selectAndSync(project)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-slate-100/80 dark:bg-slate-800/70'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                          }`}
                        >
                          <td className="py-3.5 px-5">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">
                              {project.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              <span className="font-mono">{project.code}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{project.leadStudentOrTeam}</span>
                              {project.evaluationGrade && (
                                <>
                                  <span aria-hidden="true"> · </span>
                                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    Eval: {project.evaluationGrade}
                                  </span>
                                </>
                              )}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-400">
                            <p className="font-medium text-slate-800 dark:text-slate-200">
                              {project.section}
                            </p>
                            {project.moduleTitle && (
                              <p className="text-[#0D243C] dark:text-[#F5B800] font-semibold mt-0.5 flex items-center gap-1">
                                <Layers className="w-3 h-3 shrink-0" />
                                <span>{project.moduleTitle}</span>
                              </p>
                            )}
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                              {project.area}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {project.dueDate}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <StageTextIndicator stage={project.stage} />
                          </td>
                          <td className="py-3.5 px-5 text-right font-mono tabular-nums text-xs font-semibold text-slate-800 dark:text-slate-200">
                            {pct}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {STAGES.map((stage) => {
                const items = filteredProjects.filter(
                  (p) => p.stage === stage
                );
                return (
                  <div
                    key={stage}
                    className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                      <StageTextIndicator stage={stage} />
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {items.length}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-200 dark:divide-slate-800 mt-1">
                      {items.length === 0 ? (
                        <p className="py-5 text-xs text-slate-400 dark:text-slate-500">
                          Sin proyectos en esta etapa.
                        </p>
                      ) : (
                        items.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => selectAndSync(p)}
                            className="w-full text-left py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors rounded cursor-pointer"
                          >
                            <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              {p.code} · {p.section}
                            </p>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 leading-snug">
                              {p.title}
                            </p>
                            {p.moduleTitle && (
                              <p className="text-[11px] font-semibold text-[#0D243C] dark:text-[#F5B800] mt-1">
                                Módulo: {p.moduleTitle}
                              </p>
                            )}
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                              {p.area}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Panel de Detalle del Proyecto Seleccionado */}
        {activeProject && (
          <aside className="xl:col-span-5 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span className="font-mono">{activeProject.code}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{activeProject.section}</span>
                  <span aria-hidden="true"> · </span>
                  <span>{activeProject.area}</span>
                </p>
                <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-1 leading-snug">
                  {activeProject.title}
                </h2>
                {activeProject.moduleTitle && (
                  <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#0D243C] dark:text-[#F5B800]">
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Módulo asignado: {activeProject.moduleTitle}</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {isDocente && !editingInfo && (
                  <button
                    type="button"
                    onClick={() => handleStartEditInfo(activeProject)}
                    className="p-1.5 text-slate-500 hover:text-[#0D243C] dark:text-slate-400 dark:hover:text-white rounded-md cursor-pointer"
                    title="Editar datos del proyecto"
                    aria-label="Editar datos del proyecto"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSelectProject(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-md cursor-pointer"
                  aria-label="Cerrar detalle del proyecto"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {isDocente && editingInfo ? (
              <form
                onSubmit={(e) => handleSaveEditInfo(activeProject, e)}
                className="space-y-3 bg-slate-50 dark:bg-[#0B1524] p-4 rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre del Proyecto
                  </label>
                  <input
                    type="text"
                    value={editDraft.title}
                    onChange={(e) =>
                      setEditDraft((prev) => ({
                        ...prev,
                        title: e.target.value,
                      }))
                    }
                    className="w-full h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Curso
                    </label>
                    <select
                      value={editDraft.courseLevel}
                      onChange={(e) => {
                        const lvl = e.target.value as '3° Medio' | '4° Medio';
                        const validMods = modules
                          .filter(
                            (m) =>
                              m.targetCourse === lvl ||
                              m.targetCourse === '3° y 4° Medio'
                          )
                          .sort((a, b) => a.order - b.order);
                        setEditDraft((prev) => {
                          const keepMod = validMods.some(
                            (m) => m.id === prev.moduleId
                          );
                          return {
                            ...prev,
                            courseLevel: lvl,
                            section:
                              lvl === '3° Medio' ? '3° Medio C' : '4° Medio C',
                            moduleId: keepMod
                              ? prev.moduleId
                              : validMods[0]?.id || '',
                          };
                        });
                      }}
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="3° Medio">3° Medio C</option>
                      <option value="4° Medio">4° Medio C</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Área RR.HH.
                    </label>
                    <select
                      value={editDraft.area}
                      onChange={(e) =>
                        setEditDraft((prev) => ({
                          ...prev,
                          area: e.target.value as HRSpecialtyArea,
                        }))
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                    >
                      {AREAS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Módulo de Especialidad ({editDraft.courseLevel})
                  </label>
                  <select
                    value={editDraft.moduleId}
                    onChange={(e) =>
                      setEditDraft((prev) => ({
                        ...prev,
                        moduleId: e.target.value,
                      }))
                    }
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="">Sin módulo específico</option>
                    {editAvailableModules.map((mod) => (
                      <option key={mod.id} value={mod.id}>
                        {mod.curriculumCode ? `[${mod.curriculumCode}] ` : ''}
                        {mod.title}
                        {!mod.enabled ? ' (En pausa)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Responsable / Equipo
                    </label>
                    <input
                      type="text"
                      value={editDraft.leadStudentOrTeam}
                      onChange={(e) =>
                        setEditDraft((prev) => ({
                          ...prev,
                          leadStudentOrTeam: e.target.value,
                        }))
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Fecha Entrega
                    </label>
                    <input
                      type="date"
                      value={editDraft.dueDate}
                      onChange={(e) =>
                        setEditDraft((prev) => ({
                          ...prev,
                          dueDate: e.target.value,
                        }))
                      }
                      className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Objetivo del Proyecto
                  </label>
                  <textarea
                    rows={2}
                    value={editDraft.objective}
                    onChange={(e) =>
                      setEditDraft((prev) => ({
                        ...prev,
                        objective: e.target.value,
                      }))
                    }
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111E31] text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingInfo(false)}
                    className="h-8 px-3 rounded-md border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="h-8 px-3 rounded-md bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold cursor-pointer"
                  >
                    Guardar Cambios
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Objetivo del Proyecto
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {activeProject.objective}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Responsable: {activeProject.leadStudentOrTeam} · Entrega:{' '}
                  <span className="font-mono tabular-nums">
                    {activeProject.dueDate}
                  </span>
                </p>
              </div>
            )}

            {/* Etapa de avance */}
            <div>
              {isDocente ? (
                <>
                  <label
                    htmlFor="detail-stage"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Etapa de Avance
                  </label>
                  <select
                    id="detail-stage"
                    value={activeProject.stage}
                    onChange={(e) =>
                      handleStageChange(
                        activeProject,
                        e.target.value as ProjectStage
                      )
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524] focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20 dark:focus:ring-[#F5B800]/30"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Etapa de Avance
                  </span>
                  <StageTextIndicator stage={activeProject.stage} />
                </div>
              )}
            </div>

            {/* Lista de tareas */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Plan de Trabajo y Tareas
              </p>
              <div className="space-y-2">
                {activeProject.tasks.map((task) =>
                  isDocente ? (
                    <div
                      key={task.id}
                      className="flex items-start justify-between gap-2 py-1 px-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTask(activeProject, task.id)}
                        className="flex items-start gap-2.5 text-left flex-1 cursor-pointer"
                      >
                        {task.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span
                          className={`text-sm ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTask(activeProject, task.id)}
                        className="p-1 text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer shrink-0"
                        title="Eliminar tarea"
                        aria-label={`Eliminar tarea ${task.title}`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div
                      key={task.id}
                      className="flex items-start gap-2.5 py-1.5 px-2"
                    >
                      {task.completed ? (
                        <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <span
                        className={`text-sm ${
                          task.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {task.title}
                      </span>
                    </div>
                  )
                )}
              </div>

              {isDocente && (
                <form
                  onSubmit={(e) => handleAddTask(activeProject, e)}
                  className="mt-3 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    placeholder="Agregar nueva tarea..."
                    className="flex-1 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                  />
                  <button
                    type="submit"
                    className="h-9 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap cursor-pointer"
                  >
                    Agregar
                  </button>
                </form>
              )}
            </div>

            {/* Evaluación y retroalimentación docente */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                Evaluación y Observaciones Docentes
              </p>
              {isDocente ? (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Resultado Evaluación
                      </label>
                      <select
                        value={evalStatusDraft}
                        onChange={(e) =>
                          setEvalStatusDraft(
                            e.target.value as ProjectEvaluationStatus
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                      >
                        {EVAL_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                        Nota / Puntaje (Opcional)
                      </label>
                      <input
                        type="text"
                        value={evalGradeDraft}
                        onChange={(e) => setEvalGradeDraft(e.target.value)}
                        placeholder="Ej: 6.5 / 92%"
                        className="w-full h-9 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-mono text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={feedbackDraft}
                    onChange={(e) => setFeedbackDraft(e.target.value)}
                    placeholder="Escriba retroalimentación formativa para el equipo..."
                    className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveEvaluation(activeProject)}
                      className="h-8 px-3 rounded-md bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] cursor-pointer"
                    >
                      {evalSavedNotice
                        ? 'Evaluación Guardada'
                        : 'Guardar Evaluación'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProject(activeProject.id);
                        onSelectProject(null);
                      }}
                      className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      Estado:{' '}
                      <strong className="text-slate-800 dark:text-slate-200">
                        {activeProject.evaluationStatus || 'Pendiente'}
                      </strong>
                    </span>
                    {activeProject.evaluationGrade && (
                      <span className="text-slate-500 dark:text-slate-400">
                        Calificación:{' '}
                        <strong className="font-mono text-emerald-700 dark:text-emerald-400">
                          {activeProject.evaluationGrade}
                        </strong>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {activeProject.teacherFeedback ||
                      'Aún no hay observaciones registradas por el docente de especialidad.'}
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
