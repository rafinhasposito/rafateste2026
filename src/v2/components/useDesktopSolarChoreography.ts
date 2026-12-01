import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Orquestração Desktop Web (>= 1024px) inspirada em Apple Scrollytelling + Layoza + GSAP ScrollTrigger.
 * - Mobile (< 1024px) e prefers-reduced-motion: reduce permanecem 100% intocados (no-op limpo).
 * - Cleanup garantido via gsap.matchMedia().revert() + remoção de todos os listeners pointermove.
 */
export function useDesktopSolarChoreography(
  rootRef: RefObject<HTMLElement | null>,
  depsKey: string
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    const cleanups: Array<() => void> = [];
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      // 1. Barra de progresso solar de 2px no topo do viewport vinculada 1:1 ao scroll
      const progressBar = root.querySelector<HTMLElement>("[data-desk-scroll-progress]");
      if (progressBar) {
        gsap.fromTo(
          progressBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.25
            }
          }
        );
      }

      // 2. Expansão cinematográfica scrubbed do Vídeo 2 (Ato 2 — assinatura Apple product reveal)
      const cinemaStage = root.querySelector<HTMLElement>("[data-desk-cinema]");
      if (cinemaStage) {
        gsap.fromTo(
          cinemaStage,
          { scale: 0.91, borderRadius: 42 },
          {
            scale: 1,
            borderRadius: 28,
            ease: "none",
            scrollTrigger: {
              trigger: cinemaStage,
              start: "top 92%",
              end: "center 52%",
              scrub: 0.65
            }
          }
        );
      }

      // 3. Parallax scrubbed nas imagens panorâmicas de cidade dentro do Dossiê
      const parallaxImgs = Array.from(root.querySelectorAll<HTMLElement>("[data-desk-parallax-img]"));
      parallaxImgs.forEach((img) => {
        const frame = img.parentElement || img;
        gsap.fromTo(
          img,
          { yPercent: -7, scale: 1.14 },
          {
            yPercent: 7,
            scale: 1.14,
            ease: "none",
            scrollTrigger: {
              trigger: frame,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      });

      // 4. Entrada cinematográfica scrubbed em cards heroicos escuros (O Ponto Cego / O Mantra)
      const spotlightCards = Array.from(root.querySelectorAll<HTMLElement>("[data-desk-spotlight-reveal]"));
      spotlightCards.forEach((card) => {
        gsap.fromTo(
          card,
          { scale: 0.95, y: 26 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: "top 92%",
              end: "top 42%",
              scrub: 0.6
            }
          }
        );
      });

      // 5. Entrada 3D em onda (GSAP stagger) dirigida por IntersectionObserver —
      // imune a mudanças dinâmicas de altura (abas/imagens) e saltos rápidos de scroll.
      const staggerCards = Array.from(root.querySelectorAll<HTMLElement>("[data-desk-stagger]"));
      if (staggerCards.length > 0) {
        const revealed = new WeakSet<HTMLElement>();
        const pendingBatch: HTMLElement[] = [];
        let batchTimer = 0;

        const flushBatch = () => {
          batchTimer = 0;
          if (pendingBatch.length === 0) return;
          const items = pendingBatch.splice(0, pendingBatch.length);
          const vhNow = window.innerHeight;
          const aboveViewport: HTMLElement[] = [];
          const inViewport: HTMLElement[] = [];
          items.forEach((el) => {
            if (el.getBoundingClientRect().bottom < 0) {
              aboveViewport.push(el);
            } else {
              inViewport.push(el);
            }
          });
          if (aboveViewport.length > 0) {
            gsap.set(aboveViewport, { opacity: 1, y: 0, rotateX: 0, clearProps: "transform" });
          }
          if (inViewport.length > 0) {
            const perItemStagger = Math.min(0.045, 0.22 / Math.max(1, inViewport.length));
            gsap.to(inViewport, {
              opacity: 1,
              y: 0,
              rotateX: 0,
              duration: 0.45,
              stagger: perItemStagger,
              ease: "power3.out",
              overwrite: "auto",
              clearProps: "transform"
            });
          }
        };

        const enqueueReveal = (el: HTMLElement) => {
          if (revealed.has(el)) return;
          revealed.add(el);
          pendingBatch.push(el);
          if (!batchTimer) {
            batchTimer = window.setTimeout(flushBatch, 32);
          }
        };

        // Prepara apenas elementos ainda abaixo do viewport atual
        const vh = window.innerHeight;
        staggerCards.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top > vh + 40) {
            gsap.set(el, { opacity: 0, y: 24, rotateX: 5, transformPerspective: 1000 });
          } else {
            revealed.add(el);
          }
        });

        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const target = entry.target as HTMLElement;
              if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight + 60) {
                enqueueReveal(target);
                io.unobserve(target);
              }
            });
          },
          { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
        );

        staggerCards.forEach((el) => {
          if (!revealed.has(el)) io.observe(el);
        });

        let scrollRaf = 0;
        const sweepVisible = () => {
          scrollRaf = 0;
          const limitY = window.innerHeight + 160;
          staggerCards.forEach((el) => {
            if (revealed.has(el)) return;
            const rect = el.getBoundingClientRect();
            if (rect.top <= limitY) {
              enqueueReveal(el);
              io.unobserve(el);
            }
          });
        };
        const onScrollSweep = () => {
          if (!scrollRaf) scrollRaf = window.requestAnimationFrame(sweepVisible);
        };
        window.addEventListener("scroll", onScrollSweep, { passive: true });
        sweepVisible();

        cleanups.push(() => {
          if (batchTimer) window.clearTimeout(batchTimer);
          if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
          window.removeEventListener("scroll", onScrollSweep);
          io.disconnect();
          staggerCards.forEach((el) => {
            gsap.set(el, { clearProps: "opacity,transform" });
          });
        });
      }

      // 6. Micro-interação física 3D Tilt via GSAP quickTo (60fps, sem colidir com hover CSS)
      const canFinePointer = window.matchMedia("(pointer: fine)").matches;
      if (canFinePointer) {
        const tiltEls = Array.from(root.querySelectorAll<HTMLElement>("[data-desk-tilt]"));
        tiltEls.forEach((el) => {
          const strength = Number(el.getAttribute("data-desk-tilt")) || 4.0;
          gsap.set(el, { transformPerspective: 1000 });
          const rotXTo = gsap.quickTo(el, "rotationX", { duration: 0.3, ease: "power2.out" });
          const rotYTo = gsap.quickTo(el, "rotationY", { duration: 0.3, ease: "power2.out" });
          const onMove = (ev: PointerEvent) => {
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const px = (ev.clientX - rect.left) / rect.width;
            const py = (ev.clientY - rect.top) / rect.height;
            el.style.setProperty("--desk-mx", `${(px * 100).toFixed(1)}%`);
            el.style.setProperty("--desk-my", `${(py * 100).toFixed(1)}%`);
            rotXTo((0.5 - py) * strength * 2);
            rotYTo((px - 0.5) * strength * 2);
          };
          const onLeave = () => {
            rotXTo(0);
            rotYTo(0);
          };
          el.addEventListener("pointermove", onMove, { passive: true });
          el.addEventListener("pointerleave", onLeave, { passive: true });
          cleanups.push(() => {
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
            gsap.set(el, { clearProps: "transform" });
          });
        });

        // 7. Botões Magnéticos via GSAP quickTo (receita Layoza interactive-magnetic-control)
        const magEls = Array.from(root.querySelectorAll<HTMLElement>("[data-desk-magnetic]"));
        magEls.forEach((btn) => {
          const strength = 0.16;
          const xTo = gsap.quickTo(btn, "x", { duration: 0.32, ease: "power3.out" });
          const yTo = gsap.quickTo(btn, "y", { duration: 0.32, ease: "power3.out" });
          const onMove = (ev: PointerEvent) => {
            const rect = btn.getBoundingClientRect();
            const dx = Math.max(-10, Math.min(10, (ev.clientX - (rect.left + rect.width / 2)) * strength));
            const dy = Math.max(-7, Math.min(7, (ev.clientY - (rect.top + rect.height / 2)) * strength));
            xTo(dx);
            yTo(dy);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };
          btn.addEventListener("pointermove", onMove, { passive: true });
          btn.addEventListener("pointerleave", onLeave, { passive: true });
          cleanups.push(() => {
            btn.removeEventListener("pointermove", onMove);
            btn.removeEventListener("pointerleave", onLeave);
            gsap.set(btn, { clearProps: "x,y" });
          });
        });
      }

      // Garante recálculo exato quando imagens carregarem ou abas mudarem a altura do dossiê
      let resizeTimer = 0;
      const scheduleRefresh = () => {
        if (resizeTimer) window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
      };
      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 320);
      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(scheduleRefresh);
        ro.observe(root);
      }
      cleanups.push(() => {
        window.clearTimeout(refreshTimer);
        if (resizeTimer) window.clearTimeout(resizeTimer);
        ro?.disconnect();
      });
    });

    return () => {
      cleanups.forEach((fn) => fn());
      mm.revert();
    };
  }, [rootRef, depsKey]);
}
