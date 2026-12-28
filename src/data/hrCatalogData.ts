export interface JobPositionOption {
  title: string;
  department: string;
}

export const JOB_CATALOG: JobPositionOption[] = [
  { title: 'Asistente de Recursos Humanos', department: 'Recursos Humanos' },
  { title: 'Analista de Selección y Reclutamiento', department: 'Recursos Humanos' },
  { title: 'Encargado de Remuneraciones', department: 'Recursos Humanos' },
  { title: 'Asistente Administrativo', department: 'Administración General' },
  { title: 'Asistente Contable', department: 'Finanzas y Contabilidad' },
  { title: 'Analista Financiero', department: 'Finanzas y Contabilidad' },
  { title: 'Ejecutivo Comercial', department: 'Área Comercial' },
  { title: 'Coordinador de Logística', department: 'Operaciones y Logística' },
  { title: 'Encargado de Bodega', department: 'Operaciones y Logística' },
  { title: 'Recepcionista / Atención a Clientes', department: 'Atención al Cliente' },
];

export const AFP_OPTIONS = [
  { name: 'AFP Capital', rate: 11.44 },
  { name: 'AFP Cuprum', rate: 11.44 },
  { name: 'AFP Habitat', rate: 11.27 },
  { name: 'AFP Modelo', rate: 10.58 },
  { name: 'AFP PlanVital', rate: 11.16 },
  { name: 'AFP ProVida', rate: 11.45 },
  { name: 'AFP Uno', rate: 10.49 },
];

export const HEALTH_OPTIONS = [
  { name: 'FONASA', defaultRate: 7.0 },
  { name: 'ISAPRE Banmédica', defaultRate: 7.0 },
  { name: 'ISAPRE Colmena', defaultRate: 7.0 },
  { name: 'ISAPRE Consalud', defaultRate: 7.0 },
  { name: 'ISAPRE Cruz Blanca', defaultRate: 7.0 },
  { name: 'ISAPRE Nueva Masvida', defaultRate: 7.0 },
  { name: 'ISAPRE Vida Tres', defaultRate: 7.0 },
];

export const TERMINATION_CAUSES = [
  'Art. 159 N° 1 · Mutuo acuerdo de las partes',
  'Art. 159 N° 2 · Renuncia del trabajador',
  'Art. 159 N° 4 · Vencimiento del plazo convenido',
  'Art. 159 N° 5 · Conclusión del trabajo o servicio',
  'Art. 160 · Causales de caducidad sin derecho a indemnización',
  'Art. 161 Inc. 1° · Necesidades de la empresa',
  'Art. 161 Inc. 2° · Desahucio escrito del empleador',
];

export const PRIOR_NOTICE_OPTIONS = [
  'Con aviso previo (30 días de anticipación)',
  'Sin aviso previo (corresponde indemnización sustitutiva)',
  'No aplica por causal invocada',
];

export const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function formatCLP(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
