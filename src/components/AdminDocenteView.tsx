import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DEFAULT_ACCESS_KEYS } from '../data/initialWorkspaceData';
import {
  AccessKeysConfig,
  HRProject,
  SpecialtyModuleSlot,
  UserSession,
} from '../types/workspace';
import { StageTextIndicator } from './StageTextIndicator';

interface AdminDocenteViewProps {
  session: UserSession;
  projects: HRProject[];
  modules: SpecialtyModuleSlot[];
  accessKeys: AccessKeysConfig;
  onUpdateAccessKeys: (nextKeys: AccessKeysConfig) => void;
  onSelectProject: (id: string) => void;
  onResetWorkspaceData: () => void;
}

const COHORTS = ['3° Medio C', '4° Medio C'];

export const AdminDocenteView: React.FC<AdminDocenteViewProps> = ({
  session,
  projects,
  modules,
  accessKeys,
  onUpdateAccessKeys,
  onSelectProject,
  onResetWorkspaceData,
}) => {
  const [keysDraft, setKeysDraft] = useState<AccessKeysConfig>(accessKeys);
  const [showKeys, setShowKeys] = useState(false);
  const [keysSaved, setKeysSaved] = useState(false);
  const [keysError, setKeysError] = useState<string | null>(null);

  const reviewQueue = projects.filter((p) => p.stage === 'Revisión Docente');

  const handleKeysSave = (e: React.FormEvent) => {
    e.preventDefault();
    setKeysError(null);

    const tercero = keysDraft.tercero.trim();
    const cuarto = keysDraft.cuarto.trim();
    const docente = keysDraft.docente.trim();

    if (tercero.length < 4 || cuarto.length < 4 || docente.length < 4) {
      setKeysError(
        'Todas las claves de acceso deben tener al menos 4 caracteres.'
      );
      return;
    }

    const updated = { tercero, cuarto, docente };
    setKeysDraft(updated);
    onUpdateAccessKeys(updated);
    setKeysSaved(true);
    setTimeout(() => setKeysSaved(false), 2200);
  };

  const handleRestoreDefaultKeys = () => {
    setKeysError(null);
    setKeysDraft(DEFAULT_ACCESS_KEYS);
    onUpdateAccessKeys(DEFAULT_ACCESS_KEYS);
    setKeysSaved(true);
    setTimeout(() => setKeysSaved(false), 2200);
  };

  return (
    <div className="space-y-6">
      {/* Resumen por curso */}
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden transition-colors">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#0D243C] dark:text-[#F5B800]" />
            <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
              Seguimiento por Curso · Especialidad Administración y RR.HH.
            </h2>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Sesión docente: {session.displayName}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="py-3 px-6">Curso</th>
                <th className="py-3 px-4 text-right">Proyectos Totales</th>
                <th className="py-3 px-4 text-right">En Revisión</th>
                <th className="py-3 px-6 text-right">Finalizados</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {COHORTS.map((cohort) => {
                const list = projects.filter((p) => p.section === cohort);
                const rev = list.filter(
                  (p) => p.stage === 'Revisión Docente'
                ).length;
                const fin = list.filter((p) => p.stage === 'Finalizado').length;
                return (
                  <tr
                    key={cohort}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3.5 px-6 font-semibold text-slate-900 dark:text-slate-100">
                      {cohort}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {list.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400 font-semibold">
                      {rev}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                      {fin}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Cola de revisión docente */}
        <section className="lg:col-span-7 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 transition-colors">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <ShieldCheck className="w-5 h-5 text-[#0D243C] dark:text-[#F5B800]" />
            <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
              Proyectos Pendientes de Revisión Docente
            </h3>
          </div>

          {reviewQueue.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No hay proyectos marcados en estado Revisión Docente en este
              momento.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 mt-1">
              {reviewQueue.map((prj) => (
                <div
                  key={prj.id}
                  className="py-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono">{prj.code}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{prj.section}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{prj.leadStudentOrTeam}</span>
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {prj.title}
                    </p>
                    <div className="mt-1">
                      <StageTextIndicator stage={prj.stage} />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProject(prj.id)}
                    className="h-9 px-3.5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Revisar y comentar
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Gestión de Claves de Acceso de los Cursos y Docentes */}
        <section className="lg:col-span-5 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 transition-colors">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-[#0D243C] dark:text-[#F5B800]" />
              <h3 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Claves de Acceso por Nivel
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowKeys(!showKeys)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {showKeys ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Ocultar</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver claves</span>
                </>
              )}
            </button>
          </div>

          <form onSubmit={handleKeysSave} className="space-y-3.5">
            <div>
              <label
                htmlFor="key-3ro"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Clave de Acceso · 3° Medio C
              </label>
              <input
                id="key-3ro"
                type={showKeys ? 'text' : 'password'}
                value={keysDraft.tercero}
                onChange={(e) =>
                  setKeysDraft((prev) => ({ ...prev, tercero: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>

            <div>
              <label
                htmlFor="key-4to"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Clave de Acceso · 4° Medio C
              </label>
              <input
                id="key-4to"
                type={showKeys ? 'text' : 'password'}
                value={keysDraft.cuarto}
                onChange={(e) =>
                  setKeysDraft((prev) => ({ ...prev, cuarto: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>

            <div>
              <label
                htmlFor="key-docente"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Clave de Acceso · Administrador / Docentes
              </label>
              <input
                id="key-docente"
                type={showKeys ? 'text' : 'password'}
                value={keysDraft.docente}
                onChange={(e) =>
                  setKeysDraft((prev) => ({ ...prev, docente: e.target.value }))
                }
                className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
              />
            </div>

            {keysError && (
              <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                {keysError}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleRestoreDefaultKeys}
                className="h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Restaurar predeterminadas
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] whitespace-nowrap cursor-pointer"
              >
                {keysSaved ? 'Claves guardadas' : 'Guardar claves'}
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Estado General de Módulos
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {modules.filter((m) => m.enabled).length} de {modules.length}{' '}
              módulos de la especialidad se encuentran habilitados para los
              estudiantes.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onResetWorkspaceData}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer datos base de demostración</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
