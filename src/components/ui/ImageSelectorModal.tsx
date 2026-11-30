'use client';

import * as React from 'react';
import Image from 'next/image';
import { 
  X, 
  Search, 
  Check, 
  Copy, 
  ImageIcon, 
  Folder, 
  ExternalLink,
  Sparkles,
  Link as LinkIcon
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { REPOSITORY_IMAGE_ASSETS, RepositoryAsset } from '@/lib/asset-registry';

interface ImageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (path: string) => void;
  initialSelectedPath?: string;
  title?: string;
}

export function ImageSelectorModal({
  isOpen,
  onClose,
  onSelectImage,
  initialSelectedPath,
  title = 'Select Image from Repository',
}: ImageSelectorModalProps) {
  const [selectedPath, setSelectedPath] = React.useState<string>(initialSelectedPath || '');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [customPath, setCustomPath] = React.useState<string>('');
  const [copiedPath, setCopiedPath] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (initialSelectedPath) {
      setSelectedPath(initialSelectedPath);
      setCustomPath(initialSelectedPath);
    }
  }, [initialSelectedPath, isOpen]);

  if (!isOpen) return null;

  const filteredAssets = REPOSITORY_IMAGE_ASSETS.filter(a => {
    const matchesCategory = activeCategory === 'all' || a.category === activeCategory;
    const matchesSearch = 
      a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.path.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleConfirm = () => {
    const finalPath = selectedPath || customPath;
    if (finalPath) {
      onSelectImage(finalPath);
      onClose();
    }
  };

  const handleCopy = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof navigator !== 'undefined') {
      navigator.clipboard.writeText(path);
      setCopiedPath(path);
      setTimeout(() => setCopiedPath(null), 2000);
    }
  };

  const categories = [
    { id: 'all', label: 'All Repository Images' },
    { id: 'events', label: 'Events & Posters' },
    { id: 'brand', label: 'Brand & Crests' },
    { id: 'team', label: 'Team & Board' },
  ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-4xl h-[82vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-[#174581]/10 text-[#174581] flex items-center justify-center">
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1D3461] font-heading">{title}</h3>
              <p className="text-[11px] text-slate-500">Pick from committed repository assets in public/images/ or enter an external URL.</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-3 border-b border-slate-200 bg-white flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setActiveCategory(c.id)}
                className={`px-2.5 py-1 rounded text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeCategory === c.id
                    ? 'bg-[#174581] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search filename or path..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1 bg-slate-50 border border-slate-200 rounded text-xs text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#437BC1] focus:bg-white"
            />
          </div>
        </div>

        {/* Images Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50/50">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredAssets.map((asset) => {
              const isSelected = selectedPath === asset.path;
              return (
                <div
                  key={asset.id}
                  onClick={() => {
                    setSelectedPath(asset.path);
                    setCustomPath(asset.path);
                  }}
                  className={`bg-white rounded-lg border transition-all cursor-pointer overflow-hidden flex flex-col justify-between group ${
                    isSelected 
                      ? 'border-[#174581] ring-2 ring-[#174581]/30 shadow-md' 
                      : 'border-slate-200 hover:border-slate-400 hover:shadow-xs'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative w-full h-32 bg-slate-100 flex items-center justify-center p-2 overflow-hidden">
                    <Image
                      src={asset.path}
                      alt={asset.name}
                      fill
                      className="object-contain p-2 group-hover:scale-105 transition-transform duration-200"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    {isSelected && (
                      <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-[#174581] text-white flex items-center justify-center shadow">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="p-2.5 space-y-1 border-t border-slate-100 bg-white">
                    <h4 className="text-[11px] font-bold text-slate-900 truncate" title={asset.name}>
                      {asset.name}
                    </h4>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[9px] text-slate-400 truncate">
                        {asset.path}
                      </span>
                      <button
                        onClick={(e) => handleCopy(asset.path, e)}
                        className="text-slate-400 hover:text-slate-700 p-0.5"
                        title="Copy relative web path"
                      >
                        {copiedPath === asset.path ? <Check className="h-2.5 w-2.5 text-emerald-600" /> : <Copy className="h-2.5 w-2.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Custom Path Input & Confirmation Footer */}
        <div className="p-3.5 border-t border-slate-200 bg-white space-y-3">
          <div className="flex items-center gap-2">
            <LinkIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Or enter custom image path (e.g. /images/events/custom.png or https://...)"
              value={customPath}
              onChange={(e) => {
                setCustomPath(e.target.value);
                setSelectedPath(e.target.value);
              }}
              className="flex-1 p-1.5 bg-slate-50 border border-slate-200 rounded text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#437BC1] focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-mono text-slate-500 truncate max-w-sm">
              Selected: <strong className="text-slate-900">{selectedPath || 'None'}</strong>
            </span>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
                Cancel
              </Button>
              <Button
                variant="steel-primary"
                size="sm"
                onClick={handleConfirm}
                disabled={!selectedPath && !customPath}
                className="text-xs font-bold gap-1 px-4"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Confirm Image</span>
              </Button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
