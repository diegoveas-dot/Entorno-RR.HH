import React from 'react';
import {
  CheckCircle2,
  CircleDashed,
  Clock,
  FileSearch,
} from 'lucide-react';
import { ProjectStage } from '../types/workspace';

interface StageTextIndicatorProps {
  stage: ProjectStage;
}

export const StageTextIndicator: React.FC<StageTextIndicatorProps> = ({
  stage,
}) => {
  switch (stage) {
    case 'Planificación':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
          <CircleDashed className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
          <span>Planificación</span>
        </span>
      );
    case 'En Ejecución':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
          <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>En Ejecución</span>
        </span>
      );
    case 'Revisión Docente':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
          <FileSearch className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Revisión Docente</span>
        </span>
      );
    case 'Finalizado':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Finalizado</span>
        </span>
      );
  }
};
