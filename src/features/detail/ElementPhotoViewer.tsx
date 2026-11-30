import { useState } from 'react'
import { Camera, Maximize2, X } from 'lucide-react'
import { getElementPhoto, type ElementPhotoSpecimen } from '../../data/elementPhotosData.ts'
import type { ElementRecord } from '../../domain/schema.ts'

interface Props {
  element: ElementRecord
  size?: 'compact' | 'spotlight' | 'normal' | 'large'
  showCaption?: boolean
}

export function ElementPhotoViewer({ element: e, size = 'normal', showCaption = true }: Props) {
  const photo: ElementPhotoSpecimen = getElementPhoto(e.number, e.symbol, e.name)
  const [failedElementNumber, setFailedElementNumber] = useState<number | null>(null)
  const [isZoomed, setIsZoomed] = useState(false)

  const imgError = failedElementNumber === e.number

  const isCompact = size === 'compact'
  const isSpotlight = size === 'spotlight'
  const isLarge = size === 'large'

  const containerHeight = isCompact
    ? 'h-24 w-28'
    : isSpotlight
      ? 'h-44 w-full'
      : isLarge
        ? 'h-52 w-full sm:h-64'
        : 'h-36 w-full sm:h-44'

  return (
    <div className="relative flex w-full flex-col items-center">
      {/* Photo Frame Container */}
      <div
        className={`relative overflow-hidden rounded-xl border border-line/80 bg-ink/90 shadow-md group ${containerHeight} flex items-center justify-center`}
      >
        {!imgError ? (
          <img
            src={isCompact ? photo.thumbnailUrl : photo.photoUrl}
            alt={`Authentic physical macro photograph of ${e.name} (${e.symbol})`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailedElementNumber(e.number)}
            className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${
              isSpotlight ? 'object-cover' : 'object-contain p-1.5'
            }`}
          />
        ) : (
          /* Graceful stylized macro photo fallback if offline or CDN blocked */
          <div className="flex h-full w-full flex-col items-center justify-center p-3 text-center bg-gradient-to-br from-panel-2 via-ink to-panel">
            <Camera size={24} className="text-accent/70 mb-1" aria-hidden="true" />
            <span className="font-semibold text-xs text-text">{photo.sampleType}</span>
            <span className="text-[0.65rem] text-muted mt-0.5 max-w-[180px] truncate">{photo.caption}</span>
          </div>
        )}

        {/* Floating Zoom / Lightbox Trigger */}
        {!imgError && !isCompact && (
          <button
            type="button"
            onClick={() => setIsZoomed(true)}
            aria-label={`Zoom photograph of ${e.name}`}
            className="absolute bottom-2 right-2 rounded-lg border border-line bg-panel/85 p-1.5 text-text backdrop-blur-md opacity-0 group-hover:opacity-100 hover:border-accent hover:text-accent transition-all shadow-sm"
          >
            <Maximize2 size={13} aria-hidden="true" />
          </button>
        )}

        {/* Specimen Type Label Pill */}
        <div className="absolute top-2 left-2 pointer-events-none">
          <span className="inline-flex items-center gap-1 rounded-md border border-line/70 bg-panel/85 px-1.5 py-0.5 text-[0.65rem] font-bold text-accent shadow-sm backdrop-blur-sm">
            <Camera size={10} aria-hidden="true" />
            <span>Photo</span>
          </span>
        </div>
      </div>

      {/* Caption & Attribution */}
      {showCaption && !isCompact && !isSpotlight && (
        <div className="mt-2 w-full text-center">
          <div className="flex items-center justify-center gap-1 text-[0.72rem] font-bold text-text">
            <span>{photo.sampleType}</span>
            <span className="text-muted">&middot;</span>
            <span className="font-mono text-accent">Z={e.number}</span>
          </div>
          <p className="mt-0.5 text-[0.7rem] text-muted leading-relaxed line-clamp-2 max-w-md mx-auto">
            {photo.caption}
          </p>
          <span className="mt-1 block text-[0.62rem] text-muted/70 italic">
            Credit: {photo.credit}
          </span>
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {isZoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`High-resolution macro photo of ${e.name}`}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4 backdrop-blur-xl animate-in fade-in duration-200"
        >
          <div className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-2xl border border-line bg-panel p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-line pb-2 mb-3">
              <div className="flex items-center gap-2">
                <Camera size={18} className="text-accent" aria-hidden="true" />
                <h4 className="font-bold text-sm text-text">
                  Scientific Macro Specimen: {e.name} ({e.symbol})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setIsZoomed(false)}
                aria-label="Close photo preview"
                className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-panel-2 hover:border-accent hover:text-accent"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="flex max-h-[65vh] items-center justify-center overflow-hidden rounded-xl bg-ink/90 p-2">
              <img
                src={photo.photoUrl}
                alt={photo.caption}
                className="max-h-[60vh] w-auto object-contain rounded-lg shadow-lg"
              />
            </div>

            <div className="mt-3 text-xs text-text/90">
              <p className="font-semibold">{photo.caption}</p>
              <div className="mt-1 flex items-center justify-between text-[0.7rem] text-muted">
                <span>Sample Type: {photo.sampleType}</span>
                <span>{photo.credit}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
