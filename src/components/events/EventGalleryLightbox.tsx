'use client';

import * as React from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProtectedImage } from '@/components/security/ProtectedImage';

export interface GalleryItem {
  id: string;
  url: string;
  title?: string;
  caption?: string;
  eventTitle?: string;
  date?: string;
  mediaType?: 'promotional_asset' | 'event_photograph';
}

interface EventGalleryLightboxProps {
  items: GalleryItem[];
  initialIndex?: number;
  isOpen: boolean;
  onClose: () => void;
}

export function EventGalleryLightbox({
  items,
  initialIndex = 0,
  isOpen,
  onClose,
}: EventGalleryLightboxProps) {
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex);

  React.useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, isOpen]);

  // Handle keyboard shortcuts (Esc to close, Left/Right arrows to navigate)
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items.length, onClose]);

  if (!isOpen || items.length === 0) return null;

  const currentItem = items[currentIndex];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : items.length - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev < items.length - 1 ? prev + 1 : 0));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Event Photograph Preview"
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between text-white/80 z-10" onClick={(e) => e.stopPropagation()}>
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#5A83B5] font-bold block">
              {currentItem.eventTitle || 'EDC HITAM Media Archive'}
            </span>
            {currentItem.mediaType === 'promotional_asset' || currentItem.url.toLowerCase().includes('poster') || currentItem.url.toLowerCase().includes('banner') ? (
              <span className="text-[9px] font-mono uppercase tracking-wide px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-300 border border-sky-700/60 font-semibold">
                Promotional Asset / Poster
              </span>
            ) : (
              <span className="text-[9px] font-mono uppercase tracking-wide px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-700/60 font-semibold">
                Authentic Retrospective Photo
              </span>
            )}
          </div>
          <p className="text-xs text-white font-medium">
            {currentItem.title || currentItem.caption || 'Event Photograph'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-white/60">
            {currentIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            title="Close Preview (Esc)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden" onClick={(e) => e.stopPropagation()}>
        {/* Previous Button */}
        {items.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-2 sm:left-4 z-20 p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white/90 hover:text-white border border-white/20 transition-all hover:scale-105"
            title="Previous Photograph (Left Arrow)"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        {/* The Image (Protected View) */}
        <div className="relative w-full h-full max-w-5xl max-h-[75vh] flex items-center justify-center">
          <ProtectedImage
            src={currentItem.url}
            alt={currentItem.caption || currentItem.title || 'Event Photograph'}
            objectFit="contain"
            aspectRatioClass="w-full h-full min-h-[320px] rounded-md"
            showWatermark={true}
            enableAntiCapture={true}
          />
        </div>

        {/* Next Button */}
        {items.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-2 sm:right-4 z-20 p-2.5 rounded-full bg-black/50 hover:bg-black/80 text-white/90 hover:text-white border border-white/20 transition-all hover:scale-105"
            title="Next Photograph (Right Arrow)"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Bottom Caption Bar */}
      <div className="text-center z-10 max-w-2xl mx-auto" onClick={(e) => e.stopPropagation()}>
        {currentItem.caption && (
          <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
            {currentItem.caption}
          </p>
        )}
        {currentItem.date && (
          <span className="text-[10px] font-mono text-slate-400 mt-1 block">
            Recorded: {currentItem.date}
          </span>
        )}
      </div>
    </div>
  );
}
