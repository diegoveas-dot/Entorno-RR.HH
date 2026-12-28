import {
  CommercialProduct,
  CompanyIconKey,
  JournalEntry,
  PurchaseOrder,
  SalesInvoice,
  SimulatedCompany,
} from '../types/workspace';

export const IVA_RATE = 0.19;

export const COMPANY_RUBROS = [
  'Comercio Minorista / Retail',
  'Tecnología y Electrónica',
  'Ferretería y Construcción',
  'Salud e Insumos Médicos',
  'Alimentos y Gastronomía',
  'Vestuario y Calzado',
  'Logística y Distribución',
  'Servicios Empresariales',
  'Librería y Artículos de Oficina',
];

export const LEGAL_STRUCTURES = [
  'SpA (Sociedad por Acciones)',
  'Ltda. (Sociedad de Responsabilidad Limitada)',
  'EIRL (Empresa Individual de Responsabilidad Limitada)',
  'S.A. (Sociedad Anónima)',
  'Persona Natural con Giro Comercial',
];

export const TAX_REGIMES = [
  'Pro Pyme General (Art. 14 D N° 3)',
  'Pro Pyme Transparente (Art. 14 D N° 8)',
  'Régimen General Semi-Integrado (Art. 14 A)',
  'Renta Presunta',
];

export const PAYMENT_TERMS_OPTIONS = [
  'Contado / Transferencia inmediata',
  'Crédito 15 días',
  'Crédito 30 días',
  'Crédito 60 días',
  '50% anticipo · 50% contra entrega',
];

export const WAREHOUSE_OPTIONS = [
  'Bodega Central',
  'Bodega Norte',
  'Centro de Distribución',
  'Sala de Ventas',
];

export const COMPANY_ICON_OPTIONS: { key: CompanyIconKey; label: string }[] = [
  { key: 'retail', label: 'Comercio y Retail' },
  { key: 'tech', label: 'Tecnología' },
  { key: 'hardware', label: 'Ferretería / Industria' },
  { key: 'medical', label: 'Salud / Farmacia' },
  { key: 'food', label: 'Alimentos' },
  { key: 'logistics', label: 'Logística' },
  { key: 'services', label: 'Servicios' },
  { key: 'building', label: 'Corporativo' },
];

export const ACCOUNTING_ACCOUNTS = [
  { code: '1101', name: 'Caja y Bancos', type: 'Activo' },
  { code: '1102', name: 'Clientes por Cobrar', type: 'Activo' },
  { code: '1103', name: 'Existencias / Mercaderías', type: 'Activo' },
  { code: '1104', name: 'IVA Crédito Fiscal', type: 'Activo' },
  { code: '2101', name: 'Proveedores por Pagar', type: 'Pasivo' },
  { code: '2102', name: 'IVA Débito Fiscal', type: 'Pasivo' },
  { code: '3101', name: 'Capital Social', type: 'Patrimonio' },
  { code: '4101', name: 'Ingresos por Ventas', type: 'Resultado Ganancia' },
  { code: '5101', name: 'Costo de Ventas', type: 'Resultado Pérdida' },
  { code: '5201', name: 'Gastos de Administración y Ventas', type: 'Resultado Pérdida' },
];

export function generateDocumentCode(prefix: string): string {
  const random = Math.floor(100000 + Math.random() * 899999);
  return `${prefix}-${random}`;
}

