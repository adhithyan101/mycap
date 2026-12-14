import { useEffect, useRef, useState } from 'react';
import { CaptionPreferences } from './components/CaptionPreferences';
import { CaptionResults } from './components/CaptionResults';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroShowcase } from './components/HeroShowcase';
import { ImageUploader } from './components/ImageUploader';
import { StudioBackground } from './components/StudioBackground';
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

const HEADLINE_PHRASES = [
  'Better captions.',
  'More personality.',
  'Words that fit.',
] as const;

const HEADLINE_INTERVAL_MS = 4200;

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
  const [headlineIndex, setHeadlineIndex] = useState(0);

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

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % HEADLINE_PHRASES.length);
    }, HEADLINE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  const canGenerate = !hasValidationErrors(
    validateCaptionRequest(image, preferences),
  );

  const loadingMessage = 'Generating captions...';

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
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-bg text-ink">
      <StudioBackground />

      <Header />

      <main className="animate-page-enter relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 pt-5 pb-10 sm:px-6 sm:pt-6 sm:pb-12">
        {/* Compact Editorial Hero with Photo-to-Caption Showcase */}
        <section className="mb-5 grid grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-6 lg:mb-6">
          <div className="md:col-span-6 lg:col-span-7">
            <h1 className="text-ink">
              <span className="font-display block text-[28px] leading-[1.08] font-extrabold tracking-[-0.035em] sm:text-[38px]">
                Great pictures.
              </span>
              <span className="relative block h-[44px] overflow-hidden sm:h-[56px]">
                <span
                  key={HEADLINE_PHRASES[headlineIndex]}
                  className="font-editorial animate-headline-in block text-[36px] leading-[1.15] font-normal tracking-[-0.01em] italic text-accent sm:text-[48px]"
                >
                  {HEADLINE_PHRASES[headlineIndex]}
                </span>
              </span>
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
              Every picture has a story. Find the words that fit.
            </p>
          </div>

          <div className="md:col-span-6 lg:col-span-5">
            <HeroShowcase />
          </div>
        </section>

        {/* Two-Column Studio Workspace */}
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-7">
          <div className="lg:col-span-5">
            <ImageUploader
              image={image}
              isGenerating={isGenerating}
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
              loadingMessage={loadingMessage}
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
          loadingMessage={loadingMessage}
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
