import { AlertCircle, ImageUp, RefreshCw, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import type { UploadedImage } from '../types/caption';
import {
  ACCEPTED_IMAGE_INPUT,
  formatFileSize,
  loadValidatedImage,
} from '../utils/imageValidation';

interface ImageUploaderProps {
  image: UploadedImage | null;
  error?: string;
  onImageSelect: (image: UploadedImage) => void;
  onImageRemove: () => void;
  onValidationError: (message: string) => void;
}

export function ImageUploader({
  image,
  error,
  onImageSelect,
  onImageRemove,
  onValidationError,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const processFile = async (file: File | undefined) => {
    if (!file) return;

    setIsReading(true);
    try {
      const validated = await loadValidatedImage(file);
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
    setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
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

      <div className="mb-2 flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-wider text-muted uppercase">
          Photo
        </span>
        {image && (
          <span className="text-[11px] tabular-nums text-muted">
            {image.width && image.height
              ? `${image.width} × ${image.height} · `
              : ''}
            {formatFileSize(image.sizeBytes)}
          </span>
        )}
      </div>

      {!image ? (
        <div
          role="button"
          tabIndex={0}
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
            'group flex min-h-[260px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed bg-surface px-6 py-8 text-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg sm:min-h-[320px]',
            isDragging
              ? 'border-accent bg-selected/50'
              : error
                ? 'border-red-400 hover:border-red-500'
                : 'border-lavender hover:border-accent-secondary hover:bg-selected/20',
          ].join(' ')}
        >
          <div
            className={[
              'mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-150',
              isDragging
                ? 'scale-105 border-lavender bg-selected text-accent'
                : 'border-border bg-bg text-accent group-hover:border-lavender group-hover:bg-selected/80',
            ].join(' ')}
          >
            <ImageUp className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
          </div>

          <p className="text-sm font-medium text-ink">
            {isReading
              ? 'Loading preview...'
              : isDragging
                ? 'Drop photo to upload'
                : 'Drop your photo here'}
          </p>

          <p className="mt-1 text-xs text-muted">
            or{' '}
            <span className="font-medium text-accent underline decoration-lavender underline-offset-4 transition-colors group-hover:decoration-accent">
              browse files
            </span>
          </p>

          <p
            id="image-upload-hint"
            className="mt-4 text-[11px] tracking-wide text-muted/85"
          >
            JPG, JPEG, PNG, WebP · Max 10 MB
          </p>
        </div>
      ) : (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={[
            'flex flex-1 flex-col overflow-hidden rounded-xl border bg-surface transition-colors duration-150',
            isDragging ? 'border-accent' : 'border-border',
          ].join(' ')}
        >
          <div className="relative flex min-h-[240px] flex-1 items-center justify-center bg-bg/65 p-3 sm:min-h-[300px]">
            <img
              src={image.previewUrl}
              alt={`Uploaded preview: ${image.name}`}
              className="h-auto max-h-[340px] w-auto max-w-full rounded-lg object-contain"
            />

            {isDragging && (
              <div className="absolute inset-0 flex items-center justify-center bg-selected/85 text-sm font-medium text-accent">
                Drop to replace photo
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border px-3.5 py-2.5">
            <p
              className="min-w-0 flex-1 truncate text-xs font-medium text-ink"
              title={image.name}
            >
              {image.name}
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={isReading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-border-strong hover:bg-selected/50 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
          className="mt-2.5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50/75 px-3 py-2 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        Uploaded photos are sent to Google Gemini solely to generate captions and
        are not stored by MyCap. Google&apos;s applicable data policies apply.
      </p>
    </section>
  );
}
