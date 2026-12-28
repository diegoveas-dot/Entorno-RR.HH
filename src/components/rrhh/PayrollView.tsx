import React, { useMemo, useState } from 'react';
import {
  Banknote,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  Plus,
  Receipt,
  Trash2,
  Users,
} from 'lucide-react';
import {
  AFP_OPTIONS,
  HEALTH_OPTIONS,
  MONTHS_ES,
  formatCLP,
} from '../../data/hrCatalogData';
import {
  ContractRecord,
  PayrollLineItem,
  PayrollRecord,
  SimulatedCompany,
  WorkerRecord,
} from '../../types/workspace';
import { generatePayrollPdf } from '../../utils/payrollPdfGenerator';

interface PayrollViewProps {
  workers: WorkerRecord[];
  contracts: ContractRecord[];
  payrolls: PayrollRecord[];
  companies?: SimulatedCompany[];
  activeCompanyId?: string | null;
  onSavePayroll: (payroll: PayrollRecord) => void;
  onDeletePayroll: (id: string) => void;
  onGoToWorkers: () => void;
}

const STEPS = [
  { id: 1, label: 'Trabajador', icon: Users },
  { id: 2, label: 'Horas Extra', icon: Clock },
  { id: 3, label: 'Haberes', icon: DollarSign },
  { id: 4, label: 'Descuentos', icon: Receipt },
  { id: 5, label: 'Resumen', icon: CheckCircle2 },
];

