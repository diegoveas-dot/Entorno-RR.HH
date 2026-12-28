import {
  AccessKeysConfig,
  HRDocumentTemplate,
  HRProject,
  MilestoneItem,
  SpecialtyModuleSlot,
} from '../types/workspace';

export const DEFAULT_ACCESS_KEYS: AccessKeysConfig = {
  tercero: '3administracion2027',
  cuarto: '4administracion2027',
  docente: 'dadministracion',
};

export const INSTITUTION_INFO = {
  name: 'Liceo Complejo Educacional Javiera Carrera',
  shortName: 'CEJC',
  specialty: 'Administración de Empresas mención Recursos Humanos',
  shortSpecialty: 'Administración · RR.HH.',
  city: 'Talcahuano / Región del Biobío',
};

export const INITIAL_PROJECTS: HRProject[] = [
  {
    id: 'prj-01',
    code: 'PRJ-301',
    title: 'Simulación Integral de Reclutamiento y Selección',
    area: 'Reclutamiento y Selección',
    moduleId: 'mod-reclutamiento',
    moduleTitle: 'Reclutamiento, Selección e Inducción de Personal',
    courseLevel: '3° Medio',
    section: '3° Medio C',
    leadStudentOrTeam: 'Equipo Talento Norte (4 estudiantes)',
    stage: 'En Ejecución',
    dueDate: '2026-12-11',
    objective:
      'Diseñar el perfil de cargo, publicación de aviso laboral, filtro curricular y pauta de entrevista por competencias para un puesto administrativo.',
    teacherFeedback:
      'Avance sólido en la definición de descriptores de cargo; incorporar ponderación clara en la matriz de evaluación.',
    tasks: [
      { id: 't-1', title: 'Levantar descriptor y perfil de cargo', completed: true },
      { id: 't-2', title: 'Redactar aviso de convocatoria inclusiva', completed: true },
      { id: 't-3', title: 'Aplicar matriz de cribado curricular', completed: false },
      { id: 't-4', title: 'Simular entrevista estructurada y terna final', completed: false },
    ],
  },
  {
    id: 'prj-02',
    code: 'PRJ-401',
    title: 'Taller de Liquidaciones de Sueldo y Previsión Social',
    area: 'Remuneraciones y Finiquitos',
    moduleId: 'mod-remuneraciones',
    moduleTitle: 'Cálculo de Remuneraciones, Previsión y Finiquitos',
    courseLevel: '4° Medio',
    section: '4° Medio C',
    leadStudentOrTeam: 'Equipo Gestión Nómina (3 estudiantes)',
    stage: 'Revisión Docente',
    dueDate: '2026-12-08',
    objective:
      'Elaborar un set de 5 liquidaciones mensuales aplicando gratificación legal, horas extraordinarias, descuentos AFP, salud y seguro de cesantía.',
    teacherFeedback:
      'Verificar tope imponible vigente y cálculo de impuesto único de segunda categoría en el caso 4.',
    tasks: [
      { id: 't-5', title: 'Recopilar parámetros previsionales del período', completed: true },
      { id: 't-6', title: 'Calcular haberes imponibles y no imponibles', completed: true },
      { id: 't-7', title: 'Determinar descuentos legales y alcance líquido', completed: true },
      { id: 't-8', title: 'Emitir informe consolidado de libro de remuneraciones', completed: false },
    ],
  },
  {
    id: 'prj-03',
    code: 'PRJ-302',
    title: 'Manual de Inducción y Clima Laboral Escolar',
    area: 'Clima y Bienestar',
    moduleId: 'mod-reclutamiento',
    moduleTitle: 'Reclutamiento, Selección e Inducción de Personal',
    courseLevel: '3° Medio',
    section: '3° Medio C',
    leadStudentOrTeam: 'Equipo Cultura Organizacional',
    stage: 'Planificación',
    dueDate: '2026-12-18',
    objective:
      'Construir una guía práctica de onboarding organizacional y una encuesta breve de diagnóstico de clima interno.',
    tasks: [
      { id: 't-9', title: 'Definir etapas de bienvenida e inducción', completed: true },
      { id: 't-10', title: 'Redactar cuestionario de percepción laboral', completed: false },
      { id: 't-11', title: 'Proponer plan de acciones de bienestar', completed: false },
    ],
  },
  {
    id: 'prj-04',
    code: 'PRJ-402',
    title: 'Portafolio de Contratos, Anexos y Término de Relación Laboral',
    area: 'Legislación Laboral',
    moduleId: 'mod-legislacion',
    moduleTitle: 'Legislación Laboral y Documentación Contractual',
    courseLevel: '4° Medio',
    section: '4° Medio C',
    leadStudentOrTeam: 'Equipo Normativa TP',
    stage: 'Finalizado',
    dueDate: '2026-12-02',
    objective:
      'Redactar contratos a plazo fijo e indefinido, anexos de cambio de jornada y simulacro de carta de aviso y finiquito según Código del Trabajo.',
    teacherFeedback:
      'Excelente precisión jurídica en las causales del artículo 159 y 161. Aprobado sin observaciones.',
    tasks: [
      { id: 't-12', title: 'Redactar contrato indefinido y plazo fijo', completed: true },
      { id: 't-13', title: 'Elaborar anexo de actualización de funciones', completed: true },
      { id: 't-14', title: 'Calcular feriado proporcional y finiquito', completed: true },
    ],
  },
  {
    id: 'prj-05',
    code: 'PRJ-403',
    title: 'Carpeta de Apresto para Práctica Profesional',
    area: 'Práctica y Vinculación',
    moduleId: 'mod-bienestar',
    moduleTitle: 'Clima Organizacional, Desempeño y Vinculación TP',
    courseLevel: '4° Medio',
    section: '4° Medio C',
    leadStudentOrTeam: 'Cohorte de Egreso TP',
    stage: 'En Ejecución',
    dueDate: '2026-12-22',
    objective:
      'Preparar currículum profesional, carta de presentación y bitácora de objetivos para centros de práctica del área administrativa.',
    tasks: [
      { id: 't-15', title: 'Actualizar currículum vitae en formato profesional', completed: true },
      { id: 't-16', title: 'Vincular competencias de perfil de egreso', completed: false },
      { id: 't-17', title: 'Validar documentación con coordinación TP', completed: false },
    ],
  },
];

