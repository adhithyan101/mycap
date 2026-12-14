import { useEffect, useRef } from 'react';

/**
 * Full-viewport ambient lavender aurora, outer-edge topographic contour lines,
 * and subtle film-grain texture with lightweight desktop-only pointer parallax.
 */
export function StudioBackground() {
  const auroraLayerRef = useRef<HTMLDivElement>(null);
  const contourLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const hasFinePointer = window.matchMedia(
      '(hover: hover) and (pointer: fine)',
    ).matches;

    if (prefersReducedMotion || !hasFinePointer) {
      return;
    }

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;

    const applyTransform = () => {
      rafId = 0;
      if (auroraLayerRef.current) {
        auroraLayerRef.current.style.transform = `translate3d(${(targetX * 14).toFixed(2)}px, ${(targetY * 10).toFixed(2)}px, 0)`;
      }
      if (contourLayerRef.current) {
        contourLayerRef.current.style.transform = `translate3d(${(targetX * -8).toFixed(2)}px, ${(targetY * -6).toFixed(2)}px, 0)`;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      const width = window.innerWidth || 1;
      const height = window.innerHeight || 1;
      targetX = (event.clientX / width - 0.5) * 2;
      targetY = (event.clientY / height - 0.5) * 2;

      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F6F2FA] select-none"
    >
      {/* Animated Lavender Aurora Colour Fields */}
      <div
        ref={auroraLayerRef}
        className="absolute -inset-12 transition-transform duration-500 ease-out"
      >
        {/* Top-left soft lavender & muted purple wash */}
        <div
          className="aurora-field-one absolute -top-24 -left-24 h-[460px] w-[540px] rounded-full blur-[80px] md:h-[580px] md:w-[700px] md:blur-[110px]"
          style={{
            background:
              'radial-gradient(circle at 40% 40%, rgba(179, 157, 219, 0.44) 0%, rgba(125, 91, 166, 0.22) 45%, rgba(231, 224, 243, 0.14) 72%, rgba(246, 242, 250, 0) 100%)',
          }}
        />

        {/* Upper-right deep & muted purple organic field */}
        <div
          className="aurora-field-two absolute -top-16 right-[-8%] h-[440px] w-[480px] rounded-full blur-[85px] md:h-[560px] md:w-[660px] md:blur-[115px]"
          style={{
            background:
              'radial-gradient(circle at 60% 35%, rgba(125, 91, 166, 0.26) 0%, rgba(75, 46, 131, 0.13) 42%, rgba(179, 157, 219, 0.22) 68%, rgba(246, 242, 250, 0) 100%)',
          }}
        />

        {/* Lower-center/left warm soft lavender swell */}
        <div
          className="aurora-field-three absolute bottom-[-14%] left-[12%] h-[420px] w-[560px] rounded-full blur-[90px] md:h-[540px] md:w-[760px] md:blur-[120px]"
          style={{
            background:
              'radial-gradient(circle at 50% 55%, rgba(231, 224, 243, 0.9) 0%, rgba(179, 157, 219, 0.34) 44%, rgba(75, 46, 131, 0.09) 70%, rgba(246, 242, 250, 0) 100%)',
          }}
        />

        {/* Subtle bottom-right lavender mist (desktop) */}
        <div
          className="aurora-field-one absolute right-[4%] bottom-[-10%] hidden h-[420px] w-[480px] rounded-full blur-[110px] md:block"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(179, 157, 219, 0.28) 0%, rgba(125, 91, 166, 0.12) 55%, rgba(246, 242, 250, 0) 100%)',
          }}
        />
      </div>

      {/* Decorative Topographic Contour Curves in outer desktop margins */}
      <div
        ref={contourLayerRef}
        className="absolute inset-0 hidden transition-transform duration-700 ease-out xl:block"
      >
        {/* Left margin flowing curves */}
        <svg
          className="contour-left absolute top-[8%] -left-8 h-[680px] w-[280px] opacity-65"
          viewBox="0 0 280 680"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M-20 40 C 85 95, 135 205, 65 320 C 0 425, 130 535, 35 660"
            stroke="#7D5BA6"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <path
            d="M-30 90 C 60 140, 105 240, 42 340 C -15 435, 95 545, 12 670"
            stroke="#B39DDB"
            strokeOpacity="0.34"
            strokeWidth="0.9"
          />
          <path
            d="M-15 150 C 50 195, 78 275, 22 365 C -25 445, 62 555, -5 665"
            stroke="#4B2E83"
            strokeOpacity="0.14"
            strokeWidth="0.85"
          />
          <path
            d="M15 10 C 125 75, 175 190, 95 315 C 25 425, 165 520, 75 650"
            stroke="#B39DDB"
            strokeOpacity="0.22"
            strokeWidth="0.8"
          />
        </svg>

        {/* Right margin flowing curves */}
        <svg
          className="contour-right absolute top-[12%] -right-8 h-[680px] w-[280px] opacity-65"
          viewBox="0 0 280 680"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M300 35 C 195 105, 145 215, 215 335 C 275 440, 150 545, 245 665"
            stroke="#7D5BA6"
            strokeOpacity="0.22"
            strokeWidth="1"
          />
          <path
            d="M310 88 C 220 150, 175 245, 238 355 C 292 450, 185 555, 268 675"
            stroke="#B39DDB"
            strokeOpacity="0.34"
            strokeWidth="0.9"
          />
          <path
            d="M295 145 C 230 205, 202 280, 258 375 C 305 455, 218 560, 285 670"
            stroke="#4B2E83"
            strokeOpacity="0.14"
            strokeWidth="0.85"
          />
          <path
            d="M265 15 C 160 85, 110 200, 185 325 C 250 435, 120 530, 205 655"
            stroke="#B39DDB"
            strokeOpacity="0.22"
            strokeWidth="0.8"
          />
        </svg>
      </div>

      {/* Subtle tactile film-grain layer */}
      <div className="studio-grain absolute inset-0" />
    </div>
  );
}
