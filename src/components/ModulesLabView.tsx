import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Layers,
  PauseCircle,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { SpecialtyModuleSlot, UserSession } from '../types/workspace';

interface ModulesLabViewProps {
  session: UserSession;
  modules: SpecialtyModuleSlot[];
  onToggleModule: (id: string) => void;
  onUpdateModuleNotes: (id: string, notes: string) => void;
  onSaveModule: (mod: SpecialtyModuleSlot) => void;
  onDeleteModule: (id: string) => void;
}

type TargetCourseOption = '3° Medio' | '4° Medio' | '3° y 4° Medio';

export const ModulesLabView: React.FC<ModulesLabViewProps> = ({
  session,
  modules,
  onToggleModule,
  onUpdateModuleNotes,
  onSaveModule,
  onDeleteModule,
}) => {
  const isDocente = session.role === 'docente_admin';
  const studentLevel: '3° Medio' | '4° Medio' | null =
    session.role === '3ro_medio'
      ? '3° Medio'
      : session.role === '4to_medio'
        ? '4° Medio'
        : null;

  const [courseFilter, setCourseFilter] = useState<
    'Todos' | '3° Medio' | '4° Medio'
  >('Todos');
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal de creación / edición completa (solo docente)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMod, setEditingMod] = useState<SpecialtyModuleSlot | null>(
    null
  );
  const [order, setOrder] = useState<number>(1);
  const [title, setTitle] = useState('');
  const [curriculumCode, setCurriculumCode] = useState('');
  const [targetCourse, setTargetCourse] =
    useState<TargetCourseOption>('3° Medio');
  const [description, setDescription] = useState('');
  const [toolsText, setToolsText] = useState('');
  const [notes, setNotes] = useState('');
  const [enabled, setEnabled] = useState<boolean>(true);
  const [formError, setFormError] = useState<string | null>(null);

  const visibleModules = useMemo(() => {
    const sorted = [...modules].sort((a, b) => a.order - b.order);
    if (studentLevel) {
      return sorted.filter(
        (m) =>
          m.targetCourse === studentLevel ||
          m.targetCourse === '3° y 4° Medio'
      );
    }
    if (courseFilter === 'Todos') return sorted;
    return sorted.filter(
      (m) =>
        m.targetCourse === courseFilter || m.targetCourse === '3° y 4° Medio'
    );
  }, [modules, studentLevel, courseFilter]);

  const handleNoteChange = (id: string, value: string) => {
    setEditingNotes((prev) => ({ ...prev, [id]: value }));
  };

  const handleSaveNote = (mod: SpecialtyModuleSlot) => {
    if (!isDocente) return;
    const nextNote =
      editingNotes[mod.id] !== undefined ? editingNotes[mod.id] : mod.notes;
    onUpdateModuleNotes(mod.id, nextNote);
    setSavedId(mod.id);
    setTimeout(() => setSavedId(null), 1800);
  };

  const openCreateModal = () => {
    if (!isDocente) return;
    const nextOrder =
      modules.reduce((max, m) => Math.max(max, m.order), 0) + 1;
    setEditingMod(null);
    setFormError(null);
    setOrder(nextOrder);
    setTitle('');
    setCurriculumCode(`OA-RRHH-${String(nextOrder).padStart(2, '0')}`);
    setTargetCourse('3° Medio');
    setDescription('');
    setToolsText('');
    setNotes('');
    setEnabled(true);
    setModalOpen(true);
  };

  const openEditModal = (mod: SpecialtyModuleSlot) => {
    if (!isDocente) return;
    setEditingMod(mod);
    setFormError(null);
    setOrder(mod.order);
    setTitle(mod.title);
    setCurriculumCode(mod.curriculumCode);
    setTargetCourse(mod.targetCourse);
    setDescription(mod.description);
    setToolsText(mod.plannedTools.join('\n'));
    setNotes(
      editingNotes[mod.id] !== undefined ? editingNotes[mod.id] : mod.notes
    );
    setEnabled(mod.enabled);
    setModalOpen(true);
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocente) return;
    setFormError(null);

    if (!title.trim() || !curriculumCode.trim() || !description.trim()) {
      setFormError(
        'Complete el título del módulo, código OA/curricular y la descripción.'
      );
      return;
    }

    const parsedTools = toolsText
      .split('\n')
      .map((t) => t.trim())
      .filter(Boolean);

    const record: SpecialtyModuleSlot = {
      id: editingMod ? editingMod.id : `mod-${Date.now()}`,
      order: Math.max(1, Number(order) || 1),
      title: title.trim(),
      curriculumCode: curriculumCode.trim().toUpperCase(),
      targetCourse,
      description: description.trim(),
      plannedTools:
        parsedTools.length > 0
          ? parsedTools
          : ['Actividades prácticas de especialidad'],
      enabled,
      notes: notes.trim(),
    };

    onSaveModule(record);
    setEditingNotes((prev) => {
      const next = { ...prev };
      delete next[record.id];
      return next;
    });
    setModalOpen(false);
  };

  const formatOrder = (n: number) => (n < 10 ? `0${n}` : String(n));

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 transition-colors">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#B47B00] dark:text-[#F5B800]">
            <Layers className="w-4 h-4" />
            <span>
              {isDocente
                ? 'Gestión Curricular de Especialidad'
                : `Módulos Asignados · ${session.courseSection}`}
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#0D243C] dark:text-white mt-1">
            Módulos Formativos de Administración y Recursos Humanos
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
            {isDocente
              ? 'Agregue, edite o administre los módulos de la especialidad según el curso (3° Medio, 4° Medio o ambos). Todos los módulos creados aparecerán disponibles al asignar nuevos proyectos.'
              : 'Visualiza los módulos de la especialidad asignados a tu curso y sus objetivos formativos asociados a los proyectos.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isDocente ? (
            <>
              <div
                className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1524] rounded-lg"
                role="group"
                aria-label="Filtrar módulos por curso"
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

              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo Módulo</span>
              </button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Eye className="w-3.5 h-3.5" />
              <span>Solo visualización</span>
            </span>
          )}
        </div>
      </section>

      {visibleModules.length === 0 ? (
        <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center">
          <p className="font-display text-base font-bold text-[#0D243C] dark:text-white">
            No hay módulos registrados para este curso
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {isDocente
              ? 'Agregue un nuevo módulo curricular para asignarlo a 3° o 4° Medio.'
              : 'El docente aún no ha habilitado módulos específicos para este nivel.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {visibleModules.map((mod) => {
            const noteValue =
              editingNotes[mod.id] !== undefined
                ? editingNotes[mod.id]
                : mod.notes;

            return (
              <section
                key={mod.id}
                className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {mod.curriculumCode}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span className="font-semibold text-sky-700 dark:text-sky-300">
                          {mod.targetCourse}
                        </span>
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-1 leading-snug">
                        {formatOrder(mod.order)}. {mod.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${
                          mod.enabled
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {mod.enabled ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <PauseCircle className="w-4 h-4" />
                        )}
                        <span>{mod.enabled ? 'Habilitado' : 'En pausa'}</span>
                      </span>

                      {isDocente && (
                        <div className="flex items-center gap-0.5 ml-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(mod)}
                            className="p-1.5 rounded-md text-slate-500 hover:text-[#0D243C] dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            title="Editar módulo completo"
                            aria-label={`Editar ${mod.title}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          {confirmDeleteId === mod.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteModule(mod.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 rounded bg-red-600 text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Sí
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
                              onClick={() => setConfirmDeleteId(mod.id)}
                              className="p-1.5 rounded-md text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                              title="Eliminar módulo"
                              aria-label={`Eliminar ${mod.title}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
                    {mod.description}
                  </p>

                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Funciones y Objetivos Específicos
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                      {mod.plannedTools.map((tool, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="font-mono text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                            0{i + 1}.
                          </span>
                          <span>{tool}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div>
                    <label
                      htmlFor={`note-${mod.id}`}
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Acuerdos y Notas de Implementación
                    </label>
                    <textarea
                      id={`note-${mod.id}`}
                      rows={2}
                      disabled={!isDocente}
                      value={noteValue}
                      onChange={(e) => handleNoteChange(mod.id, e.target.value)}
                      className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 bg-slate-50/50 dark:bg-[#0B1524] disabled:text-slate-600 dark:disabled:text-slate-400 disabled:bg-slate-50 dark:disabled:bg-[#0B1524]/70 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
                    />
                  </div>

                  {isDocente && (
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleModule(mod.id)}
                        className="h-9 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        {mod.enabled ? 'Pausar módulo' : 'Habilitar módulo'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveNote(mod)}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>
                          {savedId === mod.id
                            ? 'Nota guardada'
                            : 'Guardar nota'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Modal Crear / Editar Módulo (solo Docente) */}
      {isDocente && modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-[#111E31] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                {editingMod
                  ? 'Editar Módulo de Especialidad'
                  : 'Crear Nuevo Módulo de Especialidad'}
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

            <form
              onSubmit={handleSaveModal}
              className="p-6 space-y-4 max-h-[80vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    N° Orden *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={order}
                    onChange={(e) => setOrder(Number(e.target.value))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Código OA *
                  </label>
                  <input
                    type="text"
                    value={curriculumCode}
                    onChange={(e) => setCurriculumCode(e.target.value)}
                    placeholder="OA-RRHH-05"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Curso Asignado *
                  </label>
                  <select
                    value={targetCourse}
                    onChange={(e) =>
                      setTargetCourse(e.target.value as TargetCourseOption)
                    }
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="3° Medio">3° Medio</option>
                    <option value="4° Medio">4° Medio</option>
                    <option value="3° y 4° Medio">3° y 4° Medio</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Nombre del Módulo *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Gestión de Dotación, Turnos y Control de Asistencia"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Descripción Curricular *
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe los aprendizajes esperados y herramientas que abarca el módulo..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Funciones / Contenidos Clave (uno por línea)
                </label>
                <textarea
                  rows={3}
                  value={toolsText}
                  onChange={(e) => setToolsText(e.target.value)}
                  placeholder={
                    'Control de asistencia y jornada\nCálculo de horas extraordinarias\nRegistro de licencias médicas'
                  }
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Acuerdos y Notas de Implementación
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Indicaciones docentes o criterios de uso..."
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-[#0D243C]"
                />
                <span>Módulo habilitado inmediatamente para los estudiantes</span>
              </label>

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
                  className="h-10 px-5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-sm font-semibold cursor-pointer"
                >
                  {editingMod ? 'Guardar Cambios' : 'Crear Módulo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
