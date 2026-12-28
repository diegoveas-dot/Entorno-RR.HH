import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  Trash2,
  Users,
} from 'lucide-react';
import {
  PRIOR_NOTICE_OPTIONS,
  TERMINATION_CAUSES,
  formatCLP,
} from '../../data/hrCatalogData';
import { SettlementRecord, WorkerRecord } from '../../types/workspace';

interface SettlementViewProps {
  workers: WorkerRecord[];
  settlements: SettlementRecord[];
  onConfirmSettlement: (settlement: SettlementRecord) => void;
  onDeleteSettlement: (id: string) => void;
  onGoToWorkers: () => void;
}

const STEPS = [
  { id: 1, label: 'Trabajador', icon: Users },
  { id: 2, label: 'Servicio', icon: Clock },
  { id: 3, label: 'Pagos', icon: DollarSign },
  { id: 4, label: 'Resumen', icon: CheckCircle2 },
];

export const SettlementView: React.FC<SettlementViewProps> = ({
  workers,
  settlements,
  onConfirmSettlement,
  onDeleteSettlement,
  onGoToWorkers,
}) => {
  const [step, setStep] = useState(1);
  const [workerId, setWorkerId] = useState('');
  const [terminationDate, setTerminationDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [lastWorkedDay, setLastWorkedDay] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [terminationCause, setTerminationCause] = useState('');
  const [priorNoticeType, setPriorNoticeType] = useState('');

  // Paso 2: Tiempo de servicio & feriado
  const [yearsOfService, setYearsOfService] = useState<number>(0);
  const [pendingVacationDays, setPendingVacationDays] = useState<number>(0);
  const [referenceSalary, setReferenceSalary] = useState<number>(500000);

  // Paso 3: Montos
  const [yearsIndemnity, setYearsIndemnity] = useState<number>(0);
  const [priorNoticeIndemnity, setPriorNoticeIndemnity] = useState<number>(0);
  const [proportionalVacationPay, setProportionalVacationPay] =
    useState<number>(0);
  const [pendingDaysPay, setPendingDaysPay] = useState<number>(0);
  const [otherAdditions, setOtherAdditions] = useState<number>(0);
  const [otherDeductions, setOtherDeductions] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const [confirmedMsg, setConfirmedMsg] = useState(false);

  const eligibleWorkers = useMemo(
    () => workers.filter((w) => w.employeeStatus !== 'Finiquitado'),
    [workers]
  );

  const selectedWorker = useMemo(
    () => workers.find((w) => w.id === workerId) || null,
    [workers, workerId]
  );

  const handleSelectWorker = (id: string) => {
    setWorkerId(id);
    const w = workers.find((x) => x.id === id);
    if (!w) return;
    const sal = w.baseSalary || 500000;
    setReferenceSalary(sal);
    if (w.hireDate && terminationDate) {
      const start = new Date(w.hireDate);
      const end = new Date(terminationDate);
      const diffDays = Math.max(
        0,
        Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
      );
      const years = Math.min(11, Math.floor(diffDays / 365));
      setYearsOfService(years);
      const vacDays = Number((((diffDays % 365) / 365) * 15).toFixed(1));
      setPendingVacationDays(vacDays);
      setProportionalVacationPay(Math.round((sal / 30) * vacDays));
    }
  };

  const recalculateSuggestedAmounts = (
    nextCause: string,
    nextNotice: string,
    nextYears: number,
    nextVacDays: number,
    nextSal: number
  ) => {
    const isArt161 = nextCause.startsWith('Art. 161');
    setYearsIndemnity(isArt161 ? nextYears * nextSal : 0);
    setPriorNoticeIndemnity(
      isArt161 && nextNotice.startsWith('Sin aviso previo') ? nextSal : 0
    );
    setProportionalVacationPay(Math.round((nextSal / 30) * nextVacDays));
  };

  const totalSettlement = Math.max(
    0,
    yearsIndemnity +
      priorNoticeIndemnity +
      proportionalVacationPay +
      pendingDaysPay +
      otherAdditions -
      otherDeductions
  );

  const canAdvanceStep1 = Boolean(
    selectedWorker && terminationDate && lastWorkedDay && terminationCause
  );

  const handleConfirm = () => {
    if (!selectedWorker) return;
    const record: SettlementRecord = {
      id: `fin-${Date.now()}`,
      workerId: selectedWorker.id,
      workerName: selectedWorker.fullName,
      workerRut: selectedWorker.rut,
      jobTitle: selectedWorker.jobTitle,
      hireDate: selectedWorker.hireDate || selectedWorker.createdAt,
      terminationDate,
      lastWorkedDay,
      terminationCause,
      priorNoticeType: priorNoticeType || 'No especificado',
      yearsOfService,
      pendingVacationDays,
      referenceSalary,
      yearsIndemnity,
      priorNoticeIndemnity,
      proportionalVacationPay,
      pendingDaysPay,
      otherAdditions,
      otherDeductions,
      totalSettlement,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onConfirmSettlement(record);
    setConfirmedMsg(true);
    setWorkerId('');
    setTimeout(() => setConfirmedMsg(false), 3000);
  };

  const handleDownloadSettlement = (s: SettlementRecord) => {
    const lines = [
      'FINIQUITO DE CONTRATO DE TRABAJO',
      '====================================================',
      `Trabajador/a: ${s.workerName}`,
      `RUT: ${s.workerRut}`,
      `Cargo: ${s.jobTitle}`,
      `Fecha de Ingreso: ${s.hireDate}`,
      `Fecha de Terminación: ${s.terminationDate}`,
      `Último Día Trabajado: ${s.lastWorkedDay}`,
      `Causal Legal: ${s.terminationCause}`,
      `Aviso Previo: ${s.priorNoticeType}`,
      '',
      'DETALLE DE HABERES DE FINIQUITO:',
      `  Indemnización Años de Servicio (${s.yearsOfService} años): ${formatCLP(s.yearsIndemnity)}`,
      `  Indemnización Sustitutiva Aviso Previo: ${formatCLP(s.priorNoticeIndemnity)}`,
      `  Feriado Proporcional (${s.pendingVacationDays} días): ${formatCLP(s.proportionalVacationPay)}`,
      `  Días Trabajados Pendientes: ${formatCLP(s.pendingDaysPay)}`,
      `  Otros Haberes: ${formatCLP(s.otherAdditions)}`,
      `  Descuentos Legales / Autorizados: -${formatCLP(s.otherDeductions)}`,
      '',
      `TOTAL LÍQUIDO FINIQUITO: ${formatCLP(s.totalSettlement)}`,
    ];
    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Finiquito_${s.workerName.replace(/\s+/g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Stepper superior */}
      <nav
        aria-label="Pasos de finiquito"
        className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 overflow-x-auto"
      >
        <ol className="flex items-center justify-between min-w-[520px] gap-2">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            const active = step === s.id;
            const done = step > s.id;
            return (
              <React.Fragment key={s.id}>
                <li>
                  <button
                    type="button"
                    disabled={s.id > 1 && !canAdvanceStep1}
                    onClick={() => setStep(s.id)}
                    className={`flex items-center gap-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      active
                        ? 'text-[#65A30D] dark:text-[#A3E635]'
                        : done
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span
                      className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 ${
                        active
                          ? 'border-[#65A30D] bg-lime-50 dark:bg-lime-950/40 text-[#65A30D] dark:text-[#A3E635]'
                          : done
                            ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400'
                            : 'border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="whitespace-nowrap">{s.label}</span>
                  </button>
                </li>
                {idx < STEPS.length - 1 && (
                  <li
                    aria-hidden="true"
                    className="flex-1 h-px bg-slate-200 dark:bg-slate-700 min-w-[20px]"
                  />
                )}
              </React.Fragment>
            );
          })}
        </ol>
      </nav>

      {/* Cabecera */}
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-lg bg-lime-50 dark:bg-lime-950/40 flex items-center justify-center shrink-0">
          <Users className="w-5 h-5 text-[#65A30D] dark:text-[#A3E635]" />
        </span>
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0D243C] dark:text-white">
            Finiquito
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Paso {step}: {STEPS[step - 1].label}
          </p>
        </div>
      </div>

      {/* Dos columnas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          {confirmedMsg && (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              Finiquito registrado. El trabajador ha pasado a estado Finiquitado
              y sus contratos vigentes fueron finalizados.
            </div>
          )}

          {eligibleWorkers.length === 0 && step === 1 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-[#0D243C] dark:text-white">
                No hay trabajadores disponibles para finiquitar
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Agregue trabajadores en Base de Trabajadores para poder simular
                un término de relación laboral.
              </p>
              <button
                type="button"
                onClick={onGoToWorkers}
                className="mt-4 inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#65A30D] text-white text-xs font-semibold cursor-pointer"
              >
                Ir a Base de Trabajadores
              </button>
            </div>
          ) : (
            <>
              {/* PASO 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="fin-worker"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Trabajador *
                    </label>
                    <select
                      id="fin-worker"
                      value={workerId}
                      onChange={(e) => handleSelectWorker(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    >
                      <option value="">Seleccione un empleado...</option>
                      {eligibleWorkers.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.fullName} · {w.rut} ({w.jobTitle})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="fin-term-date"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Fecha de Terminación *
                      </label>
                      <input
                        id="fin-term-date"
                        type="date"
                        value={terminationDate}
                        onChange={(e) => setTerminationDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-last-day"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Último Día Trabajado *
                      </label>
                      <input
                        id="fin-last-day"
                        type="date"
                        value={lastWorkedDay}
                        onChange={(e) => setLastWorkedDay(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fin-cause"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Causal de Término de Contrato *
                    </label>
                    <select
                      id="fin-cause"
                      value={terminationCause}
                      onChange={(e) => {
                        setTerminationCause(e.target.value);
                        recalculateSuggestedAmounts(
                          e.target.value,
                          priorNoticeType,
                          yearsOfService,
                          pendingVacationDays,
                          referenceSalary
                        );
                      }}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    >
                      <option value="">Seleccione una causal...</option>
                      {TERMINATION_CAUSES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="fin-notice"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Tipo de Aviso Previo
                    </label>
                    <select
                      id="fin-notice"
                      value={priorNoticeType}
                      onChange={(e) => {
                        setPriorNoticeType(e.target.value);
                        recalculateSuggestedAmounts(
                          terminationCause,
                          e.target.value,
                          yearsOfService,
                          pendingVacationDays,
                          referenceSalary
                        );
                      }}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    >
                      <option value="">Seleccione tipo de aviso...</option>
                      {PRIOR_NOTICE_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* PASO 2 */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="fin-years"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Años de Servicio (tope 11)
                      </label>
                      <input
                        id="fin-years"
                        type="number"
                        min={0}
                        max={11}
                        value={yearsOfService}
                        onChange={(e) => {
                          const y = Number(e.target.value) || 0;
                          setYearsOfService(y);
                          recalculateSuggestedAmounts(
                            terminationCause,
                            priorNoticeType,
                            y,
                            pendingVacationDays,
                            referenceSalary
                          );
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-vac"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Días Feriado Proporcional
                      </label>
                      <input
                        id="fin-vac"
                        type="number"
                        step={0.1}
                        min={0}
                        value={pendingVacationDays}
                        onChange={(e) => {
                          const d = Number(e.target.value) || 0;
                          setPendingVacationDays(d);
                          recalculateSuggestedAmounts(
                            terminationCause,
                            priorNoticeType,
                            yearsOfService,
                            d,
                            referenceSalary
                          );
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-ref-sal"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Última Remuneración Base
                      </label>
                      <input
                        id="fin-ref-sal"
                        type="number"
                        min={0}
                        value={referenceSalary}
                        onChange={(e) => {
                          const s = Number(e.target.value) || 0;
                          setReferenceSalary(s);
                          recalculateSuggestedAmounts(
                            terminationCause,
                            priorNoticeType,
                            yearsOfService,
                            pendingVacationDays,
                            s
                          );
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="fin-ind-years"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Indemnización Años de Servicio (CLP)
                      </label>
                      <input
                        id="fin-ind-years"
                        type="number"
                        min={0}
                        value={yearsIndemnity}
                        onChange={(e) =>
                          setYearsIndemnity(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-ind-notice"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Indemnización Sustitutiva Aviso Previo
                      </label>
                      <input
                        id="fin-ind-notice"
                        type="number"
                        min={0}
                        value={priorNoticeIndemnity}
                        onChange={(e) =>
                          setPriorNoticeIndemnity(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-ind-vac"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Feriado Proporcional (CLP)
                      </label>
                      <input
                        id="fin-ind-vac"
                        type="number"
                        min={0}
                        value={proportionalVacationPay}
                        onChange={(e) =>
                          setProportionalVacationPay(
                            Number(e.target.value) || 0
                          )
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-pending-days"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Días Trabajados Pendientes (CLP)
                      </label>
                      <input
                        id="fin-pending-days"
                        type="number"
                        min={0}
                        value={pendingDaysPay}
                        onChange={(e) =>
                          setPendingDaysPay(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-add"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Otros Haberes (CLP)
                      </label>
                      <input
                        id="fin-add"
                        type="number"
                        min={0}
                        value={otherAdditions}
                        onChange={(e) =>
                          setOtherAdditions(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="fin-ded"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Descuentos (CLP)
                      </label>
                      <input
                        id="fin-ded"
                        type="number"
                        min={0}
                        value={otherDeductions}
                        onChange={(e) =>
                          setOtherDeductions(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="fin-notes"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Observaciones del Finiquito
                    </label>
                    <textarea
                      id="fin-notes"
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Notas adicionales o acuerdos de pago..."
                      className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>
              )}

              {/* PASO 4 */}
              {step === 4 && selectedWorker && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Al confirmar, <strong>{selectedWorker.fullName}</strong>{' '}
                      pasará a estado <strong>Finiquitado</strong> en la Base de
                      Trabajadores y sus contratos vigentes quedarán finalizados.
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] p-4 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span>Indemnización Años de Servicio:</span>
                      <span className="font-mono tabular-nums font-semibold">
                        {formatCLP(yearsIndemnity)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Indemnización Aviso Previo:</span>
                      <span className="font-mono tabular-nums font-semibold">
                        {formatCLP(priorNoticeIndemnity)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Feriado Proporcional:</span>
                      <span className="font-mono tabular-nums font-semibold">
                        {formatCLP(proportionalVacationPay)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Días Trabajados y Otros Haberes:</span>
                      <span className="font-mono tabular-nums font-semibold">
                        {formatCLP(pendingDaysPay + otherAdditions)}
                      </span>
                    </div>
                    <div className="flex justify-between text-red-600 dark:text-red-400">
                      <span>Descuentos:</span>
                      <span className="font-mono tabular-nums font-semibold">
                        -{formatCLP(otherDeductions)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between text-base font-bold text-[#0D243C] dark:text-white">
                      <span>Total a Pagar Finiquito:</span>
                      <span className="font-mono tabular-nums text-[#65A30D] dark:text-[#A3E635]">
                        {formatCLP(totalSettlement)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Confirmar Finiquito y Desvincular</span>
                  </button>
                </div>
              )}

              {/* Controles de navegación */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                {step < 4 && (
                  <button
                    type="button"
                    disabled={step === 1 && !canAdvanceStep1}
                    onClick={() => setStep((s) => Math.min(4, s + 1))}
                    className="inline-flex items-center gap-1.5 h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold disabled:opacity-45 cursor-pointer"
                  >
                    <span>Siguiente</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        {/* Tarjeta derecha: Información del Trabajador */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white pb-3 border-b border-slate-200 dark:border-slate-800">
            Información del Trabajador
          </h2>

          {!selectedWorker ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Seleccione un trabajador para ver sus datos contractuales y
              laborales.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Nombre</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedWorker.fullName}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">RUT</p>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedWorker.rut}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Cargo</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedWorker.jobTitle}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  Departamento
                </p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedWorker.department}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  Fecha Ingreso
                </p>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                  {selectedWorker.hireDate || 'Sin contrato previo'}
                </p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">
                  Salario Base
                </p>
                <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {formatCLP(selectedWorker.baseSalary)}
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Historial de Finiquitos */}
      {settlements.length > 0 && (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
              Finiquitos Emitidos ({settlements.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-6">Trabajador</th>
                  <th className="py-3 px-4">Causal</th>
                  <th className="py-3 px-4">Fecha Término</th>
                  <th className="py-3 px-4 text-right">Total Finiquito</th>
                  <th className="py-3 px-6 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {settlements.map((s) => (
                  <tr
                    key={s.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-6">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {s.workerName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                        {s.workerRut}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 max-w-xs truncate">
                      {s.terminationCause}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {s.terminationDate}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                      {formatCLP(s.totalSettlement)}
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDownloadSettlement(s)}
                        className="p-2 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 rounded-lg cursor-pointer"
                        title="Descargar finiquito"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSettlement(s.id)}
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                        title="Eliminar registro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
