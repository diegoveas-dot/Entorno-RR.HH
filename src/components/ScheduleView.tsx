import React, { useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  Eye,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  HRSpecialtyArea,
  MilestoneItem,
  UserSession,
} from '../types/workspace';

interface ScheduleViewProps {
  session: UserSession;
  milestones: MilestoneItem[];
  onToggleMilestone: (id: string) => void;
  onAddMilestone: (milestone: MilestoneItem) => void;
  onDeleteMilestone?: (id: string) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  session,
  milestones,
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
}) => {
  const isDocente = session.role === 'docente_admin';

  const [filterCourse, setFilterCourse] = useState<
    'Todos' | '3° Medio' | '4° Medio'
  >('Todos');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-19');
  const [courseLevel, setCourseLevel] = useState<
    '3° Medio' | '4° Medio' | 'General'
  >('3° Medio');
  const [area, setArea] = useState<HRSpecialtyArea>('Reclutamiento y Selección');
  const [deliverable, setDeliverable] = useState('');

  const filtered = milestones.filter((m) => {
    if (filterCourse === 'Todos') return true;
    return m.courseLevel === filterCourse || m.courseLevel === 'General';
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocente || !title.trim() || !deliverable.trim()) return;
    onAddMilestone({
      id: `ms-${Date.now()}`,
      date,
      title: title.trim(),
      courseLevel,
      area,
      deliverable: deliverable.trim(),
      completed: false,
    });
    setTitle('');
    setDeliverable('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section
        className={`${
          isDocente ? 'lg:col-span-8' : 'lg:col-span-12'
        } bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors`}
      >
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="w-5 h-5 text-[#0D243C] dark:text-[#F5B800]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Cronograma de Entregas y Evaluaciones
              </h2>
              {!isDocente && (
                <p className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <Eye className="w-3 h-3" />
                  <span>Solo visualización · Hitos gestionados por el docente</span>
                </p>
              )}
            </div>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1524] rounded-lg"
            role="group"
            aria-label="Filtrar hitos por curso"
          >
            {(['Todos', '3° Medio', '4° Medio'] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setFilterCourse(c)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filterCourse === c
                    ? 'bg-white dark:bg-[#1A2D47] text-[#0D243C] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              {isDocente ? (
                <button
                  type="button"
                  onClick={() => onToggleMilestone(item.id)}
                  className="flex items-start gap-3.5 text-left cursor-pointer flex-1"
                >
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                        {item.date}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.courseLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.area}</span>
                    </div>
                    <p
                      className={`text-sm font-semibold mt-1 ${
                        item.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Entregable: {item.deliverable}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="flex items-start gap-3.5 text-left flex-1">
                  {item.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono tabular-nums font-semibold text-slate-700 dark:text-slate-300">
                        {item.date}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.courseLevel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.area}</span>
                    </div>
                    <p
                      className={`text-sm font-semibold mt-1 ${
                        item.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      Entregable: {item.deliverable}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 shrink-0 mt-1">
                <span
                  className={`text-xs font-semibold whitespace-nowrap ${
                    item.completed
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {item.completed ? 'Cumplido' : 'Pendiente'}
                </span>
                {isDocente && onDeleteMilestone && (
                  <button
                    type="button"
                    onClick={() => onDeleteMilestone(item.id)}
                    className="p-1 rounded text-slate-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    title="Eliminar hito"
                    aria-label={`Eliminar hito ${item.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {isDocente && (
        <aside className="lg:col-span-4 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 transition-colors">
          <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
            Programar Nuevo Hito
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Agregue fechas de entrega, defensas o revisiones para 3° y 4° Medio.
          </p>

          <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="ms-title"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Nombre del Hito
              </label>
              <input
                id="ms-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Entrega de Contrato Individual"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="ms-date"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Fecha
                </label>
                <input
                  id="ms-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="ms-level"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  Nivel
                </label>
                <select
                  id="ms-level"
                  value={courseLevel}
                  onChange={(e) =>
                    setCourseLevel(
                      e.target.value as '3° Medio' | '4° Medio' | 'General'
                    )
                  }
                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524]"
                >
                  <option value="3° Medio">3° Medio</option>
                  <option value="4° Medio">4° Medio</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ms-area"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Área RR.HH.
              </label>
              <select
                id="ms-area"
                value={area}
                onChange={(e) => setArea(e.target.value as HRSpecialtyArea)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0B1524]"
              >
                <option value="Reclutamiento y Selección">
                  Reclutamiento y Selección
                </option>
                <option value="Remuneraciones y Finiquitos">
                  Remuneraciones y Finiquitos
                </option>
                <option value="Legislación Laboral">Legislación Laboral</option>
                <option value="Clima y Bienestar">Clima y Bienestar</option>
                <option value="Práctica y Vinculación">
                  Práctica y Vinculación
                </option>
              </select>
            </div>

            <div>
              <label
                htmlFor="ms-deliverable"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Evidencia o Entregable
              </label>
              <input
                id="ms-deliverable"
                type="text"
                value={deliverable}
                onChange={(e) => setDeliverable(e.target.value)}
                placeholder="Ej. Carpeta digital + pauta de cotejo"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar al Cronograma</span>
            </button>
          </form>
        </aside>
      )}
    </div>
  );
};
