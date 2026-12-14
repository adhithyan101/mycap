import { useEffect, useRef, useState } from 'react';
import { CaptionPreferences } from './components/CaptionPreferences';
import { CaptionResults } from './components/CaptionResults';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { DEFAULT_PREFERENCES } from './constants/captionOptions';
import { generateCaptions } from './services/captionService';
import type {
  CaptionPreferencesState,
  GeneratedCaption,
  UploadedImage,
  ValidationErrors,
} from './types/caption';
import {
  hasValidationErrors,
  validateCaptionRequest,
} from './utils/formValidation';

export function App() {
  const [image, setImage] = useState<UploadedImage | null>(null);
  const [preferences, setPreferences] =
    useState<CaptionPreferencesState>(DEFAULT_PREFERENCES);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>(
    {},
  );

  const [captions, setCaptions] = useState<GeneratedCaption[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const resultsSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const previousUrl = previewUrlRef.current;
    previewUrlRef.current = image?.previewUrl ?? null;
    if (previousUrl && previousUrl !== previewUrlRef.current) {
      URL.revokeObjectURL(previousUrl);
    }
  }, [image]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const canGenerate = !hasValidationErrors(
    validateCaptionRequest(image, preferences),
  );

  const handleImageSelect = (nextImage: UploadedImage) => {
    setImage(nextImage);
    setValidationErrors((prev) => ({ ...prev, image: undefined }));
    setGenerationError(null);
  };

  const handleImageRemove = () => {
    abortControllerRef.current?.abort();
    setIsGenerating(false);
    setImage(null);
    setCaptions([]);
    setGenerationError(null);
    setValidationErrors((prev) => ({ ...prev, image: undefined }));
  };

  const handleImageValidationError = (message: string) => {
    setValidationErrors((prev) => ({ ...prev, image: message }));
  };

  const handlePreferencesChange = (next: CaptionPreferencesState) => {
    setPreferences(next);
    setValidationErrors((prev) => ({
      ...prev,
      styles:
        next.mode === 'auto' || next.styles.length > 0
          ? undefined
          : prev.styles,
      customInstructions: undefined,
    }));
  };

  const runGeneration = async () => {
    if (isGenerating) {
      return;
    }

    const errors = validateCaptionRequest(image, preferences);
    setValidationErrors(errors);

    if (hasValidationErrors(errors) || !image) {
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsGenerating(true);
    setGenerationError(null);

    try {
      const response = await generateCaptions(
        {
          image: image.file,
          preferences,
        },
        {
          signal: controller.signal,
        },
      );

      if (!controller.signal.aborted) {
        setCaptions(response.captions);

        window.requestAnimationFrame(() => {
          resultsSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while generating captions.';
      setGenerationError(message);
    } finally {
      if (abortControllerRef.current === controller) {
        setIsGenerating(false);
      }
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <Header />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {/* Hero Heading */}
        <section className="mb-5 max-w-2xl sm:mb-6">
          <h1 className="font-display text-2xl font-bold tracking-[-0.025em] text-accent sm:text-[32px] sm:leading-[1.15]">
            Great pictures. Better captions.
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted sm:text-[15px]">
            Upload a photo, choose your vibe, and find the words that fit.
          </p>
        </section>

        {/* Two-Column Workspace */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="lg:col-span-5">
            <ImageUploader
              image={image}
              error={validationErrors.image}
              onImageSelect={handleImageSelect}
              onImageRemove={handleImageRemove}
              onValidationError={handleImageValidationError}
            />
          </div>

          <div className="lg:col-span-7">
            <CaptionPreferences
              preferences={preferences}
              errors={validationErrors}
              canGenerate={canGenerate}
              isGenerating={isGenerating}
              onChange={handlePreferencesChange}
              onSubmit={() => void runGeneration()}
            />
          </div>
        </div>

        {/* Results Section */}
        <CaptionResults
          sectionRef={resultsSectionRef}
          captions={captions}
          isLoading={isGenerating}
          error={generationError}
          canRegenerate={Boolean(image) && canGenerate}
          onRegenerate={() => void runGeneration()}
        />
      </main>

      <Footer />
    </div>
  );
}

export default App;
