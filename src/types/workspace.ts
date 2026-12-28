export type UserRole = '3ro_medio' | '4to_medio' | 'docente_admin';

export type CourseSection =
  | '3° Medio C'
  | '4° Medio C'
  | 'Coordinación Docente';

export interface AccessKeysConfig {
  tercero: string;
  cuarto: string;
  docente: string;
}

export interface UserSession {
  role: UserRole;
  displayName: string;
  courseSection: CourseSection;
  email?: string;
}

export type WorkspaceSection =
  | 'resumen'
  | 'rrhh_trabajadores'
  | 'rrhh_contratos'
  | 'rrhh_remuneraciones'
  | 'rrhh_finiquitos'
  | 'rrhh_ficha'
  | 'gc_empresas'
  | 'gc_terceros'
  | 'gc_productos'
  | 'gc_compras_oc'
  | 'gc_compras_pagar'
  | 'gc_ventas_cotizaciones'
  | 'gc_ventas_facturas'
  | 'gc_ventas_guias'
  | 'gc_contabilidad'
  | 'proyectos'
  | 'cronograma'
  | 'repositorio'
  | 'modulos'
  | 'docentes';

export type ProjectStage =
  | 'Planificación'
  | 'En Ejecución'
  | 'Revisión Docente'
  | 'Finalizado';

export type HRSpecialtyArea =
  | 'Reclutamiento y Selección'
  | 'Remuneraciones y Finiquitos'
  | 'Legislación Laboral'
  | 'Clima y Bienestar'
  | 'Práctica y Vinculación';

export interface ProjectTask {
  id: string;
  title: string;
  completed: boolean;
}

export type ProjectEvaluationStatus =
  | 'Pendiente'
  | 'Logrado'
  | 'En Proceso'
  | 'Por Mejorar';

export interface HRProject {
  id: string;
  code: string;
  title: string;
  area: HRSpecialtyArea;
  moduleId?: string;
  moduleTitle?: string;
  courseLevel: '3° Medio' | '4° Medio';
  section: string;
  leadStudentOrTeam: string;
  stage: ProjectStage;
  dueDate: string;
  objective: string;
  teacherFeedback?: string;
  evaluationStatus?: ProjectEvaluationStatus;
  evaluationGrade?: string;
  tasks: ProjectTask[];
}

export interface MilestoneItem {
  id: string;
  date: string;
  title: string;
  courseLevel: '3° Medio' | '4° Medio' | 'General';
  area: HRSpecialtyArea;
  deliverable: string;
  completed: boolean;
}

export interface HRDocumentTemplate {
  id: string;
  code: string;
  title: string;
  category: HRSpecialtyArea;
  targetCourse: '3° Medio' | '4° Medio' | 'Ambos';
  format: string;
  summary: string;
  keySections: string[];
  legalReference: string;
}

export interface SpecialtyModuleSlot {
  id: string;
  order: number;
  title: string;
  targetCourse: '3° Medio' | '4° Medio' | '3° y 4° Medio';
  curriculumCode: string;
  description: string;
  plannedTools: string[];
  enabled: boolean;
  notes: string;
}

/* ===========================
 * Módulo de Recursos Humanos
 * =========================== */

export type ProcessStatus = 'Pendiente' | 'Aprobado' | 'Rechazado';
export type EmployeeStatus = 'Activo' | 'Inactivo' | 'Finiquitado';

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
}

export interface WorkerAnnotation {
  id: string;
  date: string;
  type: 'Reconocimiento' | 'Observación' | 'Amonestación';
  title: string;
  detail: string;
  author: string;
}

export interface WorkerRecord {
  id: string;
  processStatus: ProcessStatus;
  employeeStatus: EmployeeStatus;
  fullName: string;
  rut: string;
  email: string;
  phone: string;
  address: string;
  gender: string;
  birthDate?: string;
  nationality?: string;
  maritalStatus?: string;
  jobTitle: string;
  department: string;
  hireDate?: string;
  baseSalary?: number;
  afp?: string;
  healthSystem?: string;
  healthPlanRate?: number;
  cvFileName?: string;
  backgroundCheckFileName?: string;
  healthInfo?: {
    bloodType?: string;
    allergies?: string;
    medicalConditions?: string;
    mutual?: string;
  };
  lifestyleInfo?: {
    shirtSize?: string;
    shoeSize?: string;
    commuteMode?: string;
    interests?: string;
  };
  emergencyContacts: EmergencyContact[];
  annotations: WorkerAnnotation[];
  createdAt: string;
  createdByCourse: string;
}

export type ContractType =
  | 'Indefinido'
  | 'Plazo Fijo'
  | 'Part-time'
  | 'Por Obra o Faena';

export type ContractStatus = 'Vigente' | 'Vencido' | 'Finalizado';

export interface ContractRecord {
  id: string;
  workerId: string;
  workerName: string;
  workerRut: string;
  companyId?: string;
  companyName?: string;
  jobTitle: string;
  department: string;
  contractType: ContractType;
  workSchedule: string;
  startDate: string;
  endDate?: string;
  salary: number;
  workplace: string;
  additionalClauses?: string;
  status: ContractStatus;
  createdAt: string;
  createdByCourse?: string;
}

export interface PayrollLineItem {
  id: string;
  label: string;
  amount: number;
}

