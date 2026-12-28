import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { JOB_CATALOG } from '../../data/hrCatalogData';
import {
  EmployeeStatus,
  ProcessStatus,
  UserSession,
  WorkerRecord,
} from '../../types/workspace';

interface WorkerFormModalProps {
  open: boolean;
  session: UserSession;
  editingWorker?: WorkerRecord | null;
  onClose: () => void;
  onSave: (worker: WorkerRecord) => void;
}

const CUSTOM_JOB_VALUE = '__CUSTOM__';

export const WorkerFormModal: React.FC<WorkerFormModalProps> = ({
  open,
  session,
  editingWorker,
  onClose,
  onSave,
}) => {
  const [processStatus, setProcessStatus] =
    useState<ProcessStatus>('Pendiente');
  const [fullName, setFullName] = useState('');
  const [rut, setRut] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [gender, setGender] = useState('');
  const [selectedJobOption, setSelectedJobOption] = useState('');
  const [customJobTitle, setCustomJobTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeStatus, setEmployeeStatus] =
    useState<EmployeeStatus>('Inactivo');
  const [cvFileName, setCvFileName] = useState('');
  const [backgroundFileName, setBackgroundFileName] = useState('');
  const [assignedCourse, setAssignedCourse] = useState<string>(
    session.courseSection
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (editingWorker) {
      setProcessStatus(editingWorker.processStatus);
      setFullName(editingWorker.fullName);
      setRut(editingWorker.rut);
      setEmail(editingWorker.email);
      setPhone(editingWorker.phone);
      setAddress(editingWorker.address);
      setGender(editingWorker.gender);
      const inCatalog = JOB_CATALOG.some(
        (j) => j.title === editingWorker.jobTitle
      );
      if (inCatalog) {
        setSelectedJobOption(editingWorker.jobTitle);
        setCustomJobTitle('');
      } else {
        setSelectedJobOption(CUSTOM_JOB_VALUE);
        setCustomJobTitle(editingWorker.jobTitle);
      }
      setDepartment(editingWorker.department);
      setEmployeeStatus(editingWorker.employeeStatus);
      setCvFileName(editingWorker.cvFileName || '');
      setBackgroundFileName(editingWorker.backgroundCheckFileName || '');
      setAssignedCourse(editingWorker.createdByCourse || session.courseSection);
    } else {
      setProcessStatus('Pendiente');
      setFullName('');
      setRut('');
      setEmail('');
      setPhone('');
      setAddress('');
      setGender('');
      setSelectedJobOption('');
      setCustomJobTitle('');
      setDepartment('');
      setEmployeeStatus('Inactivo');
      setCvFileName('');
      setBackgroundFileName('');
      setAssignedCourse(
        session.role === 'docente_admin' ? '3° Medio C' : session.courseSection
      );
    }
  }, [open, editingWorker, session.role, session.courseSection]);

  if (!open) return null;

  const handleJobChange = (value: string) => {
    setSelectedJobOption(value);
    if (value === CUSTOM_JOB_VALUE) {
      setDepartment('');
      return;
    }
    const found = JOB_CATALOG.find((j) => j.title === value);
    setDepartment(found ? found.department : '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const resolvedJob =
      selectedJobOption === CUSTOM_JOB_VALUE
        ? customJobTitle.trim()
        : selectedJobOption;

    if (
      !fullName.trim() ||
      !rut.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !gender ||
      !resolvedJob ||
      !department.trim()
    ) {
      setErrorMsg(
        'Complete todos los campos obligatorios (*) antes de guardar.'
      );
      return;
    }

    const record: WorkerRecord = {
      id: editingWorker ? editingWorker.id : `wrk-${Date.now()}`,
      processStatus,
      employeeStatus,
      fullName: fullName.trim(),
      rut: rut.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      gender,
      birthDate: editingWorker?.birthDate,
      nationality: editingWorker?.nationality,
      maritalStatus: editingWorker?.maritalStatus,
      jobTitle: resolvedJob,
      department: department.trim(),
      hireDate: editingWorker?.hireDate,
      baseSalary: editingWorker?.baseSalary,
      afp: editingWorker?.afp || 'AFP Modelo',
      healthSystem: editingWorker?.healthSystem || 'FONASA',
      healthPlanRate: editingWorker?.healthPlanRate ?? 7,
      cvFileName: cvFileName || undefined,
      backgroundCheckFileName: backgroundFileName || undefined,
      healthInfo: editingWorker?.healthInfo || {},
      lifestyleInfo: editingWorker?.lifestyleInfo || {},
      emergencyContacts: editingWorker?.emergencyContacts || [],
      annotations: editingWorker?.annotations || [],
      createdAt: editingWorker?.createdAt || new Date().toISOString().slice(0, 10),
      createdByCourse:
        session.role === 'docente_admin'
          ? assignedCourse
          : editingWorker?.createdByCourse || session.courseSection,
    };

    onSave(record);
    onClose();
  };

  const processMeta =
    processStatus === 'Aprobado'
      ? {
          icon: CheckCircle2,
          color: 'text-emerald-600 dark:text-emerald-400',
          desc: 'Candidato aprobado para contratación',
        }
      : processStatus === 'Rechazado'
        ? {
            icon: XCircle,
            color: 'text-red-600 dark:text-red-400',
            desc: 'Proceso finalizado como no seleccionado',
          }
        : {
            icon: Clock,
            color: 'text-amber-600 dark:text-amber-400',
            desc: 'En proceso de evaluación',
          };

  const ProcessIcon = processMeta.icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="worker-modal-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#111E31] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl my-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2
              id="worker-modal-title"
              className="font-display text-lg font-bold text-[#0D243C] dark:text-white"
            >
              {editingWorker ? 'Editar Persona' : 'Agregar Nueva Persona'}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Complete todos los campos para registrar una nueva persona.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-md cursor-pointer"
            aria-label="Cerrar ventana"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-6 max-h-[78vh] overflow-y-auto"
        >
          {/* Estado del Proceso */}
          <fieldset className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <legend className="px-2 font-display text-sm font-bold text-[#0D243C] dark:text-white">
              Estado del Proceso
            </legend>

            <div className="flex items-center gap-3 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524]">
              <ProcessIcon className={`w-5 h-5 shrink-0 ${processMeta.color}`} />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {processStatus}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {processMeta.desc}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wrk-process-status"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Estado *
                </label>
                <select
                  id="wrk-process-status"
                  value={processStatus}
                  onChange={(e) =>
                    setProcessStatus(e.target.value as ProcessStatus)
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Aprobado">Aprobado</option>
                  <option value="Rechazado">Rechazado</option>
                </select>
              </div>

              {session.role === 'docente_admin' && (
                <div>
                  <label
                    htmlFor="wrk-course"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Curso Propietario
                  </label>
                  <select
                    id="wrk-course"
                    value={assignedCourse}
                    onChange={(e) => setAssignedCourse(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                  >
                    <option value="3° Medio C">3° Medio C</option>
                    <option value="4° Medio C">4° Medio C</option>
                    <option value="Coordinación Docente">
                      Coordinación Docente
                    </option>
                  </select>
                </div>
              )}
            </div>
          </fieldset>

          {/* Información Personal */}
          <fieldset className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <legend className="px-2 font-display text-sm font-bold text-[#0D243C] dark:text-white">
              Información Personal
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wrk-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Nombre Completo *
                </label>
                <input
                  id="wrk-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej: María González López"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="wrk-rut"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  RUT *
                </label>
                <input
                  id="wrk-rut"
                  type="text"
                  value={rut}
                  onChange={(e) => setRut(e.target.value)}
                  placeholder="Ej: 12.345.678-9"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="wrk-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Correo *
                </label>
                <input
                  id="wrk-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nombre@empresa.cl"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="wrk-phone"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Teléfono *
                </label>
                <input
                  id="wrk-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+56 9 8765 4321"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="wrk-address"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Dirección *
                </label>
                <input
                  id="wrk-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ej: Av. Colón 1250, Talcahuano"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                />
              </div>

              <div>
                <label
                  htmlFor="wrk-gender"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Género *
                </label>
                <select
                  id="wrk-gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                >
                  <option value="">Selecciona</option>
                  <option value="Femenino">Femenino</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Otro">Otro / Prefiero no indicar</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Información Laboral */}
          <fieldset className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <legend className="px-2 font-display text-sm font-bold text-[#0D243C] dark:text-white">
              Información Laboral
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wrk-job"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Cargo *
                </label>
                <select
                  id="wrk-job"
                  value={selectedJobOption}
                  onChange={(e) => handleJobChange(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                >
                  <option value="">Selecciona un cargo...</option>
                  {JOB_CATALOG.map((job) => (
                    <option key={job.title} value={job.title}>
                      {job.title}
                    </option>
                  ))}
                  <option value={CUSTOM_JOB_VALUE}>
                    Otro cargo (especificar)
                  </option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="wrk-dept"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Departamento
                </label>
                <input
                  id="wrk-dept"
                  type="text"
                  value={department}
                  readOnly={selectedJobOption !== CUSTOM_JOB_VALUE}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Se asigna automáticamente"
                  className={`w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none ${
                    selectedJobOption !== CUSTOM_JOB_VALUE
                      ? 'bg-slate-50 dark:bg-[#0B1524]/70'
                      : 'bg-white dark:bg-[#0B1524] focus:ring-2 focus:ring-[#65A30D]/30'
                  }`}
                />
              </div>

              {selectedJobOption === CUSTOM_JOB_VALUE && (
                <div className="sm:col-span-2">
                  <label
                    htmlFor="wrk-custom-job"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                  >
                    Nombre del Cargo Personalizado *
                  </label>
                  <input
                    id="wrk-custom-job"
                    type="text"
                    value={customJobTitle}
                    onChange={(e) => setCustomJobTitle(e.target.value)}
                    placeholder="Ej: Analista de Bienestar Laboral"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="wrk-emp-status"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Estado General *
                </label>
                <select
                  id="wrk-emp-status"
                  value={employeeStatus}
                  onChange={(e) =>
                    setEmployeeStatus(e.target.value as EmployeeStatus)
                  }
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#65A30D]/30"
                >
                  <option value="Inactivo">Inactivo</option>
                  <option value="Activo">Activo</option>
                </select>
              </div>
            </div>
          </fieldset>

          {/* Documentos (Opcional) */}
          <fieldset className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <legend className="px-2 font-display text-sm font-bold text-[#0D243C] dark:text-white">
              Documentos (Opcional)
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Currículum Vitae
                </span>
                <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1524] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#0D243C] dark:text-[#F5B800] shrink-0" />
                  <span className="truncate">
                    {cvFileName || 'Subir CV (PDF, DOC, DOCX)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setCvFileName(file.name);
                    }}
                  />
                </label>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Certificado de Antecedentes
                </span>
                <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1524] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#0D243C] dark:text-[#F5B800] shrink-0" />
                  <span className="truncate">
                    {backgroundFileName || 'Subir Certificado (PDF)'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setBackgroundFileName(file.name);
                    }}
                  />
                </label>
              </div>
            </div>
          </fieldset>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
            >
              {errorMsg}
            </div>
          )}

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {editingWorker ? 'Guardar Cambios' : 'Agregar Persona'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
