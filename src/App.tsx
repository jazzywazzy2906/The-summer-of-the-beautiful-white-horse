import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { ChapterScrubber } from './components/ChapterScrubber';
import { DustCanvas } from './components/DustCanvas';
import {
  BarnRaftersSVG,
  DawnBarnDoorSVG,
  JohnByroSVG,
  MistVeilsSVG,
  ValleyHillsSVG,
  VineyardTrailSVG,
  WhiteHorseSVG,
  WindowFrameSVG,
} from './components/SceneArtwork';
import {
  GAROGHLANIAN_PILLARS,
  HORSE_SYMBOL_NODES,
  MAX_CAMERA_Z,
  STATIONS,
  STATION_STEP,
  TOTAL_STATIONS,
} from './data/stations';

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function computeAtmosphere(camZ: number) {
  // Smooth twilight shift centered around Station 6 (Fetvajian's Barn, Z = 6000)
  const enterTwilight = smoothstep(4950, 5850, camZ);
  const exitTwilight = 1 - smoothstep(6220, 7080, camZ);
  const twilight = clamp(enterTwilight * exitTwilight, 0, 1);

  // Subtle crisp pre-dawn coolness near the 4:00 AM window (Z = 3000)
  const preDawn =
    smoothstep(2250, 2950, camZ) * (1 - smoothstep(3250, 3950, camZ));

  // Warm Parchment Cream #F5EFE6 -> Pre-dawn Blue-Cream #E6E3DD -> Twilight Slate #181A1F
  const dayR = lerp(245, 230, preDawn);
  const dayG = lerp(239, 227, preDawn);
  const dayB = lerp(230, 224, preDawn);

  const r = Math.round(lerp(dayR, 24, twilight));
  const g = Math.round(lerp(dayG, 26, twilight));
  const b = Math.round(lerp(dayB, 31, twilight));

  // Radial atmospheric sun/moon glow
  const glowR = Math.round(lerp(200, 78, twilight));
  const glowG = Math.round(lerp(138, 92, twilight));
  const glowB = Math.round(lerp(54, 122, twilight));

  return {
    bg: `rgb(${r}, ${g}, ${b})`,
    glow: `rgba(${glowR}, ${glowG}, ${glowB}, ${lerp(0.21, 0.17, twilight)})`,
    twilight,
    hudText: twilight > 0.48 ? '#F5EFE6' : '#1E1B18',
  };
}