export interface PayrollRecord {
  id: string;
  workerId: string;
  workerName: string;
  workerRut: string;
  jobTitle: string;
  month: string;
  year: string;
  baseSalary: number;
  weeklyHours: number;
  overtimeHours: number;
  overtimeAmount: number;
  gratificationAmount: number;
  extraTaxableItems: PayrollLineItem[];
  colacionAmount: number;
  movilizacionAmount: number;
  extraNonTaxableItems: PayrollLineItem[];
  afpName: string;
  afpRate: number;
  afpDiscount: number;
  healthName: string;
  healthRate: number;
  healthDiscount: number;
  afcRate: number;
  afcDiscount: number;
  incomeTax: number;
  otherDiscounts: PayrollLineItem[];
  totalTaxable: number;
  totalNonTaxable: number;
  totalEarnings: number;
  totalDiscounts: number;
  netSalary: number;
  createdAt: string;
  createdByCourse?: string;
}

export interface SettlementRecord {
  id: string;
  workerId: string;
  workerName: string;
  workerRut: string;
  jobTitle: string;
  hireDate: string;
  terminationDate: string;
  lastWorkedDay: string;
  terminationCause: string;
  priorNoticeType: string;
  yearsOfService: number;
  pendingVacationDays: number;
  referenceSalary: number;
  yearsIndemnity: number;
  priorNoticeIndemnity: number;
  proportionalVacationPay: number;
  pendingDaysPay: number;
  otherAdditions: number;
  otherDeductions: number;
  totalSettlement: number;
  notes?: string;
  createdAt: string;
  createdByCourse?: string;
}

/* ===========================
 * Módulo de Gestión Comercial
 * =========================== */

export type CompanyIconKey =
  | 'retail'
  | 'hardware'
  | 'medical'
  | 'food'
  | 'tech'
  | 'logistics'
  | 'services'
  | 'building';

export interface SimulatedCompany {
  id: string;
  tradeName: string;
  legalName: string;
  rut: string;
  legalStructure: string;
  rubro: string;
  giroSii: string;
  taxRegime: string;
  address: string;
  city: string;
  email: string;
  phone: string;
  legalRepName: string;
  legalRepRut: string;
  initialCapital: number;
  startDate: string;
  description: string;
  productLines: string[];
  icon: CompanyIconKey;
  createdAt: string;
  createdByCourse: string;
}

export type ThirdPartyType = 'Cliente' | 'Proveedor';

export interface ThirdPartyRecord {
  id: string;
  companyId: string;
  type: ThirdPartyType;
  name: string;
  rut: string;
  giro: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  paymentTerms: string;
  createdAt: string;
}

export type ProductStatus = 'Activo' | 'Inactivo';

export interface CommercialProduct {
  id: string;
  companyId: string;
  sku: string;
  name: string;
  category: string;
  description: string;
  initialCost: number;
  salePrice: number;
  stock: number;
  status: ProductStatus;
  createdAt: string;
}

export interface CommercialLineItem {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  unitCostSnapshot?: number;
  subtotal: number;
}

export type PurchaseOrderStatus =
  | 'Borrador'
  | 'Emitida'
  | 'Recibida Completa';

export type PaymentStatus = 'Pendiente' | 'Pagada';

export interface PurchaseOrder {
  id: string;
  companyId: string;
  orderNumber: string;
  supplierId: string;
  supplierName: string;
  supplierRut: string;
  date: string;
  expectedDate?: string;
  status: PurchaseOrderStatus;
  paymentStatus: PaymentStatus;
  paymentDate?: string;
  paymentMethod?: string;
  items: CommercialLineItem[];
  netTotal: number;
  ivaAmount: number;
  total: number;
  notes?: string;
  createdAt: string;
}

export type QuoteStatus = 'Borrador' | 'Enviada' | 'Facturada';

export interface SalesQuote {
  id: string;
  companyId: string;
  quoteNumber: string;
  clientId: string;
  clientName: string;
  clientRut: string;
  issueDate: string;
  validUntil: string;
  status: QuoteStatus;
  items: CommercialLineItem[];
  netTotal: number;
  ivaAmount: number;
  total: number;
  notes?: string;
  linkedInvoiceId?: string;
  createdAt: string;
}

export type InvoiceStatus = 'Pendiente' | 'Pagada';

export interface SalesInvoice {
  id: string;
  companyId: string;
  invoiceNumber: string;
  quoteId?: string;
  clientId: string;
  clientName: string;
  clientRut: string;
  date: string;
  dueDate?: string;
  status: InvoiceStatus;
  paymentDate?: string;
  paymentMethod?: string;
  items: CommercialLineItem[];
  netTotal: number;
  ivaAmount: number;
  total: number;
  costOfGoodsSold: number;
  dispatchGuideId?: string;
  createdAt: string;
}

export interface DispatchGuide {
  id: string;
  companyId: string;
  guideNumber: string;
  invoiceId: string;
  invoiceNumber: string;
  clientId: string;
  clientName: string;
  dispatchDate: string;
  warehouse: string;
  driverOrTransport?: string;
  itemsCount: number;
  notes?: string;
  createdAt: string;
}

export interface JournalEntryLine {
  code: string;
  accountName: string;
  debit: number;
  credit: number;
}

export interface JournalEntry {
  id: string;
  companyId: string;
  date: string;
  glosa: string;
  sourceType: 'Apertura' | 'Compra' | 'Pago OC' | 'Venta' | 'Cobro Factura' | 'Manual';
  lines: JournalEntryLine[];
}

