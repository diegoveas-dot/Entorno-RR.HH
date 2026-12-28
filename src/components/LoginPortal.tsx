import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  FolderKanban,
  GraduationCap,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react';
import { INSTITUTION_INFO } from '../data/initialWorkspaceData';
import {
  AccessKeysConfig,
  CourseSection,
  UserRole,
  UserSession,
} from '../types/workspace';
import { InstitutionalInsignia, SpecialtyLogo } from './BrandMarks';

interface LoginPortalProps {
  accessKeys: AccessKeysConfig;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogin: (session: UserSession) => void;
}

interface RoleOption {
  id: UserRole;
  title: string;
  subtitle: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}

const ROLE_OPTIONS: RoleOption[] = [
  {
    id: '3ro_medio',
    title: '3° Medio',
    subtitle: 'Nivel Inicial de Especialidad',
    description:
      'Acceso para estudiantes de 3° Medio C. Gestión de proyectos formativos, selección de personal y clima laboral.',
    icon: BookOpen,
  },
  {
    id: '4to_medio',
    title: '4° Medio',
    subtitle: 'Nivel Avanzado y Egreso TP',
    description:
      'Acceso para estudiantes de 4° Medio C. Proyectos de remuneraciones, legislación laboral y práctica profesional.',
    icon: GraduationCap,
  },
  {
    id: 'docente_admin',
    title: 'Administrador / Docentes',
    subtitle: 'Coordinación y Revisión TP',
    description:
      'Panel de gestión para docentes de especialidad. Configuración de módulos, claves de acceso y seguimiento de cursos.',
    icon: ShieldCheck,
  },
];

