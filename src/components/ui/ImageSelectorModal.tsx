'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  X,
  Search,
  Check,
  Copy,
  ImageIcon,
  Link as LinkIcon,
  Upload,
  Cloud,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { REPOSITORY_IMAGE_ASSETS, RepositoryAsset } from '@/lib/asset-registry';

interface ImageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (path: string) => void;
  initialSelectedPath?: string;
  title?: string;
  uploadFolder?: 'events' | 'team' | 'startups' | 'brand' | 'gallery';
}

export function ImageSelectorModal({
  isOpen,
  onClose,
  onSelectImage,
  initialSelectedPath,
  title = 'Select or Upload Image',
  uploadFolder = 'gallery',
}: ImageSelectorModalProps) {
  const [selectedPath, setSelectedPath] = React.useState<string>(initialSelectedPath || '');
  const [searchQuery, setSearchQuery] = React.useState<string>('');
  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [customPath, setCustomPath] = React.useState<string>('');
  const [copiedPath, setCopiedPath] = React.useState<string | null>(null);
  const [assetsList, setAssetsList] = React.useState<RepositoryAsset[]>(REPOSITORY_IMAGE_ASSETS);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (initialSelectedPath) {
      setSelectedPath(initialSelectedPath);
      setCustomPath(initialSelectedPath);
    }
    if (isOpen) {
      setUploadError(null);
      fetch('/api/admin/assets')
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json?.success && Array.isArray(json.assets)) {
            setAssetsList(json.assets);
          }
        })
        .catch(() => {});
    }
  }, [initialSelectedPath, isOpen]);

  if (!isOpen) return null;

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', uploadFolder);
      formData.append('media_type', uploadFolder === 'events' ? 'promotional_asset' : 'event_photograph');

      const res = await fetch('/api/admin/gallery/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.asset?.url) {
        throw new Error(json?.error || `Upload failed (HTTP ${res.status})`);
      }

      const uploadedAsset: RepositoryAsset = {
        id: json.asset.id,
        name: json.asset.name || file.name,
        path: json.asset.url,
        category: uploadFolder === 'events' || uploadFolder === 'team' || uploadFolder === 'brand' ? uploadFolder : 'other',
        description: 'Uploaded to Supabase Cloud Storage',
      };

      setAssetsList((prev) => [uploadedAsset, ...prev]);
      setSelectedPath(uploadedAsset.path);
      setCustomPath(uploadedAsset.path);
    } catch (err: any) {
      setUploadError(err?.message || 'Could not upload image');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const filteredAssets = assetsList.filter((a) => {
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
    { id: 'all', label: `All (${assetsList.length})` },
    { id: 'events', label: 'Events & Posters' },
    { id: 'team', label: 'Team Portraits' },
    { id: 'brand', label: 'Brand & Crests' },
    { id: 'other', label: 'Uploaded / Startups' },
  ];

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-md shadow-2xl border border-[#E2E8F0] w-full max-w-4xl h-[84vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-md bg-[#174581]/10 text-[#174581] flex items-center justify-center">
              <ImageIcon className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1D3461] font-heading">{title}</h3>
              <p className="text-[11px] text-slate-500">
                Upload a new image directly to Cloud Storage, choose a repository asset, or paste any image URL.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                isUploading
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#1D3461] hover:bg-[#174581] text-white'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{isUploading ? 'Uploading...' : 'Upload Image'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                disabled={isUploading}
                onChange={handleDirectUpload}
              />
            </label>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-slate-800 hover:bg-slate-200 transition-colors"
              aria-label="Close image selector"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-xs text-rose-700 font-medium flex items-center justify-between">
            <span>{uploadError}</span>
            <button type="button" onClick={() => setUploadError(null)} className="font-bold">✕</button>
          </div>
        )}

        {/* Filter and Search Bar */}
        <div className="p-3 border-b border-[#E2E8F0] bg-white flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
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
              className="w-full pl-8 pr-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs text-slate-900 focus:outline-none focus:border-[#437BC1] focus:bg-white"
            />
          </div>
        </div>

        {/* Images Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#F8FAFC]">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredAssets.map((asset) => {
              const isSelected = selectedPath === asset.path;
              const isCloud = asset.path.startsWith('http');
              return (
                <div
                  key={asset.id}
                  onClick={() => {
                    setSelectedPath(asset.path);
                    setCustomPath(asset.path);
                  }}
                  className={`bg-white rounded-md border transition-colors cursor-pointer overflow-hidden flex flex-col justify-between group ${
                    isSelected
                      ? 'border-[#174581] ring-2 ring-[#174581]/30'
                      : 'border-[#E2E8F0] hover:border-slate-400'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="relative w-full h-32 bg-slate-100 flex items-center justify-center p-2 overflow-hidden">
                    <Image
                      src={asset.path}
                      alt={asset.name}
                      fill
                      unoptimized
                      className="object-contain p-2"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                    {isCloud && (
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#1D3461]/85 text-white text-[9px] font-mono inline-flex items-center gap-1">
                        <Cloud className="h-2.5 w-2.5" /> Cloud
                      </span>
                    )}
                    {isSelected && (
                      <div className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-[#174581] text-white flex items-center justify-center shadow">
                        <Check className="h-3 w-3" />
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="p-2.5 space-y-1 border-t border-[#E2E8F0] bg-white">
                    <h4 className="text-[11px] font-bold text-[#1D3461] truncate" title={asset.name}>
                      {asset.name}
                    </h4>
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[9px] text-slate-400 truncate">
                        {asset.path}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleCopy(asset.path, e)}
                        className="text-slate-400 hover:text-slate-700 p-0.5"
                        title="Copy path"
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
        <div className="p-3.5 border-t border-[#E2E8F0] bg-white space-y-3">
          <div className="flex items-center gap-2">
            <LinkIcon className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              placeholder="Or enter any image URL / path (/images/... or https://...)"
              value={customPath}
              onChange={(e) => {
                setCustomPath(e.target.value);
                setSelectedPath(e.target.value);
              }}
              className="flex-1 px-2.5 py-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-xs font-mono text-slate-800 focus:outline-none focus:border-[#437BC1] focus:bg-white"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] font-mono text-slate-500 truncate max-w-sm">
              Selected: <strong className="text-[#1D3461]">{selectedPath || 'None'}</strong>
            </span>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose} className="text-xs">
                Cancel
              </Button>
              <Button
                type="button"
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
