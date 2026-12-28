import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  HRDocumentTemplate,
  HRSpecialtyArea,
  UserSession,
} from '../types/workspace';

interface DocumentsViewProps {
  session: UserSession;
  templates: HRDocumentTemplate[];
  onSaveTemplate?: (template: HRDocumentTemplate) => void;
  onDeleteTemplate?: (id: string) => void;
}

const CATEGORIES: Array<'Todas' | HRSpecialtyArea> = [
  'Todas',
  'Reclutamiento y Selección',
  'Remuneraciones y Finiquitos',
  'Legislación Laboral',
  'Clima y Bienestar',
  'Práctica y Vinculación',
];

const AREA_OPTIONS: HRSpecialtyArea[] = [
  'Reclutamiento y Selección',
  'Remuneraciones y Finiquitos',
  'Legislación Laboral',
  'Clima y Bienestar',
  'Práctica y Vinculación',
];

export const DocumentsView: React.FC<DocumentsViewProps> = ({
  session,
  templates,
  onSaveTemplate,
  onDeleteTemplate,
}) => {
  const isDocente = session.role === 'docente_admin';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'Todas' | HRSpecialtyArea>('Todas');
  const [selectedId, setSelectedId] = useState<string>(templates[0]?.id || '');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal de creación/edición (solo docente)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTpl, setEditingTpl] = useState<HRDocumentTemplate | null>(null);
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [tplCategory, setTplCategory] = useState<HRSpecialtyArea>(
    'Reclutamiento y Selección'
  );
  const [targetCourse, setTargetCourse] = useState<
    '3° Medio' | '4° Medio' | 'Ambos'
  >('Ambos');
  const [format, setFormat] = useState('Pauta / Documento');
  const [summary, setSummary] = useState('');
  const [legalReference, setLegalReference] = useState('');
  const [sectionsText, setSectionsText] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter((t) => {
      const catOk = category === 'Todas' || t.category === category;
      const qOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.code.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [templates, search, category]);

  const activeTemplate =
    templates.find((t) => t.id === selectedId) || filtered[0] || null;

  const handleCopyOutline = async (tpl: HRDocumentTemplate) => {
    const text = `${tpl.code} — ${tpl.title}\nReferencia: ${tpl.legalReference}\n\nSecciones clave:\n${tpl.keySections
      .map((s, idx) => `${idx + 1}. ${s}`)
      .join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(tpl.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Silencioso si el navegador restringe portapapeles
    }
  };

  const openNewTemplate = () => {
    if (!isDocente) return;
    setEditingTpl(null);
    setFormError(null);
    setCode(`FMT-${String(templates.length + 1).padStart(2, '0')}`);
    setTitle('');
    setTplCategory('Reclutamiento y Selección');
    setTargetCourse('Ambos');
    setFormat('Pauta / Rúbrica');
    setSummary('');
    setLegalReference('Código del Trabajo / Mineduc TP');
    setSectionsText('');
    setModalOpen(true);
  };

  const openEditTemplate = (tpl: HRDocumentTemplate) => {
    if (!isDocente) return;
    setEditingTpl(tpl);
    setFormError(null);
    setCode(tpl.code);
    setTitle(tpl.title);
    setTplCategory(tpl.category);
    setTargetCourse(tpl.targetCourse);
    setFormat(tpl.format);
    setSummary(tpl.summary);
    setLegalReference(tpl.legalReference);
    setSectionsText(tpl.keySections.join('\n'));
    setModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDocente || !onSaveTemplate) return;
    setFormError(null);

    const parsedSections = sectionsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || !summary.trim() || parsedSections.length === 0) {
      setFormError(
        'Complete el título, el propósito del instrumento y al menos una sección clave.'
      );
      return;
    }

    const record: HRDocumentTemplate = {
      id: editingTpl ? editingTpl.id : `tpl-${Date.now()}`,
      code: code.trim() || 'FMT-00',
      title: title.trim(),
      category: tplCategory,
      targetCourse,
      format: format.trim() || 'Documento',
      summary: summary.trim(),
      legalReference: legalReference.trim() || 'Referencia interna RR.HH.',
      keySections: parsedSections,
    };

    onSaveTemplate(record);
    setSelectedId(record.id);
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 transition-colors">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar plantilla, código o referencia legal..."
            className="w-full h-10 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0D243C]/20"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1524] rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  category === cat
                    ? 'bg-white dark:bg-[#1A2D47] text-[#0D243C] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat === 'Todas' ? 'Todas' : cat.split(' ')[0]}
              </button>
            ))}
          </div>

          {isDocente && onSaveTemplate ? (
            <button
              type="button"
              onClick={openNewTemplate}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Pauta</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Eye className="w-3.5 h-3.5" />
              <span>Solo visualización</span>
            </span>
          )}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden transition-colors">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No se encontraron formatos con ese criterio de búsqueda.
            </div>
          ) : (
            filtered.map((tpl) => {
              const selected = activeTemplate?.id === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`w-full text-left px-6 py-4 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                    selected
                      ? 'bg-slate-100/80 dark:bg-slate-800/70'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText className="w-4 h-4 text-[#0D243C] dark:text-[#F5B800] shrink-0 mt-1" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono">{tpl.code}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{tpl.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{tpl.targetCourse}</span>
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {tpl.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {tpl.summary}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 mt-1">
                    {tpl.format}
                  </span>
                </button>
              );
            })
          )}
        </section>

        <aside className="lg:col-span-5 bg-white dark:bg-[#111E31] border border-slate-200 dark:border-slate-800 rounded-xl p-6 transition-colors">
          {activeTemplate ? (
            <div className="space-y-5">
              <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold">
                      {activeTemplate.code}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span>{activeTemplate.targetCourse}</span>
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white mt-1 leading-snug">
                    {activeTemplate.title}
                  </h2>
                </div>

                {isDocente && (
                  <div className="flex items-center gap-1 shrink-0">
                    {onSaveTemplate && (
                      <button
                        type="button"
                        onClick={() => openEditTemplate(activeTemplate)}
                        className="p-1.5 rounded text-slate-500 hover:text-[#0D243C] dark:text-slate-400 dark:hover:text-white cursor-pointer"
                        title="Editar pauta o formato"
                        aria-label={`Editar ${activeTemplate.title}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    {onDeleteTemplate && (
                      <button
                        type="button"
                        onClick={() => onDeleteTemplate(activeTemplate.id)}
                        className="p-1.5 rounded text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 cursor-pointer"
                        title="Eliminar pauta"
                        aria-label={`Eliminar ${activeTemplate.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Propósito del Instrumento
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {activeTemplate.summary}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Estructura y Secciones Obligatorias
                </p>
                <ol className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                  {activeTemplate.keySections.map((sec, idx) => (
                    <li key={idx} className="leading-snug">
                      {sec}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Marco Referencial
                  </p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                    {activeTemplate.legalReference}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyOutline(activeTemplate)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-xs font-semibold hover:bg-[#153658] dark:hover:bg-[#e5ad00] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedId === activeTemplate.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Estructura copiada</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar pauta</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Seleccione un documento del listado para ver su estructura.
            </p>
          )}
        </aside>
      </div>

      {/* Modal Crear / Editar Pauta (solo Docente) */}
      {isDocente && modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-xl bg-white dark:bg-[#111E31] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-6">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0D243C] dark:text-white">
                {editingTpl
                  ? 'Editar Pauta / Formato RR.HH.'
                  : 'Nueva Pauta de Evaluación o Formato'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                aria-label="Cerrar ventana"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Código
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Título de la Pauta o Documento *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Pauta de Evaluación Liquidación de Sueldo"
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Área RR.HH.
                  </label>
                  <select
                    value={tplCategory}
                    onChange={(e) =>
                      setTplCategory(e.target.value as HRSpecialtyArea)
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                  >
                    {AREA_OPTIONS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Curso Objetivo
                  </label>
                  <select
                    value={targetCourse}
                    onChange={(e) =>
                      setTargetCourse(
                        e.target.value as '3° Medio' | '4° Medio' | 'Ambos'
                      )
                    }
                    className="w-full h-10 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="Ambos">Ambos</option>
                    <option value="3° Medio">3° Medio</option>
                    <option value="4° Medio">4° Medio</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Formato
                  </label>
                  <input
                    type="text"
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Propósito del Instrumento *
                </label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Marco Referencial
                </label>
                <input
                  type="text"
                  value={legalReference}
                  onChange={(e) => setLegalReference(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Secciones / Criterios de Evaluación (una por línea) *
                </label>
                <textarea
                  rows={4}
                  value={sectionsText}
                  onChange={(e) => setSectionsText(e.target.value)}
                  placeholder={'Identificación del trabajador y empresa\nCálculo de haberes imponibles\nDescuentos legales AFP y Salud'}
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1524] text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[#0D243C] dark:bg-[#F5B800] text-white dark:text-[#0D243C] text-sm font-semibold cursor-pointer"
                >
                  {editingTpl ? 'Guardar Cambios' : 'Crear Pauta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
