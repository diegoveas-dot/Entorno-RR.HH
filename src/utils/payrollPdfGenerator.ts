import { jsPDF } from 'jspdf';
import {
  ContractRecord,
  PayrollRecord,
  SimulatedCompany,
  WorkerRecord,
} from '../types/workspace';

function formatNumberCL(value: number): string {
  return new Intl.NumberFormat('es-CL', {
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

function formatDateDMY(iso?: string): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function clampLabel(text: string, maxLen = 30): string {
  const clean = text.trim().toUpperCase();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 3)}...`;
}

export function generatePayrollPdf(
  payroll: PayrollRecord,
  worker?: WorkerRecord | null,
  contract?: ContractRecord | null,
  companies?: SimulatedCompany[],
  activeCompanyId?: string | null
): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 215.9 mm
  const marginX = 12;
  const contentWidth = pageWidth - marginX * 2;
  const now = new Date();
  const dateStr = now.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  // 1. Cabecera superior institucional (izquierda y derecha)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);

  doc.text('LICEO COMPLEJO EDUCACIONAL JAVIERA CARRERA', marginX, 14);
  doc.text('ESPECIALIDAD ADMINISTRACION Y RR.HH.', marginX, 18.2);
  doc.text('DEPARTAMENTO DE REMUNERACIONES', marginX, 22.4);

  const metaLabelX = pageWidth - marginX - 38;
  const metaColonX = pageWidth - marginX - 24;
  const metaValX = pageWidth - marginX - 20;

  doc.text('Fecha', metaLabelX, 14);
  doc.text(':', metaColonX, 14);
  doc.text(dateStr, metaValX, 14);

  doc.text('Hora', metaLabelX, 18.2);
  doc.text(':', metaColonX, 18.2);
  doc.text(timeStr, metaValX, 18.2);

  doc.text('Folio', metaLabelX, 22.4);
  doc.text(':', metaColonX, 22.4);
  doc.text(payroll.id.slice(-6).toUpperCase(), metaValX, 22.4);

  // 2. Título centrado subrayado
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const titleText = 'LIQUIDACION DE REMUNERACIONES';
  const titleWidth = doc.getTextWidth(titleText);
  const titleX = (pageWidth - titleWidth) / 2;
  const titleY = 32;
  doc.text(titleText, titleX, titleY);
  doc.setLineWidth(0.35);
  doc.line(titleX, titleY + 0.9, titleX + titleWidth, titleY + 0.9);

  // 3. Bloque de datos del trabajador y previsionales (2 columnas)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);

  const leftLabelX = marginX;
  const leftColonX = marginX + 35;
  const leftValX = marginX + 38;

  const rightLabelX = 118;
  const rightColonX = 148;
  const rightValX = 151;

  // Mes en fila superior derecha (igual al formato adjunto)
  doc.setFont('helvetica', 'bold');
  doc.text('MES', rightLabelX, 38);
  doc.text(':', rightColonX, 38);
  doc.text(`${payroll.month.toUpperCase()} ${payroll.year}`, rightValX, 38);
  doc.setFont('helvetica', 'normal');

  const drawPair = (
    y: number,
    lLabel: string,
    lVal: string,
    rLabel: string,
    rVal: string
  ) => {
    if (lLabel) {
      doc.text(lLabel, leftLabelX, y);
      doc.text(':', leftColonX, y);
      doc.text(lVal, leftValX, y);
    }
    if (rLabel) {
      doc.text(rLabel, rightLabelX, y);
      doc.text(':', rightColonX, y);
      doc.text(rVal, rightValX, y);
    }
  };

  const matchedContractCompany = contract?.companyId
    ? companies?.find((c) => c.id === contract.companyId)
    : undefined;
  const activeSimCompany = activeCompanyId
    ? companies?.find((c) => c.id === activeCompanyId)
    : undefined;

  const companyDisplayName =
    matchedContractCompany?.tradeName ||
    matchedContractCompany?.legalName ||
    contract?.companyName?.trim() ||
    activeSimCompany?.tradeName ||
    activeSimCompany?.legalName ||
    contract?.workplace?.trim() ||
    'COMPLEJO EDUC. JAVIERA CARRERA';

  let y = 42.5;
  drawPair(
    y,
    'NOMBRE',
    clampLabel(payroll.workerName, 36),
    'R.U.T.',
    payroll.workerRut
  );
  y += 4;
  drawPair(
    y,
    'EMPRESA',
    clampLabel(companyDisplayName, 36),
    'DEPARTAMENTO',
    clampLabel(worker?.department || 'RECURSOS HUMANOS', 26)
  );
  y += 4;
  drawPair(
    y,
    'CONTRATO',
    (contract?.contractType || 'INDEFINIDO').toUpperCase(),
    'CARGO',
    clampLabel(payroll.jobTitle, 28)
  );
  y += 4;
  drawPair(
    y,
    'DIAS TRAB.',
    '30',
    'ESTADO',
    (worker?.employeeStatus || 'ACTIVO').toUpperCase()
  );
  y += 4;
  drawPair(
    y,
    'JORNADA',
    `${payroll.weeklyHours} HRS.`,
    'FECHA INGRESO',
    formatDateDMY(contract?.startDate || worker?.hireDate)
  );

  // Sub-bloque previsional
  y += 6.5;
  drawPair(
    y,
    'A.F.P./CAJA',
    payroll.afpName.toUpperCase(),
    'INST. SALUD',
    payroll.healthName.toUpperCase()
  );
  y += 4;
  drawPair(
    y,
    '% DCTO. AFP',
    `${payroll.afpRate.toFixed(2)}%`,
    'PACTADO SALUD',
    `${payroll.healthRate.toFixed(2)}%`
  );
  y += 4;
  drawPair(
    y,
    'COTIZ. CESANTIA',
    `${payroll.afcRate.toFixed(1)}%`,
    'N° HRS. EXTRA',
    String(payroll.overtimeHours)
  );

  // 4. Tabla principal H A B E R E S | D E S C U E N T O S
  y += 6;
  const midX = pageWidth / 2;
  const headerTopY = y;
  const headerHeight = 5.5;

  doc.setLineWidth(0.3);
  doc.rect(marginX, headerTopY, contentWidth, headerHeight);
  doc.line(midX, headerTopY, midX, headerTopY + headerHeight);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  const haberesTitle = 'H A B E R E S';
  const descuentosTitle = 'D E S C U E N T O S';
  doc.text(
    haberesTitle,
    marginX + contentWidth * 0.25 - doc.getTextWidth(haberesTitle) / 2,
    headerTopY + 3.9
  );
  doc.text(
    descuentosTitle,
    midX + contentWidth * 0.25 - doc.getTextWidth(descuentosTitle) / 2,
    headerTopY + 3.9
  );

  // Armar filas de Haberes (izquierda) y Descuentos (derecha)
  interface RowEntry {
    label: string;
    amountText: string;
    bold?: boolean;
  }

  const haberesRows: RowEntry[] = [
    {
      label: 'SUELDO BASE',
      amountText: formatNumberCL(payroll.baseSalary),
    },
  ];
  if (payroll.overtimeAmount > 0) {
    haberesRows.push({
      label: `HORAS EXTRA (${payroll.overtimeHours} HRS)`,
      amountText: formatNumberCL(payroll.overtimeAmount),
    });
  }
  if (payroll.gratificationAmount > 0) {
    haberesRows.push({
      label: 'GRATIFICACION LEGAL (25%)',
      amountText: formatNumberCL(payroll.gratificationAmount),
    });
  }
  for (const item of payroll.extraTaxableItems) {
    haberesRows.push({
      label: clampLabel(item.label, 30),
      amountText: formatNumberCL(item.amount),
    });
  }
  if (payroll.colacionAmount > 0) {
    haberesRows.push({
      label: 'ASIGNACION DE COLACION',
      amountText: formatNumberCL(payroll.colacionAmount),
    });
  }
  if (payroll.movilizacionAmount > 0) {
    haberesRows.push({
      label: 'ASIGNACION DE MOVILIZACION',
      amountText: formatNumberCL(payroll.movilizacionAmount),
    });
  }
  for (const item of payroll.extraNonTaxableItems) {
    haberesRows.push({
      label: clampLabel(item.label, 30),
      amountText: formatNumberCL(item.amount),
    });
  }

  const totalImposiciones =
    payroll.afpDiscount + payroll.healthDiscount + payroll.afcDiscount;

  const descuentosRows: RowEntry[] = [
    {
      label: clampLabel(`FONDO PENSIONES (${payroll.afpName})`, 32),
      amountText: formatNumberCL(payroll.afpDiscount),
    },
    {
      label: clampLabel(
        `FONDO SALUD ${payroll.healthName} ${payroll.healthRate.toFixed(2)}%`,
        32
      ),
      amountText: formatNumberCL(payroll.healthDiscount),
    },
    {
      label: `COTIZ. CESANTIA AFC (${payroll.afcRate.toFixed(1)}%)`,
      amountText: formatNumberCL(payroll.afcDiscount),
    },
    {
      label: 'TOTAL IMPOSICIONES',
      amountText: formatNumberCL(totalImposiciones),
    },
    {
      label: 'IMPUESTO UNICO',
      amountText: formatNumberCL(payroll.incomeTax),
    },
    {
      label: '** OTROS DESCUENTOS **',
      amountText: '',
    },
  ];
  for (const item of payroll.otherDiscounts) {
    descuentosRows.push({
      label: clampLabel(item.label, 32),
      amountText: formatNumberCL(item.amount),
    });
  }

  const rowCount = Math.max(haberesRows.length, descuentosRows.length, 6);
  let rowY = headerTopY + headerHeight + 4.5;
  const lineStep = 4.1;

  doc.setFontSize(7.8);
  const leftAmountX = midX - 4;
  const rightLabelStartX = midX + 3;
  const rightAmountX = pageWidth - marginX;

  for (let i = 0; i < rowCount; i++) {
    const h = haberesRows[i];
    if (h) {
      doc.setFont('helvetica', h.bold ? 'bold' : 'normal');
      doc.text(h.label, marginX, rowY);
      if (h.amountText) {
        doc.text(h.amountText, leftAmountX, rowY, { align: 'right' });
      }
    }

    const d = descuentosRows[i];
    if (d) {
      doc.setFont('helvetica', d.bold ? 'bold' : 'normal');
      doc.text(d.label, rightLabelStartX, rowY);
      if (d.amountText) {
        doc.text(d.amountText, rightAmountX, rowY, { align: 'right' });
      }
    }
    rowY += lineStep;
  }

  // 5. Banda de Totales (TOTAL HABERES, BASE IMPONIBLE, BASE TRIBUTABLE | TOTAL DESCUENTOS, LIQUIDO A PAGAR)
  const totalsTopY = rowY + 1;
  doc.setLineWidth(0.3);
  doc.line(marginX, totalsTopY, pageWidth - marginX, totalsTopY);

  const taxableBaseTributable = Math.max(
    0,
    payroll.totalTaxable - totalImposiciones
  );

  let sumY = totalsTopY + 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  // Columna izquierda totales
  doc.text('TOTAL HABERES', marginX, sumY);
  doc.text(formatNumberCL(payroll.totalEarnings), leftAmountX, sumY, {
    align: 'right',
  });

  doc.text('BASE IMPONIBLE', marginX, sumY + 4.2);
  doc.text(formatNumberCL(payroll.totalTaxable), leftAmountX, sumY + 4.2, {
    align: 'right',
  });

  doc.text('HABERES NO IMPONIBLES', marginX, sumY + 8.4);
  doc.text(formatNumberCL(payroll.totalNonTaxable), leftAmountX, sumY + 8.4, {
    align: 'right',
  });

  doc.text('BASE TRIBUTABLE', marginX, sumY + 12.6);
  doc.text(formatNumberCL(taxableBaseTributable), leftAmountX, sumY + 12.6, {
    align: 'right',
  });

  // Columna derecha totales
  doc.text('TOTAL DESCUENTOS', rightLabelStartX, sumY);
  doc.text(formatNumberCL(payroll.totalDiscounts), rightAmountX, sumY, {
    align: 'right',
  });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LIQUIDO A PAGAR', rightLabelStartX, sumY + 12.6);
  doc.text(formatNumberCL(payroll.netSalary), rightAmountX, sumY + 12.6, {
    align: 'right',
  });

  const totalsBottomY = sumY + 15.5;
  doc.line(marginX, totalsBottomY, pageWidth - marginX, totalsBottomY);

  // 6. Aportes Informativos de Cargo del Empleador
  const employerY = totalsBottomY + 5;
  const employerAfcRate = contract?.contractType === 'Plazo Fijo' ? 0.03 : 0.024;
  const employerAfc = Math.round(payroll.totalTaxable * employerAfcRate);
  const employerSis = Math.round(payroll.totalTaxable * 0.0154);
  const employerMutual = Math.round(payroll.totalTaxable * 0.0093);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  const cols = [
    { label: 'B.IMP.CESANTIA', val: formatNumberCL(payroll.totalTaxable), x: marginX },
    { label: 'B.IMP.INDEMNIZACION', val: formatNumberCL(payroll.totalTaxable), x: marginX + 35 },
    { label: 'S.CESANTIA(*)', val: formatNumberCL(employerAfc), x: marginX + 75 },
    { label: 'C.INDEMNIZ.(*)', val: '0', x: marginX + 106 },
    { label: 'SIS.EMP.(*)', val: formatNumberCL(employerSis), x: marginX + 137 },
    { label: 'MUTUAL.SEG.(*)', val: formatNumberCL(employerMutual), x: marginX + 165 },
  ];

  cols.forEach((c) => {
    doc.text(c.label, c.x, employerY);
    doc.text(c.val, c.x, employerY + 4);
  });

  doc.setFontSize(7.4);
  doc.text(
    '(*) APORTES SOLO INFORMATIVOS DE CARGO DEL EMPLEADOR',
    marginX,
    employerY + 9.5
  );

  // 7. Detalle de Contratos
  const contractY = employerY + 16;
  const contractTitle = 'DETALLE DE CONTRATOS';
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(contractTitle, marginX, contractY);
  doc.line(
    marginX,
    contractY + 0.8,
    marginX + doc.getTextWidth(contractTitle),
    contractY + 0.8
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  const contractStart = formatDateDMY(contract?.startDate || worker?.hireDate);
  const contractEnd = contract?.endDate
    ? formatDateDMY(contract.endDate)
    : 'INDEFINIDO';
  const contractTypeLabel = (
    contract?.contractType || 'CODIGO DEL TRABAJO'
  ).toUpperCase();
  doc.text(
    `${clampLabel(companyDisplayName, 36)} · ${contractStart} - ${contractEnd} · ${payroll.weeklyHours}.0 Hrs. · ${contractTypeLabel}`,
    marginX,
    contractY + 4.5
  );

  // 8. Bloque de Firmas (parte inferior de la hoja)
  const sigY = Math.max(contractY + 48, 232);
  doc.setLineWidth(0.3);
  doc.line(marginX + 6, sigY, marginX + 78, sigY);
  doc.line(pageWidth - marginX - 78, sigY, pageWidth - marginX - 6, sigY);

  doc.setFontSize(8);
  doc.text('FIRMA EMPLEADOR / HABILITADO', marginX + 42, sigY + 5, {
    align: 'center',
  });

  const workerSigCenter = pageWidth - marginX - 42;
  doc.text(clampLabel(payroll.workerName, 36), workerSigCenter, sigY + 4.5, {
    align: 'center',
  });
  doc.text('FIRMA TRABAJADOR', workerSigCenter, sigY + 8.8, {
    align: 'center',
  });

  const safeName = payroll.workerName
    .trim()
    .replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ]+/g, '_')
    .toUpperCase();
  const fileName = `Liquidacion_${safeName}_${payroll.month}_${payroll.year}.pdf`;
  doc.save(fileName);
}
