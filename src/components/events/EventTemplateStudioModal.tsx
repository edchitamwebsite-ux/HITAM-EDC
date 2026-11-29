'use client';

import * as React from 'react';
import { 
  X, 
  Plus, 
  Copy, 
  Archive, 
  Trash2, 
  Eye, 
  Layers, 
  Search, 
  Check, 
  Sparkles,
  ArrowRight,
  BookOpen,
  Calendar,
  Clock,
  HelpCircle
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EventTemplate, EventCategory } from '@/types';
import { 
  getEventTemplates, 
  saveEventTemplate, 
  duplicateEventTemplate, 
  archiveEventTemplate, 
  deleteEventTemplate 
} from '@/lib/event-manager';

interface EventTemplateStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: EventTemplate) => void;
  onPreviewTemplate: (template: EventTemplate) => void;
}

export function EventTemplateStudioModal({
  isOpen,
  onClose,
  onSelectTemplate,
  onPreviewTemplate,
}: EventTemplateStudioModalProps) {
  const [templates, setTemplates] = React.useState<EventTemplate[]>([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<string>('all');
  const [showArchived, setShowArchived] = React.useState(false);
  const [actionSuccess, setActionSuccess] = React.useState<string | null>(null);

  const loadTemplates = React.useCallback(() => {
    setTemplates(getEventTemplates());
  }, []);

  React.useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen, loadTemplates]);

  if (!isOpen) return null;

  const handleDuplicate = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    duplicateEventTemplate(id);
    loadTemplates();
    showToast('Template duplicated successfully');
  };

  const handleArchive = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    archiveEventTemplate(id);
    loadTemplates();
    showToast('Template archive status updated');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this template? Existing events created from it will remain intact.')) {
      deleteEventTemplate(id);
      loadTemplates();
      showToast('Template removed');
    }
  };

  const showToast = (msg: string) => {
    setActionSuccess(msg);
    setTimeout(() => setActionSuccess(null), 3000);
  };

  const filteredTemplates = templates.filter(t => {
    const matchesSearch = 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesArchive = showArchived ? true : !t.is_archived;
    return matchesSearch && matchesCategory && matchesArchive;
  });

  const categories: Array<{ label: string; value: string }> = [
    { label: 'All Categories', value: 'all' },
    { label: 'Workshop', value: 'Workshop' },
    { label: 'Hackathon', value: 'Hackathon' },
    { label: 'Seminar', value: 'Seminar' },
    { label: 'Webinar', value: 'Webinar' },
    { label: 'Bootcamp', value: 'Bootcamp' },
    { label: 'Competition', value: 'Competition' },
    { label: 'Guest Lecture', value: 'Guest_Lecture' },
    { label: 'Networking', value: 'Networking' },
  ];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-[#174581]/10 text-[#174581] flex items-center justify-center">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1D3461] font-heading">
                Event Template Studio
              </h2>
              <p className="text-xs text-slate-500">
                Choose or customize reusable event blueprints. Events created from templates are 100% independent.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {actionSuccess && (
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200 animate-in fade-in">
                {actionSuccess}
              </span>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#437BC1] focus:bg-white"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#437BC1]"
            >
              {categories.map((c, idx) => (
                <option key={idx} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <label className="flex items-center gap-1.5 text-xs text-slate-600 select-none cursor-pointer">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(e) => setShowArchived(e.target.checked)}
                className="rounded border-slate-300 text-[#174581] focus:ring-[#174581]"
              />
              <span>Show Archived</span>
            </label>
          </div>
        </div>

        {/* Templates Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          {filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <BookOpen className="h-10 w-10 text-slate-300 mb-2" />
              <p className="text-sm font-semibold text-slate-700">No templates found matching your filter</p>
              <p className="text-xs text-slate-500 mt-1">Try selecting All Categories or resetting the search term.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className={`bg-white rounded-xl border transition-all duration-200 p-5 flex flex-col justify-between hover:shadow-md hover:border-[#437BC1]/60 group relative ${
                    template.is_archived ? 'opacity-60 border-slate-300 bg-slate-50' : 'border-slate-200 shadow-xs'
                  }`}
                >
                  <div className="space-y-3">
                    
                    {/* Top Category Badge & Actions */}
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-blue-50 text-[#174581] border border-blue-200">
                        {template.category.replace('_', ' ')}
                      </span>
                      {template.is_archived && (
                        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded">
                          Archived
                        </span>
                      )}
                    </div>

                    {/* Template Title & Description */}
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-[#174581] transition-colors font-heading">
                        {template.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-3 mt-1.5 leading-relaxed">
                        {template.description}
                      </p>
                    </div>

                    {/* Structural Summary Chips */}
                    <div className="pt-2 flex flex-wrap gap-1.5 text-[10px] font-mono text-slate-500">
                      {template.agenda && template.agenda.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                          {template.agenda.length} Agenda Slots
                        </span>
                      )}
                      {template.custom_questions && template.custom_questions.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                          {template.custom_questions.length} Custom Qs
                        </span>
                      )}
                      {template.prizes && template.prizes.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                          Prizes Configured
                        </span>
                      )}
                      {template.default_fields?.event_type === 'team' && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Team Sprint
                        </span>
                      )}
                    </div>

                  </div>

                  {/* Bottom Action Footer */}
                  <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPreviewTemplate(template);
                        }}
                        className="p-1.5 text-slate-500 hover:text-[#174581] hover:bg-slate-100 rounded transition-colors"
                        title="Preview Template Structure"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDuplicate(template.id, e)}
                        className="p-1.5 text-slate-500 hover:text-[#174581] hover:bg-slate-100 rounded transition-colors"
                        title="Duplicate as New Template"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleArchive(template.id, e)}
                        className="p-1.5 text-slate-500 hover:text-amber-700 hover:bg-slate-100 rounded transition-colors"
                        title={template.is_archived ? 'Restore Template' : 'Archive Template'}
                      >
                        <Archive className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(template.id, e)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                        title="Delete Template"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <Button
                      variant="steel-primary"
                      size="sm"
                      onClick={() => onSelectTemplate(template)}
                      className="text-xs font-bold gap-1 px-3 py-1"
                    >
                      <span>Use Template</span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Bottom Bar */}
        <div className="p-4 border-t border-slate-200 bg-white flex items-center justify-between text-xs text-slate-500">
          <span>{templates.length} reusable templates available. Baseline templates are fully editable.</span>
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            Close Studio
          </button>
        </div>

      </div>
    </div>
  );
}