export const LoginPortal: React.FC<LoginPortalProps> = ({
  accessKeys,
  theme,
  onToggleTheme,
  onLogin,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('3ro_medio');
  const [courseSection, setCourseSection] =
    useState<CourseSection>('3° Medio C');
  const [accessKeyInput, setAccessKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setAccessKeyInput('');
    setErrorMsg(null);
    if (role === '3ro_medio') {
      setCourseSection('3° Medio C');
    } else if (role === '4to_medio') {
      setCourseSection('4° Medio C');
    } else {
      setCourseSection('Coordinación Docente');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const enteredKey = accessKeyInput.trim();
    if (!enteredKey) {
      setErrorMsg('Ingrese la clave de acceso correspondiente para continuar.');
      return;
    }

    if (selectedRole === '3ro_medio') {
      if (enteredKey !== accessKeys.tercero) {
        setErrorMsg(
          'La clave de acceso para 3° Medio es incorrecta. Verifique con su docente.'
        );
        return;
      }
      onLogin({
        role: '3ro_medio',
        displayName: `Estudiante · ${courseSection}`,
        courseSection,
      });
      return;
    }

    if (selectedRole === '4to_medio') {
      if (enteredKey !== accessKeys.cuarto) {
        setErrorMsg(
          'La clave de acceso para 4° Medio es incorrecta. Verifique con su docente.'
        );
        return;
      }
      onLogin({
        role: '4to_medio',
        displayName: `Estudiante · ${courseSection}`,
        courseSection,
      });
      return;
    }

    if (enteredKey !== accessKeys.docente) {
      setErrorMsg(
        'La clave de acceso docente es incorrecta. Verifique su credencial de coordinación.'
      );
      return;
    }

    onLogin({
      role: 'docente_admin',
      displayName: 'Docente Especialidad RR.HH.',
      courseSection: 'Coordinación Docente',
    });
  };

  return (
    <div className="min-h-screen bg-[#EEF2F6] dark:bg-[#0B1726] text-slate-900 dark:text-slate-100 flex flex-col justify-between transition-colors">
      {/* Franja superior */}
      <header className="w-full border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#08111D]/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <InstitutionalInsignia size={36} />
            <SpecialtyLogo size={36} />
            <span className="font-display font-semibold text-sm sm:text-base text-[#0D243C] dark:text-white tracking-tight truncate">
              {INSTITUTION_INFO.name}
            </span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden sm:inline text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
              Educación Media Técnico-Profesional
            </span>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Cambiar a modo claro'
                  : 'Cambiar a modo oscuro'
              }
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F2035] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#F5B800]" />
                  <span>Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0D243C]" />
                  <span>Oscuro</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Cuerpo principal en dos columnas balanceadas */}
      <main className="flex-1 flex items-center justify-center px-6 py-10 lg:py-14">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Columna izquierda: Identidad Institucional y Especialidad */}
          <section className="lg:col-span-5 flex flex-col justify-between bg-[#0D243C] dark:bg-[#0F2035] text-slate-100 border border-[#0D243C] dark:border-white/10 rounded-xl p-8">
            <div>
              {/* Lockup oficial: Insignia del Liceo + Logo de Especialidad */}
              <div className="flex items-center gap-5 pb-7 border-b border-white/15">
                <div className="flex items-center gap-3.5 shrink-0">
                  <InstitutionalInsignia size={74} />
                  <SpecialtyLogo size={76} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#F5B800] tracking-wide">
                    Especialidad TP
                  </p>
                  <p className="text-sm font-medium text-slate-200 mt-0.5 leading-snug">
                    {INSTITUTION_INFO.name}
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight text-balance">
                  Entorno de Trabajo en Administración y Recursos Humanos
                </h1>
                <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                  Espacio educativo diseñado para organizar proyectos de la
                  especialidad, planificar entregas por curso y construir
                  progresivamente las herramientas técnicas de gestión de
                  personas.
                </p>
              </div>
            </div>

            {/* Puntos clave del entorno */}
            <div className="mt-8 pt-6 border-t border-white/15 space-y-4">
              <div className="flex items-start gap-3">
                <FolderKanban className="w-5 h-5 text-[#F5B800] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Gestión de Proyectos Educativos
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Seguimiento por etapas, tareas de equipo y retroalimentación
                    docente en un solo lugar.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Users className="w-5 h-5 text-[#F5B800] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Accesos Diferenciados por Nivel
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Perfiles dedicados para 3° Medio, 4° Medio y Coordinación
                    Docente de Especialidad.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Columna derecha: Menú de Inicio y Login de Usuario */}
          <section className="lg:col-span-7 bg-white dark:bg-[#111E31] text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 shadow-lg p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D243C] dark:text-white">
                    Inicio de Sesión de Usuario
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Seleccione su nivel o perfil institucional e ingrese la
                    clave de acceso para entrar al dashboard.
                  </p>
                </div>
              </div>

              {/* Selector de 3 Perfiles: 3ro Medio, 4to Medio, Administrador Docentes */}
              <div
                className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6"
                role="radiogroup"
                aria-label="Selección de perfil de acceso"
              >
                {ROLE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = selectedRole === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => handleSelectRole(option.id)}
                      className={`text-left p-4 rounded-lg border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D243C] dark:focus-visible:ring-[#F5B800] ${
                        active
                          ? 'bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] border-[#0D243C] dark:border-[#F5B800]'
                          : 'bg-slate-50 dark:bg-[#0B1524] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            active
                              ? 'text-[#F5B800] dark:text-[#0D243C]'
                              : 'text-[#0D243C] dark:text-[#F5B800]'
                          }`}
                        />
                        <span
                          className={`text-[11px] font-medium ${
                            active
                              ? 'text-[#F5B800] dark:text-[#0D243C]'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {active ? 'Seleccionado' : 'Perfil'}
                        </span>
                      </div>
                      <p className="font-display font-semibold text-base mt-3 leading-tight">
                        {option.title}
                      </p>
                      <p
                        className={`text-xs mt-1 leading-snug ${
                          active
                            ? 'text-slate-200 dark:text-[#0D243C]/85'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {option.subtitle}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Descripción contextual del perfil elegido */}
              <p className="mt-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {ROLE_OPTIONS.find((r) => r.id === selectedRole)?.description}
              </p>

              {/* Formulario de ingreso */}
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="course-section"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      {selectedRole === 'docente_admin'
                        ? 'Área de Acceso'
                        : 'Curso / Letra'}
                    </label>
                    {selectedRole !== 'docente_admin' ? (
                      <select
                        id="course-section"
                        value={courseSection}
                        onChange={(e) =>
                          setCourseSection(e.target.value as CourseSection)
                        }
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20 dark:focus:ring-[#F5B800]/30 focus:border-[#0D243C] dark:focus:border-[#F5B800]"
                      >
                        {selectedRole === '3ro_medio' ? (
                          <option value="3° Medio C">3° Medio C</option>
                        ) : (
                          <option value="4° Medio C">4° Medio C</option>
                        )}
                      </select>
                    ) : (
                      <input
                        id="course-section"
                        type="text"
                        readOnly
                        value="Coordinación Docente"
                        className="w-full h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none"
                      />
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="access-key"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Clave de Acceso
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="access-key"
                        type={showKey ? 'text' : 'password'}
                        value={accessKeyInput}
                        onChange={(e) => setAccessKeyInput(e.target.value)}
                        placeholder="Ingrese clave de acceso"
                        autoComplete="current-password"
                        className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20 dark:focus:ring-[#F5B800]/30 focus:border-[#0D243C] dark:focus:border-[#F5B800]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        aria-label={showKey ? 'Ocultar clave' : 'Mostrar clave'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                      >
                        {showKey ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 px-6 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-sm font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D243C] dark:focus-visible:ring-[#F5B800]"
                  >
                    <span>Ingresar al Entorno</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{INSTITUTION_INFO.specialty}</span>
              <span>{INSTITUTION_INFO.name}</span>
            </div>
          </section>
        </div>
      </main>

      {/* Pie de página institucional */}
      <footer className="w-full border-t border-slate-200 dark:border-white/10 bg-white/80 dark:bg-[#08111D]/80 py-3.5 px-6 text-center text-xs text-slate-600 dark:text-slate-400">
        Aplicación creada por Psicólogo PIE Diego Veas Álvarez · Uso formativo
        técnico-profesional
      </footer>
    </div>
  );
};
