import React from 'react';
import {
  ArrowLeftRight,
  Briefcase,
  Building2,
  Cpu,
  ShoppingCart,
  Stethoscope,
  Truck,
  Utensils,
  Wrench,
} from 'lucide-react';
import { CompanyIconKey, SimulatedCompany } from '../../types/workspace';

export const CompanyIconGlyph: React.FC<{
  iconKey: CompanyIconKey;
  className?: string;
}> = ({ iconKey, className = 'w-6 h-6' }) => {
  switch (iconKey) {
    case 'retail':
      return <ShoppingCart className={className} />;
    case 'tech':
      return <Cpu className={className} />;
    case 'hardware':
      return <Wrench className={className} />;
    case 'medical':
      return <Stethoscope className={className} />;
    case 'food':
      return <Utensils className={className} />;
    case 'logistics':
      return <Truck className={className} />;
    case 'services':
      return <Briefcase className={className} />;
    default:
      return <Building2 className={className} />;
  }
};

export const ActiveCompanyBanner: React.FC<{
  company: SimulatedCompany;
  onChangeSimulation: () => void;
}> = ({ company, onChangeSimulation }) => {
  return (
    <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-9 h-9 rounded-lg bg-[#0D243C] dark:bg-[#193454] text-white flex items-center justify-center shrink-0">
          <CompanyIconGlyph iconKey={company.icon} className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <p className="font-display text-sm sm:text-base font-bold text-[#0D243C] dark:text-white truncate">
            Simulación Activa:{' '}
            <span className="text-[#1D4ED8] dark:text-[#60A5FA]">
              {company.tradeName}
            </span>
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            <span>{company.legalName}</span>
            <span aria-hidden="true"> · </span>
            <span className="font-mono">{company.rut}</span>
            <span aria-hidden="true"> · </span>
            <span>{company.rubro}</span>
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onChangeSimulation}
        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <ArrowLeftRight className="w-3.5 h-3.5" />
        <span>Cambiar Simulación</span>
      </button>
    </div>
  );
};

export const NoActiveCompanyState: React.FC<{
  moduleLabel: string;
  onGoToCompanies: () => void;
}> = ({ moduleLabel, onGoToCompanies }) => {
  return (
    <div className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center max-w-2xl mx-auto">
      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#0B1524] border border-slate-200 dark:border-slate-800 flex items-center justify-center mx-auto text-[#0D243C] dark:text-[#F5B800]">
        <Building2 className="w-6 h-6" />
      </div>
      <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-4">
        Selecciona o crea una empresa para usar {moduleLabel}
      </h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-md mx-auto leading-relaxed">
        Cada empresa simulada mantiene sus propios clientes, proveedores,
        catálogo de productos, órdenes de compra, ventas y reportes contables.
      </p>
      <button
        type="button"
        onClick={onGoToCompanies}
        className="mt-5 inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#65A30D] hover:bg-[#578d0b] text-white text-sm font-semibold transition-colors cursor-pointer"
      >
        <Building2 className="w-4 h-4" />
        <span>Ir a Empresas y Simulación</span>
      </button>
    </div>
  );
};