export function formatShortDate(isoDate?: string): string {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}-${m}-${y}`;
}

export interface CompanyAccountingSnapshot {
  journalEntries: JournalEntry[];
  netPurchases: number;
  ivaCredit: number;
  totalPurchases: number;
  netSales: number;
  ivaDebit: number;
  totalSales: number;
  vatBalanceToPay: number;
  vatRemainder: number;
  ppmEstimated: number;
  f29TotalToPay: number;
  costOfSales: number;
  operatingExpenses: number;
  grossMargin: number;
  netIncome: number;
  cashBalance: number;
  accountsReceivable: number;
  inventoryValue: number;
  ivaCreditAsset: number;
  accountsPayable: number;
  ivaDebitLiability: number;
  socialCapital: number;
  totalAssets: number;
  totalLiabilities: number;
  totalEquity: number;
}

export function computeCompanyAccounting(
  company: SimulatedCompany,
  products: CommercialProduct[],
  purchaseOrders: PurchaseOrder[],
  invoices: SalesInvoice[],
  manualEntries: JournalEntry[]
): CompanyAccountingSnapshot {
  const entries: JournalEntry[] = [];

  // 1. Asiento de apertura
  if (company.initialCapital > 0) {
    entries.push({
      id: `ap-${company.id}`,
      companyId: company.id,
      date: company.startDate || company.createdAt.slice(0, 10),
      glosa: 'Asiento de apertura por capital inicial.',
      sourceType: 'Apertura',
      lines: [
        {
          code: '1101',
          accountName: 'Caja y Bancos',
          debit: company.initialCapital,
          credit: 0,
        },
        {
          code: '3101',
          accountName: 'Capital Social',
          debit: 0,
          credit: company.initialCapital,
        },
      ],
    });
  }

  // 2. Compras recibidas
  const receivedPurchases = purchaseOrders.filter(
    (po) => po.status === 'Recibida Completa'
  );
  for (const po of receivedPurchases) {
    entries.push({
      id: `po-${po.id}`,
      companyId: company.id,
      date: po.date,
      glosa: `Recepción de OC #${po.orderNumber} · ${po.supplierName}.`,
      sourceType: 'Compra',
      lines: [
        {
          code: '1103',
          accountName: 'Existencias / Mercaderías',
          debit: po.netTotal,
          credit: 0,
        },
        {
          code: '1104',
          accountName: 'IVA Crédito Fiscal',
          debit: po.ivaAmount,
          credit: 0,
        },
        {
          code: '2101',
          accountName: 'Proveedores por Pagar',
          debit: 0,
          credit: po.total,
        },
      ],
    });

    if (po.paymentStatus === 'Pagada') {
      entries.push({
        id: `pay-po-${po.id}`,
        companyId: company.id,
        date: po.paymentDate || po.date,
        glosa: `Pago de OC #${po.orderNumber} (${po.paymentMethod || 'Transferencia'}).`,
        sourceType: 'Pago OC',
        lines: [
          {
            code: '2101',
            accountName: 'Proveedores por Pagar',
            debit: po.total,
            credit: 0,
          },
          {
            code: '1101',
            accountName: 'Caja y Bancos',
            debit: 0,
            credit: po.total,
          },
        ],
      });
    }
  }

  // 3. Ventas facturadas
  for (const inv of invoices) {
    entries.push({
      id: `inv-${inv.id}`,
      companyId: company.id,
      date: inv.date,
      glosa: `Emisión de Factura #${inv.invoiceNumber} · ${inv.clientName}.`,
      sourceType: 'Venta',
      lines: [
        {
          code: '1102',
          accountName: 'Clientes por Cobrar',
          debit: inv.total,
          credit: 0,
        },
        {
          code: '4101',
          accountName: 'Ingresos por Ventas',
          debit: 0,
          credit: inv.netTotal,
        },
        {
          code: '2102',
          accountName: 'IVA Débito Fiscal',
          debit: 0,
          credit: inv.ivaAmount,
        },
      ],
    });

    if (inv.costOfGoodsSold > 0) {
      entries.push({
        id: `cogs-${inv.id}`,
        companyId: company.id,
        date: inv.date,
        glosa: `Costo de ventas por Factura #${inv.invoiceNumber}.`,
        sourceType: 'Venta',
        lines: [
          {
            code: '5101',
            accountName: 'Costo de Ventas',
            debit: inv.costOfGoodsSold,
            credit: 0,
          },
          {
            code: '1103',
            accountName: 'Existencias / Mercaderías',
            debit: 0,
            credit: inv.costOfGoodsSold,
          },
        ],
      });
    }

    if (inv.status === 'Pagada') {
      entries.push({
        id: `pay-inv-${inv.id}`,
        companyId: company.id,
        date: inv.paymentDate || inv.date,
        glosa: `Cobro de Factura #${inv.invoiceNumber} (${inv.paymentMethod || 'Transferencia'}).`,
        sourceType: 'Cobro Factura',
        lines: [
          {
            code: '1101',
            accountName: 'Caja y Bancos',
            debit: inv.total,
            credit: 0,
          },
          {
            code: '1102',
            accountName: 'Clientes por Cobrar',
            debit: 0,
            credit: inv.total,
          },
        ],
      });
    }
  }

  // 4. Asientos manuales
  for (const m of manualEntries) {
    entries.push(m);
  }

  entries.sort((a, b) => a.date.localeCompare(b.date));

  // Totales RCV & F29
  const netPurchases = receivedPurchases.reduce((s, p) => s + p.netTotal, 0);
  const ivaCredit = receivedPurchases.reduce((s, p) => s + p.ivaAmount, 0);
  const totalPurchases = receivedPurchases.reduce((s, p) => s + p.total, 0);

  const netSales = invoices.reduce((s, i) => s + i.netTotal, 0);
  const ivaDebit = invoices.reduce((s, i) => s + i.ivaAmount, 0);
  const totalSales = invoices.reduce((s, i) => s + i.total, 0);

  const vatDiff = ivaDebit - ivaCredit;
  const vatBalanceToPay = vatDiff > 0 ? vatDiff : 0;
  const vatRemainder = vatDiff < 0 ? Math.abs(vatDiff) : 0;
  const ppmEstimated = Math.round(netSales * 0.01);
  const f29TotalToPay = vatBalanceToPay + ppmEstimated;

  // Mayor acumulado por código de cuenta
  const sumAccount = (code: string): { debit: number; credit: number } => {
    let debit = 0;
    let credit = 0;
    for (const e of entries) {
      for (const line of e.lines) {
        if (line.code === code) {
          debit += line.debit;
          credit += line.credit;
        }
      }
    }
    return { debit, credit };
  };

  const c1101 = sumAccount('1101');
  const c1102 = sumAccount('1102');
  const c1103 = sumAccount('1103');
  const c1104 = sumAccount('1104');
  const c2101 = sumAccount('2101');
  const c2102 = sumAccount('2102');
  const c3101 = sumAccount('3101');
  const c4101 = sumAccount('4101');
  const c5101 = sumAccount('5101');
  const c5201 = sumAccount('5201');

  const cashBalance = c1101.debit - c1101.credit;
  const accountsReceivable = c1102.debit - c1102.credit;
  const catalogInventoryValue = products.reduce(
    (s, p) => s + p.stock * p.initialCost,
    0
  );
  const ledgerInventory = c1103.debit - c1103.credit;
  const inventoryValue = catalogInventoryValue;
  const initialInventoryContribution = Math.max(
    0,
    catalogInventoryValue - Math.max(0, ledgerInventory)
  );
  const ivaCreditAsset = Math.max(0, c1104.debit - c1104.credit);

  const accountsPayable = Math.max(0, c2101.credit - c2101.debit);
  const ivaDebitLiability = Math.max(0, c2102.credit - c2102.debit);
  const socialCapital =
    c3101.credit - c3101.debit + initialInventoryContribution;

  const salesRevenue = c4101.credit - c4101.debit;
  const costOfSales = c5101.debit - c5101.credit;
  const operatingExpenses = c5201.debit - c5201.credit;
  const grossMargin = salesRevenue - costOfSales;
  const netIncome = grossMargin - operatingExpenses;

  const totalAssets =
    cashBalance + accountsReceivable + inventoryValue + ivaCreditAsset;
  const totalLiabilities = accountsPayable + ivaDebitLiability;
  const totalEquity = socialCapital + netIncome;

  return {
    journalEntries: entries,
    netPurchases,
    ivaCredit,
    totalPurchases,
    netSales,
    ivaDebit,
    totalSales,
    vatBalanceToPay,
    vatRemainder,
    ppmEstimated,
    f29TotalToPay,
    costOfSales,
    operatingExpenses,
    grossMargin,
    netIncome,
    cashBalance,
    accountsReceivable,
    inventoryValue,
    ivaCreditAsset,
    accountsPayable,
    ivaDebitLiability,
    socialCapital,
    totalAssets,
    totalLiabilities,
    totalEquity,
  };
}