export default function App() {
  const [activeStation, setActiveStation] = useState<number>(0);
  const [selectedSymbol, setSelectedSymbol] = useState<'aram' | 'mourad' | 'byro'>('aram');
  const [hasScrolled, setHasScrolled] = useState<boolean>(false);
  const [depthReadout, setDepthReadout] = useState<number>(0);
  const [progressRatio, setProgressRatio] = useState<number>(0);
  const [isRewinding, setIsRewinding] = useState<boolean>(false);

  // Direct DOM refs for 60fps compositor-only 3D camera transforms
  const bgLayerRef = useRef<HTMLDivElement | null>(null);
  const glowLayerRef = useRef<HTMLDivElement | null>(null);
  const hudRef = useRef<HTMLDivElement | null>(null);
  const stationRefs = useRef<(HTMLElement | null)[]>([]);
  const layerBgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layerMidRefs = useRef<(HTMLDivElement | null)[]>([]);
  const layerFgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const partingCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mistLeftRef = useRef<HTMLDivElement | null>(null);
  const mistRightRef = useRef<HTMLDivElement | null>(null);

  // Camera & parallax physics refs
  const targetZRef = useRef<number>(0);
  const currentZRef = useRef<number>(0);
  const velocityZRef = useRef<number>(0);
  const mouseTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const mouseSmoothRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const twilightRef = useRef<number>(0);
  const activeStationRef = useRef<number>(0);
  const rewindFrameRef = useRef<number | null>(null);

  // Map vertical scroll progress to Z-depth (0 -> 9000px)
  useEffect(() => {
    const syncScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = clamp(window.scrollY / maxScroll, 0, 1);
      targetZRef.current = ratio * MAX_CAMERA_Z;
      if (window.scrollY > 36) {
        setHasScrolled(true);
      }
    };

    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
    return () => window.removeEventListener('scroll', syncScroll);
  }, []);

  // Subtle pointer parallax for tangible diorama depth
  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mouseTargetRef.current = { x: clamp(nx, -1, 1), y: clamp(ny, -1, 1) };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Jump cleanly to any depth station (let our rAF damper handle the smooth glide)
  const scrollToStation = useCallback((index: number) => {
    if (rewindFrameRef.current) {
      cancelAnimationFrame(rewindFrameRef.current);
      rewindFrameRef.current = null;
      setIsRewinding(false);
    }
    const clampedIndex = clamp(index, 0, TOTAL_STATIONS - 1);
    const maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetY = (clampedIndex / (TOTAL_STATIONS - 1)) * maxScroll;
    window.scrollTo({ top: targetY, behavior: 'auto' });
  }, []);

  // Smooth cinematic rewind back through all 10 stations to Depth 0
  const handleRestartWalkthrough = useCallback(() => {
    if (rewindFrameRef.current) cancelAnimationFrame(rewindFrameRef.current);
    setIsRewinding(true);

    const startY = window.scrollY;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || startY <= 1) {
      window.scrollTo(0, 0);
      setIsRewinding(false);
      return;
    }

    const duration = 1800;
    const startTime = performance.now();

    const step = (now: number) => {
      const t = clamp((now - startTime) / duration, 0, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, startY * (1 - eased));
      if (t < 1) {
        rewindFrameRef.current = requestAnimationFrame(step);
      } else {
        rewindFrameRef.current = null;
        setIsRewinding(false);
      }
    };

    rewindFrameRef.current = requestAnimationFrame(step);
  }, []);

  // Keyboard navigation (Up / Down / Left / Right / PageUp / PageDown / Home / End)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) {
        e.preventDefault();
        scrollToStation(activeStationRef.current + 1);
      } else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        scrollToStation(activeStationRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        scrollToStation(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        scrollToStation(TOTAL_STATIONS - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [scrollToStation]);

  // Core 60fps requestAnimationFrame Spatial Camera & Differential Layer Engine
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animId = 0;
    let lastHudUpdate = 0;

    const tick = (now: number) => {
      const prevZ = currentZRef.current;
      const damping = reducedMotion ? 0.35 : 0.082;
      currentZRef.current = prevZ + (targetZRef.current - prevZ) * damping;
      velocityZRef.current = currentZRef.current - prevZ;

      const mouseEase = reducedMotion ? 0 : 0.065;
      mouseSmoothRef.current.x +=
        (mouseTargetRef.current.x - mouseSmoothRef.current.x) * mouseEase;
      mouseSmoothRef.current.y +=
        (mouseTargetRef.current.y - mouseSmoothRef.current.y) * mouseEase;

      const camZ = currentZRef.current;
      const mx = mouseSmoothRef.current.x;
      const my = mouseSmoothRef.current.y;

      // 1. Interpolate daylight -> pre-dawn -> twilight slate -> morning amber
      const atmo = computeAtmosphere(camZ);
      twilightRef.current = atmo.twilight;

      if (bgLayerRef.current) {
        bgLayerRef.current.style.backgroundColor = atmo.bg;
      }
      if (glowLayerRef.current) {
        glowLayerRef.current.style.background = `radial-gradient(circle at ${
          50 + mx * 6
        }% ${45 + my * 5}%, ${atmo.glow} 0%, transparent 66%)`;
      }
      if (hudRef.current) {
        hudRef.current.style.color = atmo.hudText;
      }

      // 2. Sync active station index & depth readout
      const nearest = clamp(Math.round(camZ / STATION_STEP), 0, TOTAL_STATIONS - 1);
      if (nearest !== activeStationRef.current) {
        activeStationRef.current = nearest;
        setActiveStation(nearest);
      }
      if (now - lastHudUpdate > 60) {
        lastHudUpdate = now;
        setDepthReadout(Math.round(-camZ));
        setProgressRatio(clamp(camZ / MAX_CAMERA_Z, 0, 1));
      }

      // 3. Transform all 10 spatial stations and their 3 parallax layers
      for (let i = 0; i < TOTAL_STATIONS; i++) {
        const el = stationRefs.current[i];
        if (!el) continue;

        const stationZ = -i * STATION_STEP;
        const relZ = camZ + stationZ;

        // Cull stations beyond horizon or right past the camera lens
        if (relZ < -2650 || relZ > 920) {
          el.style.visibility = 'hidden';
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        el.style.visibility = 'visible';

        // Focal visibility envelope: emerges smoothly from horizon, sharp at 0, dissolves past lens
        const fadeIn = smoothstep(-2500, -320, relZ);
        const fadeOut = 1 - smoothstep(175, 860, relZ);
        const opacity = clamp(fadeIn * fadeOut, 0, 1);

        // Optical depth-of-field blur
        const farBlur = (1 - smoothstep(-1600, -180, relZ)) * 5.2;
        const nearBlur = smoothstep(225, 820, relZ) * 9.5;
        const blurPx = reducedMotion ? 0 : farBlur + nearBlur;

        // Gentle orbital inspection around Station 5 (White Horse Symbolism)
        const orbitProximity = i === 5 ? 1 - smoothstep(0, 620, Math.abs(relZ)) : 0;
        const orbitY = reducedMotion
          ? 0
          : orbitProximity * (Math.sin(camZ * 0.0024) * 4.2 - mx * 5.2);

        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurPx > 0.25 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
        el.style.pointerEvents = Math.abs(relZ) < 420 ? 'auto' : 'none';
        el.style.transform = `translate3d(0px, 0px, ${relZ.toFixed(1)}px) rotateY(${orbitY.toFixed(
          2
        )}deg)`;

        // Differential 3-layer Z parallax inside each station
        const bgLayer = layerBgRefs.current[i];
        const midLayer = layerMidRefs.current[i];
        const fgLayer = layerFgRefs.current[i];

        if (bgLayer) {
          bgLayer.style.transform = `translate3d(${(-mx * 16).toFixed(1)}px, ${(-my * 12).toFixed(
            1
          )}px, -220px)`;
        }
        if (midLayer) {
          // Fly-through portal elevation for Window (3), Barn Rafters (6), Giant Quote (8)
          const midZ = i === 3 || i === 6 || i === 8 ? 42 : -55;
          midLayer.style.transform = `translate3d(${(-mx * 30).toFixed(1)}px, ${(-my * 22).toFixed(
            1
          )}px, ${midZ}px)`;
        }
        if (fgLayer) {
          fgLayer.style.transform = `translate3d(${(-mx * 44).toFixed(1)}px, ${(-my * 28).toFixed(
            1
          )}px, 65px)`;
        }

        // Station 1 choreography: Mist ribbons part outward as you step deeper into the valley
        if (i === 1) {
          const mistPart = smoothstep(-320, 560, relZ);
          if (mistLeftRef.current) {
            mistLeftRef.current.style.transform = `translate3d(${(-mistPart * 220).toFixed(
              1
            )}px, 0px, 0px)`;
          }
          if (mistRightRef.current) {
            mistRightRef.current.style.transform = `translate3d(${(mistPart * 220).toFixed(
              1
            )}px, 0px, 0px)`;
          }
        }

        // Station 2 choreography: Three Garoghlanian pillars physically part as camera flies through center gap
        if (i === 2) {
          const split = smoothstep(-90, 620, relZ);
          const leftCard = partingCardRefs.current[0];
          const topCard = partingCardRefs.current[1];
          const rightCard = partingCardRefs.current[2];

          if (leftCard) {
            leftCard.style.transform = `translate3d(${(-split * 275).toFixed(1)}px, ${(
              split * 24
            ).toFixed(1)}px, ${(split * 130).toFixed(1)}px) rotateY(${(split * 24).toFixed(1)}deg)`;
          }
          if (topCard) {
            topCard.style.transform = `translate3d(0px, ${(-split * 235).toFixed(1)}px, ${(
              split * 95
            ).toFixed(1)}px) rotateX(${(-split * 18).toFixed(1)}deg)`;
          }
          if (rightCard) {
            rightCard.style.transform = `translate3d(${(split * 275).toFixed(1)}px, ${(
              split * 24
            ).toFixed(1)}px, ${(split * 130).toFixed(1)}px) rotateY(${(-split * 24).toFixed(
              1
            )}deg)`;
          }
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  const activeSymbolNode = useMemo(
    () => HORSE_SYMBOL_NODES.find((node) => node.id === selectedSymbol) || HORSE_SYMBOL_NODES[0],
    [selectedSymbol]
  );

  return (
    <div className="relative min-h-screen w-full bg-[#F5EFE6] text-[#1E1B18]">
      {/* Virtual Scroll Track Driving Z-Depth Smoothly on Wheel, Trackpad & Mobile Touch */}
      <div
        aria-hidden="true"
        style={{ height: `calc(100vh + ${MAX_CAMERA_Z}px)` }}
        className="w-full"
      />

      {/* Dynamic Ambient Color Field (Parchment Cream <-> Twilight Slate <-> Morning Gold) */}
      <div
        ref={bgLayerRef}
        className="pointer-events-none fixed inset-0 z-0"
        style={{ backgroundColor: '#F5EFE6' }}
      />
      <div ref={glowLayerRef} className="pointer-events-none fixed inset-0 z-0" />

      {/* Velocity- & Mouse-Reactive Golden Dust & Dawn Mist Particles */}
      <DustCanvas
        velocityRef={velocityZRef}
        mouseRef={mouseSmoothRef}
        twilightRef={twilightRef}
      />

      {/* Fixed 3D Camera Stage (perspective: 1200px, preserve-3d) */}
      <main className="stage-perspective fixed inset-0 z-20 flex items-center justify-center overflow-hidden">
        <div className="preserve-3d relative h-full w-full">
          {/* ==============================================================
              STATION 0 (DEPTH 0): THE HORIZON — ENTRY
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[0] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[0].title}
          >
            {/* Layer 1: Background San Joaquin Valley Horizon */}
            <div
              ref={(el) => {
                layerBgRefs.current[0] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex flex-col justify-end"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#EADAC0]/38 via-transparent to-[#C88A36]/14" />
              <ValleyHillsSVG className="h-[46vh] w-full opacity-92" />
            </div>

            {/* Layer 2: Mid-ground Luminous White Horse Silhouette in Distance */}
            <div
              ref={(el) => {
                layerMidRefs.current[0] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="relative -mt-14 flex items-center justify-center">
                <div className="absolute h-60 w-60 rounded-full bg-[#C88A36]/20 blur-3xl sm:h-80 sm:w-80" />
                <WhiteHorseSVG
                  variant="silhouette"
                  className="w-[260px] opacity-92 drop-shadow-[0_14px_34px_rgba(200,138,54,0.26)] sm:w-[385px]"
                />
              </div>
            </div>

            {/* Layer 3: Foreground Editorial Title & Entry Cue */}
            <div
              ref={(el) => {
                layerFgRefs.current[0] = el;
              }}
              className="preserve-3d relative z-10 mx-auto max-w-3xl px-6 text-center"
            >
              <p className="text-xs font-medium tracking-[0.22em] text-[#8A5C1F] sm:text-sm">
                {STATIONS[0].locationLabel}
              </p>
              <h1 className="font-editorial text-balance mt-3 text-4xl font-semibold leading-[1.03] tracking-tight text-[#1E1B18] sm:text-6xl md:text-7xl">
                The Summer of the <span className="italic text-[#A46D24]">Beautiful</span> White
                Horse
              </h1>
              <p className="mx-auto mt-5 max-w-xl text-sm font-normal leading-relaxed text-[#473E35] sm:text-base">
                {STATIONS[0].body}
              </p>

              <motion.button
                type="button"
                onClick={() => scrollToStation(1)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.7 }}
                className="group mt-10 inline-flex flex-col items-center gap-2.5 text-xs font-medium tracking-[0.2em] text-[#5C6B54] transition-colors hover:text-[#1E1B18] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C88A36]"
              >
                <span>Scroll to step into the valley</span>
                <motion.span
                  aria-hidden="true"
                  animate={{ y: [0, 7, 0] }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                  className="block h-8 w-[1px] bg-gradient-to-b from-[#C88A36] to-transparent"
                />
              </motion.button>
            </div>
          </section>

          {/* ==============================================================
              STATION 1 (DEPTH -1000px): THROUGH THE MIST — CULTURAL ROOTS
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[1] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[1].title}
          >
            {/* Layer 1: Background Drifting Mist Veils & Orchard Ridges */}
            <div
              ref={(el) => {
                layerBgRefs.current[1] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-end"
            >
              <div ref={mistLeftRef} className="absolute inset-y-0 left-0 w-3/4 opacity-85">
                <MistVeilsSVG className="h-full w-full" />
              </div>
              <div
                ref={mistRightRef}
                className="absolute inset-y-0 right-0 w-3/4 -scale-x-100 opacity-75"
              >
                <MistVeilsSVG className="h-full w-full" />
              </div>
              <ValleyHillsSVG className="h-[38vh] w-full opacity-75" />
            </div>

            {/* Layer 2: Mid-ground Three Translucent Parchment Pillars */}
            <div
              ref={(el) => {
                layerMidRefs.current[1] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="flex w-full max-w-4xl items-center justify-between px-5 sm:px-14">
                {GAROGHLANIAN_PILLARS.map((pillar, idx) => (
                  <div
                    key={pillar.word}
                    className={`parchment-surface rounded-xl px-4 py-3 text-center sm:px-6 sm:py-4 ${
                      idx === 1
                        ? '-translate-y-32 sm:-translate-y-40'
                        : 'translate-y-28 sm:translate-y-32'
                    }`}
                  >
                    <span className="block font-editorial text-xs italic text-[#9A6825]">
                      {pillar.ordinal}
                    </span>
                    <span className="font-editorial text-xl font-semibold text-[#1E1B18] sm:text-2xl">
                      {pillar.word}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Layer 3: Foreground Editorial Card */}
            <div
              ref={(el) => {
                layerFgRefs.current[1] = el;
              }}
              className="preserve-3d relative z-10 mx-4 max-w-xl"
            >
              <article className="parchment-surface rounded-2xl p-6 text-center sm:p-9">
                <p className="text-xs font-medium tracking-[0.2em] text-[#8F6020]">
                  {STATIONS[1].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#1E1B18] sm:text-5xl">
                  {STATIONS[1].title}
                </h2>
                <div className="mx-auto my-4 h-[1px] w-16 bg-[#C88A36]/50" />
                <p className="text-sm leading-relaxed text-[#38312A] sm:text-base">
                  {STATIONS[1].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 2 (DEPTH -2000px): THE GAROGHLANIAN CODE — PARTING PORTAL
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[2] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[2].title}
          >
            {/* Layer 1: Background Horizon Glow Beckoning Toward the Window */}
            <div
              ref={(el) => {
                layerBgRefs.current[2] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-[#C88A36]/20 via-[#FFF9EE]/65 to-[#5C6B54]/14 blur-3xl" />
            </div>

            {/* Layer 2: Mid-ground Three Parting Parchment Cards Framing Open Passage */}
            <div
              ref={(el) => {
                layerMidRefs.current[2] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="relative flex h-[400px] w-full max-w-4xl items-center justify-center">
                {/* Left Pillar: PROUD */}
                <div
                  ref={(el) => {
                    partingCardRefs.current[0] = el;
                  }}
                  className="parchment-surface absolute left-3 flex h-44 w-28 flex-col justify-between rounded-xl p-4 sm:left-8 sm:h-56 sm:w-44 sm:p-5"
                >
                  <span className="font-editorial text-sm italic text-[#9A6825]">
                    {GAROGHLANIAN_PILLARS[0].ordinal}
                  </span>
                  <div>
                    <p className="font-editorial text-2xl font-semibold text-[#1E1B18] sm:text-3xl">
                      {GAROGHLANIAN_PILLARS[0].word}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#534A41]">
                      {GAROGHLANIAN_PILLARS[0].detail}
                    </p>
                  </div>
                </div>

                {/* Top Arch Card: HONEST */}
                <div
                  ref={(el) => {
                    partingCardRefs.current[1] = el;
                  }}
                  className="parchment-surface absolute -top-12 flex w-48 flex-col items-center rounded-xl px-5 py-3 text-center sm:-top-16 sm:w-60 sm:py-4"
                >
                  <span className="font-editorial text-sm italic text-[#9A6825]">
                    {GAROGHLANIAN_PILLARS[1].ordinal}
                  </span>
                  <p className="font-editorial text-2xl font-semibold text-[#1E1B18] sm:text-3xl">
                    {GAROGHLANIAN_PILLARS[1].word}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#534A41]">
                    {GAROGHLANIAN_PILLARS[1].detail}
                  </p>
                </div>

                {/* Right Pillar: POOR */}
                <div
                  ref={(el) => {
                    partingCardRefs.current[2] = el;
                  }}
                  className="parchment-surface absolute right-3 flex h-44 w-28 flex-col justify-between rounded-xl p-4 sm:right-8 sm:h-56 sm:w-44 sm:p-5"
                >
                  <span className="font-editorial text-sm italic text-[#9A6825]">
                    {GAROGHLANIAN_PILLARS[2].ordinal}
                  </span>
                  <div>
                    <p className="font-editorial text-2xl font-semibold text-[#1E1B18] sm:text-3xl">
                      {GAROGHLANIAN_PILLARS[2].word}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-[#534A41]">
                      {GAROGHLANIAN_PILLARS[2].detail}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Layer 3: Foreground Editorial Card Centered in the Gap */}
            <div
              ref={(el) => {
                layerFgRefs.current[2] = el;
              }}
              className="preserve-3d relative z-10 mx-4 max-w-md"
            >
              <article className="parchment-surface rounded-2xl p-6 text-center sm:p-8">
                <p className="text-xs font-medium tracking-[0.2em] text-[#8F6020]">
                  {STATIONS[2].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#1E1B18] sm:text-4xl">
                  {STATIONS[2].title}
                </h2>
                <div className="mx-auto my-3.5 h-[1px] w-14 bg-[#C88A36]/50" />
                <p className="text-sm leading-relaxed text-[#38312A] sm:text-base">
                  {STATIONS[2].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 3 (DEPTH -3000px): THE 4:00 AM WINDOW — FLY-THROUGH
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[3] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[3].title}
          >
            {/* Layer 1: Crisp Blue-Gold Pre-Dawn Sky Glow */}
            <div
              ref={(el) => {
                layerBgRefs.current[3] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="h-[540px] w-[540px] rounded-full bg-gradient-to-tr from-[#607D99]/24 via-[#F2D59B]/48 to-[#C88A36]/26 blur-3xl" />
            </div>

            {/* Layer 2: Mid-ground Open Wooden Window Frame (Camera Flies Right Through) */}
            <div
              ref={(el) => {
                layerMidRefs.current[3] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <WindowFrameSVG className="h-[74vh] max-h-[620px] w-auto drop-shadow-[0_32px_62px_rgba(30,27,24,0.28)]" />
            </div>

            {/* Layer 3: Foreground Editorial Card Suspended in the Dawn Opening */}
            <div
              ref={(el) => {
                layerFgRefs.current[3] = el;
              }}
              className="preserve-3d relative z-10 mx-4 max-w-md"
            >
              <article className="parchment-surface rounded-2xl p-6 text-center sm:p-8">
                <p className="text-xs font-medium tracking-[0.2em] text-[#5C6B54]">
                  {STATIONS[3].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#1E1B18] sm:text-4xl">
                  {STATIONS[3].title}
                </h2>
                <div className="mx-auto my-3.5 h-[1px] w-14 bg-[#C88A36]/55" />
                <p className="text-sm leading-relaxed text-[#38312A] sm:text-base">
                  {STATIONS[3].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 4 (DEPTH -4000px): THE VINEYARD TRAIL — MORAL RELATIVISM
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[4] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[4].title}
          >
            {/* Layer 1: Sunlit San Joaquin Foothills */}
            <div
              ref={(el) => {
                layerBgRefs.current[4] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-end"
            >
              <ValleyHillsSVG className="h-[42vh] w-full opacity-72" />
            </div>

            {/* Layer 2: Mid-ground Vineyard Trellises & Converging Golden Bridle Trail */}
            <div
              ref={(el) => {
                layerMidRefs.current[4] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <VineyardTrailSVG className="h-[80vh] w-full max-w-5xl opacity-95" />
            </div>

            {/* Layer 3: Foreground Editorial Card */}
            <div
              ref={(el) => {
                layerFgRefs.current[4] = el;
              }}
              className="preserve-3d relative z-10 mx-4 -mt-12 max-w-lg"
            >
              <article className="parchment-surface rounded-2xl p-6 text-center sm:p-8">
                <p className="text-xs font-medium tracking-[0.2em] text-[#8F6020]">
                  {STATIONS[4].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#1E1B18] sm:text-4xl">
                  {STATIONS[4].title}
                </h2>
                <div className="mx-auto my-3.5 h-[1px] w-14 bg-[#C88A36]/55" />
                <p className="text-sm leading-relaxed text-[#38312A] sm:text-base">
                  {STATIONS[4].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 5 (DEPTH -5000px): THE WHITE HORSE — INTERACTIVE SYMBOLISM
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[5] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[5].title}
          >
            {/* Layer 1: Radiant Solar Rings */}
            <div
              ref={(el) => {
                layerBgRefs.current[5] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="h-[460px] w-[460px] rounded-full bg-gradient-to-b from-[#C88A36]/16 to-transparent blur-2xl" />
              <div className="absolute h-[370px] w-[370px] rounded-full border border-dashed border-[#C88A36]/32" />
              <div className="absolute h-[290px] w-[290px] rounded-full border border-[#5C6B54]/18" />
            </div>

            {/* Layer 2: Centered Sculptural White Horse */}
            <div
              ref={(el) => {
                layerMidRefs.current[5] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <WhiteHorseSVG
                variant="sculptural"
                className="-mt-4 w-[280px] drop-shadow-[0_18px_42px_rgba(200,138,54,0.26)] sm:w-[400px]"
              />
            </div>

            {/* Layer 3: Foreground Interactive Orbiting Soul Nodes & Meaning Plaque */}
            <div
              ref={(el) => {
                layerFgRefs.current[5] = el;
              }}
              className="preserve-3d relative z-10 flex h-full w-full max-w-4xl flex-col items-center justify-between px-4 py-16 sm:py-14"
            >
              <div className="text-center">
                <p className="text-xs font-medium tracking-[0.2em] text-[#8F6020]">
                  {STATIONS[5].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-1 text-3xl font-semibold text-[#1E1B18] sm:text-5xl">
                  {STATIONS[5].title}
                </h2>
              </div>

              {/* Orbiting Interactive Character Nodes */}
              <div className="relative flex w-full flex-1 items-center justify-center">
                <div className="flex flex-wrap items-center justify-center gap-3 sm:relative sm:block sm:h-[310px] sm:w-[680px]">
                  {HORSE_SYMBOL_NODES.map((node) => {
                    const isSelected = selectedSymbol === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedSymbol(node.id)}
                        onMouseEnter={() => setSelectedSymbol(node.id)}
                        onFocus={() => setSelectedSymbol(node.id)}
                        aria-pressed={isSelected}
                        style={{
                          ['--tx' as string]: `${node.xOffset}px`,
                          ['--ty' as string]: `${node.yOffset}px`,
                        }}
                        className={`sm:absolute sm:left-1/2 sm:top-1/2 sm:[transform:translate(calc(-50%+var(--tx)),calc(-50%+var(--ty)))] whitespace-nowrap rounded-lg border px-5 py-2.5 text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A36] ${
                          isSelected
                            ? 'border-[#C88A36] bg-[#1E1B18] text-[#F5EFE6] shadow-lg'
                            : 'border-[#C88A36]/45 bg-[#F7F2EA]/92 text-[#1E1B18] hover:border-[#C88A36] hover:bg-[#FFFBF4]'
                        }`}
                      >
                        <span className="font-editorial text-lg font-semibold tracking-wide">
                          {node.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Symbolism Explanation Plaque */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSymbolNode.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="parchment-surface w-full max-w-xl rounded-2xl px-6 py-4 text-center"
                >
                  <p className="text-xs font-medium tracking-[0.14em] text-[#8F6020]">
                    {activeSymbolNode.descriptor}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#2C2620]">
                    {activeSymbolNode.meaning}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </section>

          {/* ==============================================================
              STATION 6 (DEPTH -6000px): FETVAJIAN'S BARN — TWILIGHT CONFLICT
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[6] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[6].title}
          >
            {/* Layer 1: Twilight Slate Ambient Depth */}
            <div
              ref={(el) => {
                layerBgRefs.current[6] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="h-[520px] w-[520px] rounded-full bg-[#3A4459]/28 blur-3xl" />
            </div>

            {/* Layer 2: Heavy Barn Rafters Framing Viewport Edges (Fly-Through) */}
            <div
              ref={(el) => {
                layerMidRefs.current[6] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <BarnRaftersSVG className="h-full w-full opacity-96" />
            </div>

            {/* Layer 3: Foreground Twilight Conscience Card */}
            <div
              ref={(el) => {
                layerFgRefs.current[6] = el;
              }}
              className="preserve-3d relative z-10 mx-4 max-w-lg"
            >
              <article className="twilight-surface rounded-2xl p-6 text-center text-[#F5EFE6] sm:p-9">
                <p className="text-xs font-medium tracking-[0.2em] text-[#E2A852]">
                  {STATIONS[6].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#F5EFE6] sm:text-5xl">
                  {STATIONS[6].title}
                </h2>
                <div className="mx-auto my-4 h-[1px] w-14 bg-[#C88A36]/60" />
                <p className="text-sm leading-relaxed tracking-[0.01em] text-[#DDD5CA] sm:text-base">
                  {STATIONS[6].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 7 (DEPTH -7000px): THE COUNTRY ROAD — JOHN BYRO
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[7] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[7].title}
          >
            {/* Layer 1: Morning Amber Horizon Returning */}
            <div
              ref={(el) => {
                layerBgRefs.current[7] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-end"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#C88A36]/22 via-transparent to-transparent" />
              <ValleyHillsSVG className="h-[34vh] w-full opacity-68" />
            </div>

            {/* Layer 2: Mid-ground John Byro Stepping Forward & White Horse */}
            <div
              ref={(el) => {
                layerMidRefs.current[7] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="flex w-full max-w-4xl items-end justify-between px-4 sm:px-14">
                <JohnByroSVG className="h-[235px] w-auto opacity-92 sm:h-[325px]" />
                <WhiteHorseSVG
                  variant="silhouette"
                  className="hidden w-[260px] -scale-x-100 opacity-80 sm:block"
                />
              </div>
            </div>

            {/* Layer 3: Foreground Editorial Card */}
            <div
              ref={(el) => {
                layerFgRefs.current[7] = el;
              }}
              className="preserve-3d relative z-10 mx-4 max-w-lg sm:ml-24"
            >
              <article className="parchment-surface rounded-2xl p-6 text-center sm:p-8 sm:text-left">
                <p className="text-xs font-medium tracking-[0.2em] text-[#8F6020]">
                  {STATIONS[7].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#1E1B18] sm:text-4xl">
                  {STATIONS[7].title}
                </h2>
                <div className="my-3.5 h-[1px] w-14 bg-[#C88A36]/55 max-sm:mx-auto" />
                <p className="text-sm leading-relaxed text-[#38312A] sm:text-base">
                  {STATIONS[7].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 8 (DEPTH -8000px): THE TURNING POINT — FLY-THROUGH QUOTE
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[8] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[8].title}
          >
            {/* Layer 1: Clear Sunlit Grace Aura */}
            <div
              ref={(el) => {
                layerBgRefs.current[8] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="h-[560px] w-[560px] rounded-full bg-gradient-to-tr from-[#C88A36]/20 via-[#FFF9EE]/82 to-[#5C6B54]/12 blur-3xl" />
            </div>

            {/* Layer 2: Giant Editorial Serif Quote (Camera Flies Directly Through Letters) */}
            <div
              ref={(el) => {
                layerMidRefs.current[8] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center px-6"
            >
              <blockquote className="font-editorial text-balance -mt-14 max-w-5xl text-center text-4xl font-semibold italic leading-[1.1] tracking-tight text-[#1E1B18]/92 sm:text-6xl md:text-7xl">
                “A suspicious man would believe his{' '}
                <span className="text-[#A46D24]">eyes</span> instead of his{' '}
                <span className="text-[#5C6B54]">heart.</span>”
              </blockquote>
            </div>

            {/* Layer 3: Foreground Restorative Trust Reflection */}
            <div
              ref={(el) => {
                layerFgRefs.current[8] = el;
              }}
              className="preserve-3d relative z-10 mt-[300px] max-w-xl px-4 sm:mt-[350px]"
            >
              <article className="parchment-surface rounded-2xl px-6 py-5 text-center">
                <p className="text-xs font-medium tracking-[0.2em] text-[#8F6020]">
                  {STATIONS[8].title}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#38312A] sm:text-sm">
                  {STATIONS[8].body}
                </p>
              </article>
            </div>
          </section>

          {/* ==============================================================
              STATION 9 (DEPTH -9000px): DAWN RETURN — RESOLUTION
              ============================================================== */}
          <section
            ref={(el) => {
              stationRefs.current[9] = el;
            }}
            className="preserve-3d fixed inset-0 flex items-center justify-center"
            aria-label={STATIONS[9].title}
          >
            {/* Layer 1: Golden Daybreak Horizon */}
            <div
              ref={(el) => {
                layerBgRefs.current[9] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-end"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-[#C88A36]/24 via-[#F5EFE6]/45 to-transparent" />
              <ValleyHillsSVG className="h-[44vh] w-full opacity-88" />
            </div>

            {/* Layer 2: Open Barn Archway & Peaceful White Horse at Dawn */}
            <div
              ref={(el) => {
                layerMidRefs.current[9] = el;
              }}
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <div className="relative -mt-44 flex items-center justify-center sm:-mt-56">
                <DawnBarnDoorSVG className="absolute w-[340px] opacity-80 sm:w-[460px]" />
                <WhiteHorseSVG
                  variant="luminous"
                  className="relative w-[225px] opacity-90 sm:w-[295px]"
                />
              </div>
            </div>

            {/* Layer 3: Foreground Resolution Card + Smooth Rewind Action */}
            <div
              ref={(el) => {
                layerFgRefs.current[9] = el;
              }}
              className="preserve-3d relative z-10 mx-4 mt-28 max-w-xl sm:mt-36"
            >
              <article className="parchment-surface rounded-2xl p-6 text-center sm:p-9">
                <p className="text-xs font-medium tracking-[0.2em] text-[#5C6B54]">
                  {STATIONS[9].locationLabel}
                </p>
                <h2 className="font-editorial text-balance mt-2 text-3xl font-semibold leading-tight text-[#1E1B18] sm:text-5xl">
                  {STATIONS[9].title}
                </h2>
                <div className="mx-auto my-4 h-[1px] w-16 bg-[#C88A36]/55" />
                <p className="text-sm leading-relaxed text-[#38312A] sm:text-base">
                  {STATIONS[9].body}
                </p>

                <button
                  type="button"
                  onClick={handleRestartWalkthrough}
                  disabled={isRewinding}
                  className="mt-7 inline-flex items-center gap-2.5 whitespace-nowrap rounded-lg border border-[#C88A36] bg-[#1E1B18] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#F5EFE6] shadow-md transition-colors duration-200 hover:bg-[#C88A36] hover:text-[#1E1B18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C88A36] disabled:opacity-60"
                >
                  <RotateCcw className={`h-3.5 w-3.5 ${isRewinding ? 'animate-spin' : ''}`} />
                  <span>{isRewinding ? 'Rewinding to Horizon…' : 'Restart Walkthrough'}</span>
                </button>
              </article>
            </div>
          </section>
        </div>
      </main>

      {/* Minimal Curatorial Masthead & Bottom Chapter Scrubber */}
      <ChapterScrubber
        hudRef={hudRef}
        activeStation={activeStation}
        depthReadout={depthReadout}
        progressRatio={progressRatio}
        isTwilight={activeStation === 6}
        hasScrolled={hasScrolled}
        onSelectStation={scrollToStation}
      />
    </div>
  );
}