export const INITIAL_MILESTONES: MilestoneItem[] = [
  {
    id: 'ms-1',
    date: '2026-12-04',
    title: 'Entrega de Matriz de Descriptores de Cargo',
    courseLevel: '3° Medio',
    area: 'Reclutamiento y Selección',
    deliverable: 'Documento PDF + Rúbrica de competencias',
    completed: true,
  },
  {
    id: 'ms-2',
    date: '2026-12-08',
    title: 'Revisión de Libro Auxiliar de Remuneraciones',
    courseLevel: '4° Medio',
    area: 'Remuneraciones y Finiquitos',
    deliverable: 'Planilla de cálculo y 5 liquidaciones validadas',
    completed: false,
  },
  {
    id: 'ms-3',
    date: '2026-12-12',
    title: 'Jornada de Simulación de Entrevistas Laborales',
    courseLevel: '3° Medio',
    area: 'Reclutamiento y Selección',
    deliverable: 'Pauta aplicada y acta de selección por equipo',
    completed: false,
  },
  {
    id: 'ms-4',
    date: '2026-12-16',
    title: 'Presentación de Casos de Finiquito e Indemnizaciones',
    courseLevel: '4° Medio',
    area: 'Legislación Laboral',
    deliverable: 'Expediente legal completo y cálculo de indemnización',
    completed: false,
  },
  {
    id: 'ms-5',
    date: '2026-12-21',
    title: 'Cierre de Proyectos de Especialidad y Portafolios',
    courseLevel: 'General',
    area: 'Práctica y Vinculación',
    deliverable: 'Evidencia consolidada para evaluación semestral',
    completed: false,
  },
];

