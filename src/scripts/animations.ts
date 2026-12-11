import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const HEX_CHARS = '0123456789ABCDEF';

export function initPortfolioAnimations(): void {
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. Indicador de progreso de lectura en el header (compositor-only scaleX)
    const progressBar = document.querySelector<HTMLElement>('[data-scroll-progress]');
    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.documentElement,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.25,
        },
      });
    }

    // 2. Secuencia orquestada del Hero + animación de escritura en el nombre
    const heroHandle = document.querySelector<HTMLElement>('[data-hero-handle]');
    const typewriterEl = document.querySelector<HTMLElement>('[data-hero-typewriter]');
    const caretEl = document.querySelector<HTMLElement>('[data-hero-caret]');
    const heroStagger = gsap.utils.toArray<HTMLElement>('[data-hero-stagger]');
    const portraitCard = document.querySelector<HTMLElement>('[data-hero-portrait-card]');

    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (heroHandle) {
      heroTl.from(heroHandle, { opacity: 0, y: 10, duration: 0.35 }, 0);
    }

    if (typewriterEl) {
      const fullText = typewriterEl.dataset.heroTypewriter ?? typewriterEl.textContent ?? '';
      const state = { chars: 0 };
      let lastRendered = -1;

      typewriterEl.textContent = '';
      caretEl?.classList.add('typing-caret-active');

      heroTl.to(
        state,
        {
          chars: fullText.length,
          duration: 1.25,
          ease: 'none',
          onUpdate: () => {
            const count = Math.floor(state.chars);
            if (count !== lastRendered) {
              lastRendered = count;
              typewriterEl.textContent = fullText.slice(0, count);
            }
          },
          onComplete: () => {
            typewriterEl.textContent = fullText;
            if (caretEl) {
              gsap.to(caretEl, {
                opacity: 0,
                duration: 0.35,
                delay: 2.2,
                onComplete: () => caretEl.classList.remove('typing-caret-active'),
              });
            }
          },
        },
        0.08
      );
    }

    if (portraitCard) {
      heroTl.from(
        portraitCard,
        {
          opacity: 0,
          y: 22,
          scale: 0.96,
          duration: 0.75,
          clearProps: 'transform',
        },
        0.16
      );
    }

    if (heroStagger.length > 0) {
      heroTl.from(
        heroStagger,
        {
          opacity: 0,
          y: 16,
          duration: 0.55,
          stagger: 0.09,
          clearProps: 'transform',
        },
        0.42
      );
    }

    // 3. Respiración sutil del foco de estudio + profundidad interactiva por planos en el retrato
    const portraitStage = document.querySelector<HTMLElement>('[data-portrait-stage]');
    const portraitGlow = document.querySelector<HTMLElement>('[data-portrait-glow]');
    const portraitRing = document.querySelector<HTMLElement>('[data-portrait-ring]');
    const portraitSubject = document.querySelector<HTMLElement>('[data-portrait-subject]');

    if (portraitGlow) {
      gsap.to(portraitGlow, {
        scale: 1.07,
        opacity: 0.82,
        duration: 4.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }

    let cleanupPointer: (() => void) | undefined;

    if (
      portraitStage &&
      portraitSubject &&
      portraitGlow &&
      portraitRing &&
      window.matchMedia('(pointer: fine)').matches
    ) {
      const subjectX = gsap.quickTo(portraitSubject, 'x', { duration: 0.5, ease: 'power3.out' });
      const subjectY = gsap.quickTo(portraitSubject, 'y', { duration: 0.5, ease: 'power3.out' });
      const glowX = gsap.quickTo(portraitGlow, 'x', { duration: 0.65, ease: 'power3.out' });
      const glowY = gsap.quickTo(portraitGlow, 'y', { duration: 0.65, ease: 'power3.out' });
      const ringX = gsap.quickTo(portraitRing, 'x', { duration: 0.55, ease: 'power3.out' });
      const ringY = gsap.quickTo(portraitRing, 'y', { duration: 0.55, ease: 'power3.out' });

      const onPointerMove = (event: PointerEvent) => {
        const rect = portraitStage.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;

        subjectX(nx * 12);
        subjectY(ny * 8);
        glowX(nx * -28);
        glowY(ny * -20);
        ringX(nx * -16);
        ringY(ny * -12);
      };

      const onPointerLeave = () => {
        subjectX(0);
        subjectY(0);
        glowX(0);
        glowY(0);
        ringX(0);
        ringY(0);
      };

      portraitStage.addEventListener('pointermove', onPointerMove);
      portraitStage.addEventListener('pointerleave', onPointerLeave);

      cleanupPointer = () => {
        portraitStage.removeEventListener('pointermove', onPointerMove);
        portraitStage.removeEventListener('pointerleave', onPointerLeave);
      };
    }

    // 4. Revelado limpio de bloques al hacer scroll (once: true, GPU transform/opacity)
    gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    });

    gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
      const items = group.querySelectorAll<HTMLElement>('[data-reveal-item]');
      if (items.length === 0) return;

      gsap.from(items, {
        opacity: 0,
        y: 24,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          once: true,
        },
      });
    });

    // 5. Parallax sutil en las fotografías de Hobbies (clip dentro de overflow-hidden)
    gsap.utils.toArray<HTMLElement>('[data-parallax-img]').forEach((layer) => {
      gsap.fromTo(
        layer,
        { scale: 1.09, yPercent: -4 },
        {
          scale: 1.09,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: layer.parentElement ?? layer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });

    // 6. Decodificación criptográfica progresiva de la huella SHA-256 al entrar en vista
    const fingerprintEl = document.querySelector<HTMLElement>('[data-crypto-fingerprint]');
    if (fingerprintEl) {
      const target = fingerprintEl.dataset.cryptoFingerprint ?? fingerprintEl.textContent?.trim() ?? '';
      const decodeState = { progress: 0 };
      let lastTick = 0;

      gsap.to(decodeState, {
        progress: 1,
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: fingerprintEl,
          start: 'top 88%',
          once: true,
        },
        onUpdate: () => {
          const now = performance.now();
          if (now - lastTick < 32 && decodeState.progress < 1) return;
          lastTick = now;

          const resolvedCount = Math.floor(decodeState.progress * target.length);
          let output = '';
          for (let i = 0; i < target.length; i++) {
            const ch = target[i];
            if (ch === ' ' || i < resolvedCount) {
              output += ch;
            } else {
              output += HEX_CHARS[(i * 7 + Math.floor(now / 35)) % HEX_CHARS.length];
            }
          }
          fingerprintEl.textContent = output;
        },
        onComplete: () => {
          fingerprintEl.textContent = target;
        },
      });
    }

    return () => {
      cleanupPointer?.();
    };
  });
}
