import { AlertCircle, Check, ImageUp, RefreshCw, Trash2 } from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import type { UploadedImage } from '../types/caption';
import {
  ACCEPTED_IMAGE_INPUT,
  formatFileSize,
  loadValidatedImage,
} from '../utils/imageValidation';

interface ImageUploaderProps {
  image: UploadedImage | null;
  isGenerating: boolean;
  error?: string;
  onImageSelect: (image: UploadedImage) => void;
  onImageRemove: () => void;
  onValidationError: (message: string) => void;
}

export function ImageUploader({
  image,
  isGenerating,
  error,
  onImageSelect,
  onImageRemove,
  onValidationError,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [justUploadedImage, setJustUploadedImage] =
    useState<UploadedImage | null>(null);

  const showUploadConfirmation =
    image !== null && justUploadedImage === image;

  useEffect(() => {
    if (!showUploadConfirmation) return;
    const timer = window.setTimeout(() => setJustUploadedImage(null), 2200);
    return () => window.clearTimeout(timer);
  }, [showUploadConfirmation]);

  const openFilePicker = () => {
    if (isGenerating) return;
    inputRef.current?.click();
  };

  const processFile = async (file: File | undefined) => {
    if (!file || isGenerating) return;

    setIsReading(true);
    try {
      const validated = await loadValidatedImage(file);
      setJustUploadedImage(validated);
      onImageSelect(validated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load the selected image. Please try another file.';
      onValidationError(message);
    } finally {
      setIsReading(false);
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    void processFile(file);
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isGenerating) setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging && !isGenerating) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const related = event.relatedTarget as Node | null;
    if (!related || !event.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void processFile(file);
  };

  return (
    <section aria-label="Image upload" className="flex h-full flex-col">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_INPUT}
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Choose an image file"
      />

      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-[0.09em] text-muted uppercase">
          Photo Canvas
        </span>

        <div className="flex items-center gap-1.5">
          {showUploadConfirmation && (
            <span className="animate-copy-pop inline-flex items-center gap-1 rounded-full bg-selected px-2 py-0.5 text-[11px] font-medium text-accent">
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>Photo ready</span>
            </span>
          )}

          {image ? (
            <span className="rounded-full bg-selected/70 px-2 py-0.5 text-[11px] font-medium tabular-nums text-accent">
              {image.width && image.height
                ? `${image.width} × ${image.height} · `
                : ''}
              {formatFileSize(image.sizeBytes)}
            </span>
          ) : (
            <span className="text-[11px] text-muted/80">JPG, PNG, WebP</span>
          )}
        </div>
      </div>

      {!image ? (
        <div
          role="button"
          tabIndex={0}
          data-dragging={isDragging ? 'true' : 'false'}
          onClick={openFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          aria-describedby={error ? 'image-upload-error' : 'image-upload-hint'}
          className={[
            'upload-canvas group relative flex min-h-[260px] flex-1 flex-col items-center justify-center rounded-2xl bg-surface px-6 py-9 text-center shadow-[0_6px_24px_-6px_rgba(33,24,47,0.07),0_1px_3px_rgba(33,24,47,0.04)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:min-h-[340px]',
            isDragging ? 'scale-[1.005] bg-selected/55' : '',
          ].join(' ')}
        >
          {/* Animated SVG dashed perimeter */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <rect
              x="1"
              y="1"
              width="calc(100% - 2px)"
              height="calc(100% - 2px)"
              rx="15"
              ry="15"
              fill="none"
              stroke={
                error
                  ? '#F87171'
                  : isDragging
                    ? '#4B2E83'
                    : '#B39DDB'
              }
              strokeWidth="1.25"
              strokeDasharray="7 6"
              className="upload-dash-rect transition-colors duration-200 group-hover:stroke-[#7D5BA6]"
            />
          </svg>

          {/* Photography viewfinder corner markers */}
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none absolute top-3.5 left-3.5 h-3.5 w-3.5 rounded-tl border-t-2 border-l-2 transition-all duration-200',
              isDragging
                ? 'translate-x-0.5 translate-y-0.5 border-accent'
                : 'border-lavender/75 group-hover:border-accent-secondary',
            ].join(' ')}
          />
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none absolute top-3.5 right-3.5 h-3.5 w-3.5 rounded-tr border-t-2 border-r-2 transition-all duration-200',
              isDragging
                ? '-translate-x-0.5 translate-y-0.5 border-accent'
                : 'border-lavender/75 group-hover:border-accent-secondary',
            ].join(' ')}
          />
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 rounded-bl border-b-2 border-l-2 transition-all duration-200',
              isDragging
                ? 'translate-x-0.5 -translate-y-0.5 border-accent'
                : 'border-lavender/75 group-hover:border-accent-secondary',
            ].join(' ')}
          />
          <span
            aria-hidden="true"
            className={[
              'pointer-events-none absolute right-3.5 bottom-3.5 h-3.5 w-3.5 rounded-br border-r-2 border-b-2 transition-all duration-200',
              isDragging
                ? '-translate-x-0.5 -translate-y-0.5 border-accent'
                : 'border-lavender/75 group-hover:border-accent-secondary',
            ].join(' ')}
          />

          <div
            className={[
              'mb-4 flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-200',
              isDragging
                ? 'scale-105 border-lavender bg-selected text-accent'
                : 'border-border bg-bg/90 text-accent group-hover:-translate-y-0.5 group-hover:border-lavender group-hover:bg-selected/85',
            ].join(' ')}
          >
            <ImageUp
              className="h-5 w-5 stroke-[1.75] transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            />
          </div>

          <p className="font-display text-sm font-semibold tracking-[-0.01em] text-ink">
            {isReading
              ? 'Preparing preview...'
              : isDragging
                ? 'Release to place your photo'
                : 'Drop your photograph here'}
          </p>

          <p className="mt-1.5 text-xs text-muted">
            or{' '}
            <span className="font-medium text-accent underline decoration-lavender underline-offset-4 transition-colors group-hover:decoration-accent">
              browse from device
            </span>
          </p>

          <p
            id="image-upload-hint"
            className="mt-5 rounded-full border border-border/80 bg-bg/70 px-3 py-1 text-[11px] text-muted"
          >
            JPG, JPEG, PNG, WebP · Max 10 MB
          </p>
        </div>
      ) : (
        <div
          key={image.previewUrl}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={[
            'animate-fade-scale flex flex-1 flex-col overflow-hidden rounded-2xl border bg-surface shadow-[0_6px_24px_-6px_rgba(33,24,47,0.07),0_1px_3px_rgba(33,24,47,0.04)] transition-all duration-200',
            isDragging
              ? 'border-accent'
              : showUploadConfirmation
                ? 'border-accent-secondary ring-2 ring-lavender/45'
                : 'border-border-strong/75',
          ].join(' ')}
        >
          <div className="relative flex min-h-[250px] flex-1 items-center justify-center overflow-hidden bg-bg/65 p-3.5 sm:min-h-[310px]">
            <img
              src={image.previewUrl}
              alt={`Uploaded preview: ${image.name}`}
              className="h-auto max-h-[340px] w-auto max-w-full rounded-lg object-contain shadow-[0_2px_10px_rgba(33,24,47,0.06)]"
            />

            {/* Signature Camera-Viewfinder Scanning Overlay during active API request */}
            {isGenerating && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 overflow-hidden bg-accent/[0.04]"
              >
                {/* Animated corner viewfinder brackets */}
                <span className="animate-corner-pulse absolute top-3.5 left-3.5 h-4 w-4 rounded-tl border-t-2 border-l-2 border-accent" />
                <span className="animate-corner-pulse absolute top-3.5 right-3.5 h-4 w-4 rounded-tr border-t-2 border-r-2 border-accent" />
                <span className="animate-corner-pulse absolute bottom-3.5 left-3.5 h-4 w-4 rounded-bl border-b-2 border-l-2 border-accent" />
                <span className="animate-corner-pulse absolute right-3.5 bottom-3.5 h-4 w-4 rounded-br border-r-2 border-b-2 border-accent" />

                {/* Soft lavender horizontal scanning line */}
                <div className="animate-viewfinder-scan absolute inset-x-3 h-[2px]">
                  <div className="h-10 -translate-y-full bg-gradient-to-t from-lavender/35 to-transparent" />
                  <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-accent to-transparent" />
                </div>

                {/* Neutral single-request status indicator */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-lavender/80 bg-surface/95 px-3 py-1 shadow-xs">
                  <span className="text-[11px] font-medium whitespace-nowrap text-accent">
                    Generating captions...
                  </span>
                </div>
              </div>
            )}

            {isDragging && !isGenerating && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-selected/90 text-sm font-medium text-accent">
                Drop to replace photograph
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border bg-surface px-4 py-3">
            <p
              className="min-w-0 flex-1 truncate text-xs font-medium text-ink"
              title={image.name}
            >
              {image.name}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={isReading || isGenerating}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-all duration-150 hover:border-lavender hover:bg-selected/55 hover:text-accent active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  className="h-3.5 w-3.5 text-accent-secondary"
                  aria-hidden="true"
                />
                <span>Replace</span>
              </button>

              <button
                type="button"
                onClick={onImageRemove}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-all duration-150 hover:border-red-200 hover:bg-red-50 hover:text-red-700 active:scale-[0.97] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          id="image-upload-error"
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <p className="mt-2.5 text-[11px] leading-relaxed text-muted">
        Uploaded photos are sent to Google Gemini solely to generate captions and
        are not stored by MyCap. Google&apos;s applicable data policies apply.
      </p>
    </section>
  );
}