export const INITIAL_TEMPLATES: HRDocumentTemplate[] = [
  {
    id: 'doc-1',
    code: 'FOR-RRHH-01',
    title: 'Formato Base de Contrato Individual de Trabajo',
    category: 'Legislación Laboral',
    targetCourse: '4° Medio',
    format: 'Plantilla Estructurada',
    summary:
      'Modelo referencial con cláusulas mínimas exigidas por el Código del Trabajo chileno: individualización de partes, funciones, jornada, remuneración y duración.',
    keySections: [
      'Individualización de empleador y trabajador',
      'Naturaleza de los servicios y lugar de prestación',
      'Distribución de jornada ordinaria (Ley 40 horas)',
      'Monto, forma y período de pago de remuneraciones',
    ],
    legalReference: 'Art. 10 del Código del Trabajo',
  },
  {
    id: 'doc-2',
    code: 'FOR-RRHH-02',
    title: 'Estructura de Liquidación Mensual de Sueldo',
    category: 'Remuneraciones y Finiquitos',
    targetCourse: '4° Medio',
    format: 'Guía de Cálculo',
    summary:
      'Desglose estandarizado de haberes imponibles, haberes no imponibles, descuentos legales previsionales/tributarios y cálculo de sueldo líquido.',
    keySections: [
      'Sueldo base, gratificación legal y horas extraordinarias',
      'Asignación de colación, movilización y cargas familiares',
      'Cotización AFP, salud (Fonasa/Isapre) y AFC',
      'Base tributable e Impuesto Único de Segunda Categoría',
    ],
    legalReference: 'Art. 41 y 54 del Código del Trabajo',
  },
  {
    id: 'doc-3',
    code: 'FOR-RRHH-03',
    title: 'Pauta de Descriptor de Cargo y Entrevista por Competencias',
    category: 'Reclutamiento y Selección',
    targetCourse: '3° Medio',
    format: 'Instrumento de Selección',
    summary:
      'Herramienta pedagógica para definir funciones esenciales, requisitos técnicos, competencias conductuales y preguntas STAR en entrevistas simuladas.',
    keySections: [
      'Identificación del cargo y dependencia jerárquica',
      'Propósito general y funciones principales',
      'Competencias técnicas y habilidades transversales',
      'Escala de evaluación de entrevista estructurada',
    ],
    legalReference: 'Buenas prácticas de gestión de personas',
  },
  {
    id: 'doc-4',
    code: 'FOR-RRHH-04',
    title: 'Checklist de Programa de Inducción y Bienestar',
    category: 'Clima y Bienestar',
    targetCourse: '3° Medio',
    format: 'Lista de Verificación',
    summary:
      'Secuencia de actividades para integrar nuevos colaboradores: presentación institucional, reglamento interno, prevención de riesgos y seguimiento.',
    keySections: [
      'Recepción y entrega de Reglamento Interno (RIOHS)',
      'Obligación de informar riesgos laborales (ODI)',
      'Presentación de equipo y mentoría inicial',
      'Encuesta de seguimiento a los 30 días',
    ],
    legalReference: 'D.S. N° 40 / Reglamento Interno',
  },
  {
    id: 'doc-5',
    code: 'FOR-RRHH-05',
    title: 'Rúbrica de Evaluación para Proyectos de Especialidad',
    category: 'Práctica y Vinculación',
    targetCourse: 'Ambos',
    format: 'Rúbrica Docente',
    summary:
      'Criterios institucionales del Liceo Javiera Carrera para evaluar proyectos educativos RR.HH.: rigor normativo, claridad documental, trabajo colaborativo y exposición.',
    keySections: [
      'Aplicación correcta de normativa laboral y administrativa',
      'Calidad y presentación formal de documentos',
      'Cumplimiento de hitos y trabajo en equipo',
      'Defensa oral y fundamentación técnica',
    ],
    legalReference: 'Bases Curriculares TP · Especialidad Administración',
  },
];

export const INITIAL_MODULE_SLOTS: SpecialtyModuleSlot[] = [
  {
    id: 'mod-reclutamiento',
    order: 1,
    title: 'Reclutamiento, Selección e Inducción de Personal',
    targetCourse: '3° Medio',
    curriculumCode: 'OA-RRHH-01',
    description:
      'Espacio destinado a diseñar perfiles de cargo, filtrar currículums, gestionar entrevistas simuladas y estructurar procesos de onboarding.',
    plannedTools: [
      'Generador de descriptores de cargo',
      'Matriz comparativa de postulantes',
      'Pauta interactiva de entrevista STAR',
    ],
    enabled: true,
    notes: 'Módulo prioritario para proyectos de 3° Medio durante el primer ciclo.',
  },
  {
    id: 'mod-remuneraciones',
    order: 2,
    title: 'Cálculo de Remuneraciones, Previsión y Finiquitos',
    targetCourse: '4° Medio',
    curriculumCode: 'OA-RRHH-02',
    description:
      'Entorno de trabajo para simular liquidaciones de sueldo, horas extras, gratificaciones, cotizaciones previsionales y cálculo de finiquitos.',
    plannedTools: [
      'Simulador de liquidación de sueldo (Chile)',
      'Calculadora de finiquito y feriado proporcional',
      'Tabla de indicadores previsionales editables',
    ],
    enabled: true,
    notes: 'Módulo central de 4° Medio; listo para incorporar la calculadora normativa en la siguiente etapa.',
  },
  {
    id: 'mod-legislacion',
    order: 3,
    title: 'Legislación Laboral y Documentación Contractual',
    targetCourse: '3° y 4° Medio',
    curriculumCode: 'OA-RRHH-03',
    description:
      'Asistente documental para redacción y revisión de contratos, anexos, control de asistencia, licencias médicas y causales de término.',
    plannedTools: [
      'Constructor guiado de contratos y anexos',
      'Verificador de cláusulas obligatorias',
      'Registro de carpeta del trabajador',
    ],
    enabled: true,
    notes: 'Base documental compatible con la normativa laboral vigente.',
  },
  {
    id: 'mod-bienestar',
    order: 4,
    title: 'Clima Organizacional, Desempeño y Vinculación TP',
    targetCourse: '3° y 4° Medio',
    curriculumCode: 'OA-RRHH-04',
    description:
      'Gestión de encuestas de clima interno, evaluación de desempeño por competencias y seguimiento de prácticas profesionales.',
    plannedTools: [
      'Diseñador de pautas de evaluación de desempeño',
      'Tablero de seguimiento de prácticas profesionales',
      'Planificador de actividades de bienestar',
    ],
    enabled: false,
    notes: 'Preparado para activarse cuando la coordinación docente defina los instrumentos de cierre.',
  },
];
