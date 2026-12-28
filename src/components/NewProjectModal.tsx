import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  HRProject,
  HRSpecialtyArea,
  ProjectStage,
  SpecialtyModuleSlot,
  UserSession,
} from '../types/workspace';

interface NewProjectModalProps {
  open: boolean;
  session: UserSession;
  modules: SpecialtyModuleSlot[];
  onClose: () => void;
  onCreate: (project: HRProject) => void;
}

const AREAS: HRSpecialtyArea[] = [
  'Reclutamiento y Selección',
  'Remuneraciones y Finiquitos',
  'Legislación Laboral',
  'Clima y Bienestar',
  'Práctica y Vinculación',
];

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  open,
  session,
  modules,
  onClose,
  onCreate,
}) => {
  const defaultLevel =
    session.role === '4to_medio' ? '4° Medio' : '3° Medio';
  const defaultSection =
    session.role === 'docente_admin' ? '3° Medio C' : session.courseSection;

  const [title, setTitle] = useState('');
  const [area, setArea] = useState<HRSpecialtyArea>('Reclutamiento y Selección');
  const [courseLevel, setCourseLevel] = useState<'3° Medio' | '4° Medio'>(
    defaultLevel
  );
  const [section, setSection] = useState<string>(defaultSection);
  const [selectedModuleId, setSelectedModuleId] = useState<string>('');
  const [leadStudentOrTeam, setLeadStudentOrTeam] = useState(
    session.role === 'docente_admin' ? '' : session.displayName
  );
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [objective, setObjective] = useState('');
  const [initialTask, setInitialTask] = useState(
    'Definir alcance y objetivos del proyecto'
  );
  const [error, setError] = useState<string | null>(null);

  const availableModules = useMemo(() => {
    return modules
      .filter(
        (m) =>
          m.targetCourse === courseLevel || m.targetCourse === '3° y 4° Medio'
      )
      .sort((a, b) => a.order - b.order);
  }, [modules, courseLevel]);

  useEffect(() => {
    if (!open) return;
    setSelectedModuleId((prev) => {
      if (prev && availableModules.some((m) => m.id === prev)) {
        return prev;
      }
      const firstEnabled =
        availableModules.find((m) => m.enabled) || availableModules[0];
      return firstEnabled ? firstEnabled.id : '';
    });
  }, [open, availableModules]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !objective.trim()) {
      setError('Complete el título y el objetivo del proyecto antes de guardar.');
      return;
    }

    const chosenModule = modules.find((m) => m.id === selectedModuleId);
    const codePrefix = courseLevel === '3° Medio' ? 'PRJ-3' : 'PRJ-4';
    const randomNum = Math.floor(10 + Math.random() * 89);

    const newProject: HRProject = {
      id: `prj-${Date.now()}`,
      code: `${codePrefix}${randomNum}`,
      title: title.trim(),
      area,
      moduleId: chosenModule?.id,
      moduleTitle: chosenModule?.title,
      courseLevel,
      section,
      leadStudentOrTeam:
        leadStudentOrTeam.trim() || 'Equipo de Especialidad RR.HH.',
      stage: 'Planificación' as ProjectStage,
      dueDate,
      objective: objective.trim(),
      tasks: [
        {
          id: `t-${Date.now()}-1`,
          title: initialTask.trim() || 'Definir alcance y responsables',
          completed: false,
        },
        {
          id: `t-${Date.now()}-2`,
          title: 'Revisar normativa laboral o pauta aplicable',
          completed: false,
        },
      ],
    };

    onCreate(newProject);
    setTitle('');
    setObjective('');
    setError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-project-title"
    >
      <div className="w-full max-w-xl bg-white dark:bg-[#111E31] rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden my-auto">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h2
            id="new-project-title"
            className="font-display text-lg font-bold text-[#0D243C] dark:text-white"
          >
            Crear Proyecto de Especialidad RR.HH.
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md cursor-pointer"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="proj-title"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Nombre del Proyecto
            </label>
            <input
              id="proj-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Feria de Empleabilidad y Simulación de Entrevistas"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="proj-level"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Nivel y Curso Destinatario
              </label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  id="proj-level"
                  value={courseLevel}
                  onChange={(e) => {
                    const nextLevel = e.target.value as '3° Medio' | '4° Medio';
                    setCourseLevel(nextLevel);
                    setSection(
                      nextLevel === '3° Medio' ? '3° Medio C' : '4° Medio C'
                    );
                  }}
                  className="h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524] focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                >
                  <option value="3° Medio">3° Medio</option>
                  <option value="4° Medio">4° Medio</option>
                </select>
                <select
                  aria-label="Sección del curso"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  className="h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524] focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                >
                  {courseLevel === '3° Medio' ? (
                    <option value="3° Medio C">3° Medio C</option>
                  ) : (
                    <option value="4° Medio C">4° Medio C</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="proj-area"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Área de Recursos Humanos
              </label>
              <select
                id="proj-area"
                value={area}
                onChange={(e) => setArea(e.target.value as HRSpecialtyArea)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524] focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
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
            <label
              htmlFor="proj-module"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Módulo de Especialidad Asignado ({courseLevel})
            </label>
            <select
              id="proj-module"
              value={selectedModuleId}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524] focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
            >
              {availableModules.length === 0 ? (
                <option value="">
                  Sin módulos registrados para {courseLevel}
                </option>
              ) : (
                <>
                  <option value="">Sin módulo específico</option>
                  {availableModules.map((mod) => (
                    <option key={mod.id} value={mod.id}>
                      {mod.curriculumCode ? `[${mod.curriculumCode}] ` : ''}
                      {mod.title}
                      {!mod.enabled ? ' (En pausa)' : ''}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="proj-team"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Responsable o Equipo
              </label>
              <input
                id="proj-team"
                type="text"
                value={leadStudentOrTeam}
                onChange={(e) => setLeadStudentOrTeam(e.target.value)}
                placeholder="Ej. Equipo Gestión Personas"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>

            <div>
              <label
                htmlFor="proj-date"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Fecha de Entrega Estimada
              </label>
              <input
                id="proj-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="proj-objective"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Objetivo Pedagógico y Producto Esperado
            </label>
            <textarea
              id="proj-objective"
              rows={3}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Describa qué entregable de Recursos Humanos desarrollará el equipo..."
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
            />
          </div>

          <div>
            <label
              htmlFor="proj-task"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
            >
              Primera Tarea del Plan de Trabajo
            </label>
            <input
              id="proj-task"
              type="text"
              value={initialTask}
              onChange={(e) => setInitialTask(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-sm font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] cursor-pointer"
            >
              Guardar Proyecto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