export const PayrollView: React.FC<PayrollViewProps> = ({
  workers,
  contracts,
  payrolls,
  companies = [],
  activeCompanyId = null,
  onSavePayroll,
  onDeletePayroll,
  onGoToWorkers,
}) => {
  const [step, setStep] = useState<number>(1);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('');
  const [month, setMonth] = useState<string>('');
  const [year, setYear] = useState<string>(String(new Date().getFullYear()));

  // Paso 2: Sueldo base & horas extra
  const [baseSalary, setBaseSalary] = useState<number>(0);
  const [weeklyHours, setWeeklyHours] = useState<number>(40);
  const [overtimeHours, setOvertimeHours] = useState<number>(0);

  // Paso 3: Haberes
  const [applyGratification, setApplyGratification] = useState<boolean>(true);
  const [extraTaxableItems, setExtraTaxableItems] = useState<PayrollLineItem[]>(
    []
  );
  const [newTaxableLabel, setNewTaxableLabel] = useState('');
  const [newTaxableAmount, setNewTaxableAmount] = useState('');

  const [colacionAmount, setColacionAmount] = useState<number>(40000);
  const [movilizacionAmount, setMovilizacionAmount] = useState<number>(40000);
  const [extraNonTaxableItems, setExtraNonTaxableItems] = useState<
    PayrollLineItem[]
  >([]);
  const [newNonTaxableLabel, setNewNonTaxableLabel] = useState('');
  const [newNonTaxableAmount, setNewNonTaxableAmount] = useState('');

  // Paso 4: Descuentos
  const [afpName, setAfpName] = useState<string>(AFP_OPTIONS[3].name);
  const [afpRate, setAfpRate] = useState<number>(AFP_OPTIONS[3].rate);
  const [healthName, setHealthName] = useState<string>(HEALTH_OPTIONS[0].name);
  const [healthRate, setHealthRate] = useState<number>(
    HEALTH_OPTIONS[0].defaultRate
  );
  const [afcRate, setAfcRate] = useState<number>(0.6);
  const [incomeTax, setIncomeTax] = useState<number>(0);
  const [otherDiscounts, setOtherDiscounts] = useState<PayrollLineItem[]>([]);
  const [newDiscountLabel, setNewDiscountLabel] = useState('');
  const [newDiscountAmount, setNewDiscountAmount] = useState('');

  const [savedNotice, setSavedNotice] = useState(false);

  const selectedWorker = useMemo(
    () => workers.find((w) => w.id === selectedWorkerId) || null,
    [workers, selectedWorkerId]
  );

  const handleSelectWorker = (id: string) => {
    setSelectedWorkerId(id);
    const worker = workers.find((w) => w.id === id);
    if (!worker) return;

    const activeContract = contracts.find(
      (c) => c.workerId === id && c.status === 'Vigente'
    );
    const resolvedSalary = activeContract?.salary ?? worker.baseSalary ?? 500000;
    setBaseSalary(resolvedSalary);
    if (worker.afp) {
      setAfpName(worker.afp);
      const foundAfp = AFP_OPTIONS.find((a) => a.name === worker.afp);
      if (foundAfp) setAfpRate(foundAfp.rate);
    }
    if (worker.healthSystem) {
      setHealthName(worker.healthSystem);
      setHealthRate(worker.healthPlanRate ?? 7);
    }
    if (activeContract?.contractType === 'Plazo Fijo') {
      setAfcRate(0);
    } else {
      setAfcRate(0.6);
    }
  };

  // Cálculos en tiempo real
  const hourlyFactor = weeklyHours === 44 ? 0.0077777 : 0.0085565;
  const overtimeAmount = Math.round(
    baseSalary * hourlyFactor * overtimeHours
  );
  const gratificationAmount = applyGratification
    ? Math.round(baseSalary * 0.25)
    : 0;

  const extraTaxableSum = extraTaxableItems.reduce(
    (sum, item) => sum + item.amount,
    0
  );
  const totalTaxable =
    baseSalary + overtimeAmount + gratificationAmount + extraTaxableSum;

  const extraNonTaxableSum = extraNonTaxableItems.reduce(
    (sum, item) => sum + item.amount,
    0
  );
  const totalNonTaxable =
    colacionAmount + movilizacionAmount + extraNonTaxableSum;

  const totalEarnings = totalTaxable + totalNonTaxable;

  const afpDiscount = Math.round((totalTaxable * afpRate) / 100);
  const healthDiscount = Math.round((totalTaxable * healthRate) / 100);
  const afcDiscount = Math.round((totalTaxable * afcRate) / 100);
  const otherDiscountsSum = otherDiscounts.reduce(
    (sum, item) => sum + item.amount,
    0
  );
  const totalDiscounts =
    afpDiscount + healthDiscount + afcDiscount + incomeTax + otherDiscountsSum;

  const netSalary = Math.max(0, totalEarnings - totalDiscounts);

  const canAdvanceFromStep1 = Boolean(selectedWorker && month && year);

  const handleAddItem = (
    listSetter: React.Dispatch<React.SetStateAction<PayrollLineItem[]>>,
    label: string,
    amountStr: string,
    clearLabel: () => void,
    clearAmount: () => void
  ) => {
    const val = Number(amountStr);
    if (!label.trim() || Number.isNaN(val) || val <= 0) return;
    listSetter((prev) => [
      ...prev,
      { id: `item-${Date.now()}`, label: label.trim(), amount: val },
    ]);
    clearLabel();
    clearAmount();
  };

  const buildPayrollRecord = (): PayrollRecord | null => {
    if (!selectedWorker || !month || !year) return null;
    return {
      id: `pay-${Date.now()}`,
      workerId: selectedWorker.id,
      workerName: selectedWorker.fullName,
      workerRut: selectedWorker.rut,
      jobTitle: selectedWorker.jobTitle,
      month,
      year,
      baseSalary,
      weeklyHours,
      overtimeHours,
      overtimeAmount,
      gratificationAmount,
      extraTaxableItems,
      colacionAmount,
      movilizacionAmount,
      extraNonTaxableItems,
      afpName,
      afpRate,
      afpDiscount,
      healthName,
      healthRate,
      healthDiscount,
      afcRate,
      afcDiscount,
      incomeTax,
      otherDiscounts,
      totalTaxable,
      totalNonTaxable,
      totalEarnings,
      totalDiscounts,
      netSalary,
      createdAt: new Date().toISOString().slice(0, 10),
    };
  };

  const handleSavePayroll = () => {
    const record = buildPayrollRecord();
    if (!record) return;
    onSavePayroll(record);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleDownloadPayroll = (p: PayrollRecord) => {
    const worker = workers.find((w) => w.id === p.workerId) ?? null;
    const contract =
      contracts.find(
        (c) => c.workerId === p.workerId && c.status === 'Vigente'
      ) ??
      contracts.find((c) => c.workerId === p.workerId) ??
      null;
    generatePayrollPdf(p, worker, contract, companies, activeCompanyId);
  };

  const handleDownloadCurrentDraft = () => {
    const draft = buildPayrollRecord();
    if (!draft) return;
    handleDownloadPayroll(draft);
  };

  return (
    <div className="space-y-6">
      {/* Stepper superior */}
      <nav
        aria-label="Pasos de liquidación de sueldo"
        className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 overflow-x-auto"
      >
        <ol className="flex items-center justify-between min-w-[600px] gap-2">
          {STEPS.map((s, idx) => {
            const Icon = s.icon;
            const active = step === s.id;
            const done = step > s.id;
            return (
              <React.Fragment key={s.id}>
                <li>
                  <button
                    type="button"
                    disabled={s.id > 1 && !canAdvanceFromStep1}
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

      {/* Grilla de dos columnas: Paso Activo + Resumen de Liquidación */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <span className="w-10 h-10 rounded-lg bg-lime-50 dark:bg-lime-950/40 flex items-center justify-center shrink-0">
              <Banknote className="w-5 h-5 text-[#65A30D] dark:text-[#A3E635]" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-[#0D243C] dark:text-white">
                Liquidación de Sueldo
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Paso {step}: {STEPS[step - 1].label}
              </p>
            </div>
          </div>

          {workers.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-[#0D243C] dark:text-white">
                No existen trabajadores registrados en la base
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Agregue trabajadores en Base de Trabajadores para calcular sus
                remuneraciones.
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
                      htmlFor="pay-worker"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Trabajador
                    </label>
                    <select
                      id="pay-worker"
                      value={selectedWorkerId}
                      onChange={(e) => handleSelectWorker(e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                    >
                      <option value="">Seleccionar trabajador</option>
                      {workers.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.fullName} · {w.rut} ({w.jobTitle} - {w.employeeStatus})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedWorker && (
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <p className="text-slate-500 dark:text-slate-400">
                          Cargo
                        </p>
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
                          RUT
                        </p>
                        <p className="font-mono font-semibold text-slate-900 dark:text-white mt-0.5">
                          {selectedWorker.rut}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="pay-month"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Mes
                      </label>
                      <select
                        id="pay-month"
                        value={month}
                        onChange={(e) => setMonth(e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                      >
                        <option value="">Seleccionar mes</option>
                        {MONTHS_ES.map((m) => (
                          <option key={m} value={m}>
                            {m}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="pay-year"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Año
                      </label>
                      <input
                        id="pay-year"
                        type="number"
                        min={2020}
                        max={2040}
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        className="w-full h-11 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* PASO 2 */}
              {step === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="pay-base"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Sueldo Base (CLP)
                      </label>
                      <input
                        id="pay-base"
                        type="number"
                        min={0}
                        value={baseSalary}
                        onChange={(e) => setBaseSalary(Number(e.target.value) || 0)}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pay-weekly"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Jornada Semanal
                      </label>
                      <select
                        id="pay-weekly"
                        value={weeklyHours}
                        onChange={(e) => setWeeklyHours(Number(e.target.value))}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                      >
                        <option value={40}>40 horas semanales</option>
                        <option value={44}>44 horas semanales</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="pay-ot"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Horas Extra (50%)
                      </label>
                      <input
                        id="pay-ot"
                        type="number"
                        min={0}
                        step={0.5}
                        value={overtimeHours}
                        onChange={(e) =>
                          setOvertimeHours(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-300">
                      Monto calculado por horas extraordinarias:
                    </span>
                    <span className="font-mono font-bold text-[#0D243C] dark:text-white tabular-nums">
                      {formatCLP(overtimeAmount)}
                    </span>
                  </div>
                </div>
              )}

              {/* PASO 3 */}
              {step === 3 && (
                <div className="space-y-6">
                  {/* Imponibles */}
                  <div className="space-y-3">
                    <h3 className="font-display text-sm font-bold text-[#0D243C] dark:text-white">
                      Haberes Imponibles
                    </h3>
                    <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={applyGratification}
                        onChange={(e) =>
                          setApplyGratification(e.target.checked)
                        }
                        className="rounded border-slate-300"
                      />
                      <span>
                        Incluir Gratificación Legal (25% del sueldo base:{' '}
                        <strong className="font-mono tabular-nums">
                          {formatCLP(gratificationAmount)}
                        </strong>
                        )
                      </span>
                    </label>

                    <div className="flex flex-wrap sm:flex-nowrap gap-2">
                      <input
                        type="text"
                        value={newTaxableLabel}
                        onChange={(e) => setNewTaxableLabel(e.target.value)}
                        placeholder="Ej. Bono de responsabilidad"
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newTaxableAmount}
                        onChange={(e) => setNewTaxableAmount(e.target.value)}
                        placeholder="Monto CLP"
                        className="w-32 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleAddItem(
                            setExtraTaxableItems,
                            newTaxableLabel,
                            newTaxableAmount,
                            () => setNewTaxableLabel(''),
                            () => setNewTaxableAmount('')
                          )
                        }
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {extraTaxableItems.length > 0 && (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                        {extraTaxableItems.map((it) => (
                          <div
                            key={it.id}
                            className="px-3 py-2 flex items-center justify-between text-xs"
                          >
                            <span>{it.label}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono tabular-nums font-semibold">
                                {formatCLP(it.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraTaxableItems((prev) =>
                                    prev.filter((x) => x.id !== it.id)
                                  )
                                }
                                className="text-red-600 dark:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* No imponibles */}
                  <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h3 className="font-display text-sm font-bold text-[#0D243C] dark:text-white">
                      Haberes No Imponibles
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="pay-colacion"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Asignación de Colación (CLP)
                        </label>
                        <input
                          id="pay-colacion"
                          type="number"
                          min={0}
                          value={colacionAmount}
                          onChange={(e) =>
                            setColacionAmount(Number(e.target.value) || 0)
                          }
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="pay-mov"
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                        >
                          Asignación de Movilización (CLP)
                        </label>
                        <input
                          id="pay-mov"
                          type="number"
                          min={0}
                          value={movilizacionAmount}
                          onChange={(e) =>
                            setMovilizacionAmount(Number(e.target.value) || 0)
                          }
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-2">
                      <input
                        type="text"
                        value={newNonTaxableLabel}
                        onChange={(e) => setNewNonTaxableLabel(e.target.value)}
                        placeholder="Ej. Asignación familiar o viático"
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newNonTaxableAmount}
                        onChange={(e) => setNewNonTaxableAmount(e.target.value)}
                        placeholder="Monto CLP"
                        className="w-32 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleAddItem(
                            setExtraNonTaxableItems,
                            newNonTaxableLabel,
                            newNonTaxableAmount,
                            () => setNewNonTaxableLabel(''),
                            () => setNewNonTaxableAmount('')
                          )
                        }
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {extraNonTaxableItems.length > 0 && (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                        {extraNonTaxableItems.map((it) => (
                          <div
                            key={it.id}
                            className="px-3 py-2 flex items-center justify-between text-xs"
                          >
                            <span>{it.label}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono tabular-nums font-semibold">
                                {formatCLP(it.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExtraNonTaxableItems((prev) =>
                                    prev.filter((x) => x.id !== it.id)
                                  )
                                }
                                className="text-red-600 dark:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PASO 4 */}
              {step === 4 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="pay-afp"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        AFP
                      </label>
                      <select
                        id="pay-afp"
                        value={afpName}
                        onChange={(e) => {
                          setAfpName(e.target.value);
                          const found = AFP_OPTIONS.find(
                            (a) => a.name === e.target.value
                          );
                          if (found) setAfpRate(found.rate);
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                      >
                        {AFP_OPTIONS.map((a) => (
                          <option key={a.name} value={a.name}>
                            {a.name} ({a.rate}%)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="pay-afp-rate"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Porcentaje AFP (%)
                      </label>
                      <input
                        id="pay-afp-rate"
                        type="number"
                        step={0.01}
                        min={0}
                        value={afpRate}
                        onChange={(e) =>
                          setAfpRate(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pay-health"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Sistema de Salud
                      </label>
                      <select
                        id="pay-health"
                        value={healthName}
                        onChange={(e) => {
                          setHealthName(e.target.value);
                          const found = HEALTH_OPTIONS.find(
                            (h) => h.name === e.target.value
                          );
                          if (found) setHealthRate(found.defaultRate);
                        }}
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                      >
                        {HEALTH_OPTIONS.map((h) => (
                          <option key={h.name} value={h.name}>
                            {h.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="pay-health-rate"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Porcentaje Salud (%)
                      </label>
                      <input
                        id="pay-health-rate"
                        type="number"
                        step={0.1}
                        min={0}
                        value={healthRate}
                        onChange={(e) =>
                          setHealthRate(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pay-afc"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Seguro de Cesantía AFC (%)
                      </label>
                      <input
                        id="pay-afc"
                        type="number"
                        step={0.1}
                        min={0}
                        value={afcRate}
                        onChange={(e) =>
                          setAfcRate(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="pay-tax"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                      >
                        Impuesto Único 2ª Categoría (CLP)
                      </label>
                      <input
                        id="pay-tax"
                        type="number"
                        min={0}
                        value={incomeTax}
                        onChange={(e) =>
                          setIncomeTax(Number(e.target.value) || 0)
                        }
                        className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Otros Descuentos (Anticipos, Préstamos, etc.)
                    </p>
                    <div className="flex flex-wrap sm:flex-nowrap gap-2">
                      <input
                        type="text"
                        value={newDiscountLabel}
                        onChange={(e) => setNewDiscountLabel(e.target.value)}
                        placeholder="Ej. Anticipo de quincena"
                        className="flex-1 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="number"
                        min={0}
                        value={newDiscountAmount}
                        onChange={(e) => setNewDiscountAmount(e.target.value)}
                        placeholder="Monto CLP"
                        className="w-32 h-9 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs font-mono tabular-nums text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          handleAddItem(
                            setOtherDiscounts,
                            newDiscountLabel,
                            newDiscountAmount,
                            () => setNewDiscountLabel(''),
                            () => setNewDiscountAmount('')
                          )
                        }
                        className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Agregar</span>
                      </button>
                    </div>

                    {otherDiscounts.length > 0 && (
                      <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                        {otherDiscounts.map((it) => (
                          <div
                            key={it.id}
                            className="px-3 py-2 flex items-center justify-between text-xs"
                          >
                            <span>{it.label}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono tabular-nums font-semibold">
                                {formatCLP(it.amount)}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setOtherDiscounts((prev) =>
                                    prev.filter((x) => x.id !== it.id)
                                  )
                                }
                                className="text-red-600 dark:text-red-400 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PASO 5 */}
              {step === 5 && selectedWorker && (
                <div className="space-y-4">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] p-4 text-sm space-y-2">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {selectedWorker.fullName} · {selectedWorker.rut}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {selectedWorker.jobTitle} · Período: {month} {year}
                    </p>
                    <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                      <span className="font-semibold">Alcance Líquido:</span>
                      <span className="font-mono text-lg font-bold text-[#65A30D] dark:text-[#A3E635] tabular-nums">
                        {formatCLP(netSalary)}
                      </span>
                    </div>
                  </div>

                  {savedNotice && (
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      Liquidación guardada correctamente en el historial y en la
                      Ficha del Trabajador.
                    </div>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleSavePayroll}
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#4D7C0F] text-white text-sm font-semibold cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Guardar Liquidación</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleDownloadCurrentDraft}
                      className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#0D243C] hover:bg-[#153658] dark:bg-[#F5B800] dark:hover:bg-[#e5ad00] text-white dark:text-[#0D243C] text-sm font-semibold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Descargar PDF</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Controles de navegación del wizard */}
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

                {step < 5 && (
                  <button
                    type="button"
                    disabled={step === 1 && !canAdvanceFromStep1}
                    onClick={() => setStep((s) => Math.min(5, s + 1))}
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

        {/* Panel derecho: Resumen de Liquidación en tiempo real */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-center gap-3">
            <span className="w-10 h-10 rounded-lg bg-lime-50 dark:bg-lime-950/40 flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5 text-[#65A30D] dark:text-[#A3E635]" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                Resumen de Liquidación
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cálculo automático
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
            <div className="rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50 dark:bg-sky-950/30 p-3.5 text-xs text-sky-900 dark:text-sky-200 space-y-1">
              <p>
                <strong>Imponibles:</strong> Forman parte de la base de cálculo
                previsional/tributaria
              </p>
              <p>
                <strong>No Imponibles:</strong> Se excluyen de esa base de
                cálculo
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <p className="font-display font-bold text-sm text-[#0D243C] dark:text-white">
                  Haberes Imponibles
                </p>
                {baseSalary === 0 &&
                overtimeAmount === 0 &&
                gratificationAmount === 0 &&
                extraTaxableItems.length === 0 ? (
                  <p className="text-slate-400">Sin haberes imponibles</p>
                ) : (
                  <div className="space-y-1 text-slate-700 dark:text-slate-300">
                    <div className="flex justify-between">
                      <span>Sueldo Base</span>
                      <span className="font-mono tabular-nums">
                        {formatCLP(baseSalary)}
                      </span>
                    </div>
                    {overtimeAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Horas Extra</span>
                        <span className="font-mono tabular-nums">
                          {formatCLP(overtimeAmount)}
                        </span>
                      </div>
                    )}
                    {gratificationAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Gratificación</span>
                        <span className="font-mono tabular-nums">
                          {formatCLP(gratificationAmount)}
                        </span>
                      </div>
                    )}
                    {extraTaxableItems.map((i) => (
                      <div key={i.id} className="flex justify-between">
                        <span className="truncate pr-2">{i.label}</span>
                        <span className="font-mono tabular-nums">
                          {formatCLP(i.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-semibold text-slate-900 dark:text-white">
                  <span>Subtotal Imponibles:</span>
                  <span className="font-mono tabular-nums text-sky-700 dark:text-sky-400">
                    {formatCLP(totalTaxable)}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <p className="font-display font-bold text-sm text-[#65A30D] dark:text-[#A3E635]">
                  Haberes No Imponibles
                </p>
                {totalNonTaxable === 0 ? (
                  <p className="text-slate-400">Sin haberes no imponibles</p>
                ) : (
                  <div className="space-y-1 text-slate-700 dark:text-slate-300">
                    {colacionAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Colación</span>
                        <span className="font-mono tabular-nums">
                          {formatCLP(colacionAmount)}
                        </span>
                      </div>
                    )}
                    {movilizacionAmount > 0 && (
                      <div className="flex justify-between">
                        <span>Movilización</span>
                        <span className="font-mono tabular-nums">
                          {formatCLP(movilizacionAmount)}
                        </span>
                      </div>
                    )}
                    {extraNonTaxableItems.map((i) => (
                      <div key={i.id} className="flex justify-between">
                        <span className="truncate pr-2">{i.label}</span>
                        <span className="font-mono tabular-nums">
                          {formatCLP(i.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-semibold text-slate-900 dark:text-white">
                  <span>Subtotal No Imponibles:</span>
                  <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {formatCLP(totalNonTaxable)}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between text-sm font-bold text-slate-900 dark:text-white">
              <span>Total Haberes</span>
              <span className="font-mono tabular-nums text-[#65A30D] dark:text-[#A3E635]">
                {formatCLP(totalEarnings)}
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
              <p className="font-display font-bold text-sm text-red-600 dark:text-red-400">
                Descuentos
              </p>
              {totalTaxable === 0 && otherDiscountsSum === 0 ? (
                <p className="text-slate-400">No hay descuentos</p>
              ) : (
                <div className="space-y-1 text-slate-700 dark:text-slate-300">
                  <div className="flex justify-between">
                    <span>
                      {afpName} ({afpRate}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCLP(afpDiscount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {healthName} ({healthRate}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      {formatCLP(healthDiscount)}
                    </span>
                  </div>
                  {afcDiscount > 0 && (
                    <div className="flex justify-between">
                      <span>AFC ({afcRate}%)</span>
                      <span className="font-mono tabular-nums">
                        {formatCLP(afcDiscount)}
                      </span>
                    </div>
                  )}
                  {incomeTax > 0 && (
                    <div className="flex justify-between">
                      <span>Impuesto Único</span>
                      <span className="font-mono tabular-nums">
                        {formatCLP(incomeTax)}
                      </span>
                    </div>
                  )}
                  {otherDiscounts.map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>{i.label}</span>
                      <span className="font-mono tabular-nums">
                        {formatCLP(i.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between font-bold text-slate-900 dark:text-white text-sm">
                <span>Total Descuentos</span>
                <span className="font-mono tabular-nums text-red-600 dark:text-red-400">
                  {formatCLP(totalDiscounts)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <span className="font-display text-base font-bold text-[#0D243C] dark:text-white">
                $ Sueldo Líquido
              </span>
              <span className="font-mono text-2xl font-bold text-[#65A30D] dark:text-[#A3E635] tabular-nums">
                {formatCLP(netSalary)}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Historial de Liquidaciones Guardadas */}
      {payrolls.length > 0 && (
        <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="font-display text-base font-bold text-[#0D243C] dark:text-white">
              Historial de Liquidaciones Emitidas ({payrolls.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0B1524] text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-6">Trabajador</th>
                  <th className="py-3 px-4">Período</th>
                  <th className="py-3 px-4 text-right">Total Haberes</th>
                  <th className="py-3 px-4 text-right">Descuentos</th>
                  <th className="py-3 px-4 text-right">Sueldo Líquido</th>
                  <th className="py-3 px-6 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {payrolls.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 px-6">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {p.workerName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                        {p.workerRut}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300">
                      {p.month} {p.year}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs">
                      {formatCLP(p.totalEarnings)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs text-red-600 dark:text-red-400">
                      {formatCLP(p.totalDiscounts)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#65A30D] dark:text-[#A3E635]">
                      {formatCLP(p.netSalary)}
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleDownloadPayroll(p)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 rounded-lg text-xs font-semibold cursor-pointer"
                        title="Descargar liquidación en PDF"
                      >
                        <Download className="w-4 h-4" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePayroll(p.id)}
                        className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg cursor-pointer"
                        title="Eliminar liquidación"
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
