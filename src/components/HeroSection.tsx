"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HEADLINE = "W E L C O M E   I T Z F I Z Z";
const STATS = [
  { value: "58%", label: "Increase in pick up point use" },
  { value: "23%", label: "Decreased in customer phone calls" },
  { value: "27%", label: "Increase in pick up point use" },
  { value: "40%", label: "Decreased in customer phone calls" },
];

const CAR_IMAGE =
  "https://autodesignmagazine.com/wp-content/uploads/2017/03/2017030801_MCLaren720S.jpg";

// Road path: straight line across the view (SVG viewBox 0 0 2000 640)
const ROAD_PATH = "M 80 320 L 1920 320";

function getPointAtProgress(
  pathEl: SVGPathElement,
  progress: number
): { x: number; y: number; angle: number } {
  const len = pathEl.getTotalLength();
  const d = 0.01;
  const p = pathEl.getPointAtLength(Math.min(progress * len, len - 0.1));
  const p2 = pathEl.getPointAtLength(Math.min(progress * len + d, len));
  const angle = Math.atan2(p2.y - p.y, p2.x - p.x);
  return { x: p.x, y: p.y, angle: (angle * 180) / Math.PI };
}

export default function HeroSection() {
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const statItemsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [letterPositions, setLetterPositions] = useState<
    { x: number; y: number; angle: number }[]
  >([]);
  const [pathReady, setPathReady] = useState(false);
  const letters = HEADLINE.split("");

  // Compute letter positions along the path once the path is mounted
  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const positions = letters.map((_, i) => {
      const progress = (i + 0.5) / letters.length;
      return getPointAtProgress(path, progress);
    });
    setLetterPositions(positions);
    setPathReady(true);
  }, [letters.length]);

  useGSAP(
    () => {
      if (!scrollWrapRef.current || !sectionRef.current || !pathRef.current)
        return;

      const path = pathRef.current;
      const car = carRef.current;
      const totalLength = path.getTotalLength();

      // Stats intro
      const statEls = statItemsRef.current.filter(Boolean);
      if (statEls.length) {
        gsap.set(statEls, { opacity: 0, y: 12 });
        gsap.to(statEls, {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: "power2.out",
          delay: 0.4,
        });
      }

      const updateCarPosition = (progress: number) => {
        const { x, y, angle } = getPointAtProgress(path, progress);
        if (car) {
          const leftPct = (x / 2000) * 100;
          const topPct = (y / 640) * 100;
          gsap.set(car, {
            left: `${leftPct}%`,
            top: `${topPct}%`,
            x: "-50%",
            y: "-50%",
            rotation: angle,
            transformOrigin: "center center",
          });
        }
      };

      updateCarPosition(0);

      ScrollTrigger.create({
        trigger: scrollWrapRef.current,
        start: "top top",
        end: "bottom top",
        scrub: 1.2,
        onUpdate: (self) => updateCarPosition(self.progress),
      });
    },
    { scope: sectionRef, dependencies: [pathReady] }
  );

  return (
    <div ref={scrollWrapRef} className="h-[200vh]">
      <section
        ref={sectionRef}
        className="sticky top-0 h-screen w-full overflow-hidden hero-bg flex flex-col"
      >
        {/* Road + text + car layer */}
        <div className="flex-1 relative w-full h-full min-h-0">
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 2000 640"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden
          >
            <defs>
              {/* Road as a thick stroke (path outline) */}
              <path
                id="roadStroke"
                d={ROAD_PATH}
                fill="none"
                stroke="transparent"
                strokeWidth="1"
              />
              <filter id="roadShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.15" />
              </filter>
            </defs>
            {/* Road body: wide stroke */}
            <path
              ref={pathRef}
              id="roadPath"
              d={ROAD_PATH}
              fill="none"
              stroke="#374151"
              strokeWidth="140"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#roadShadow)"
            />
            {/* Road center line (dashed) */}
            <path
              d={ROAD_PATH}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="8"
              strokeDasharray="40 35"
              strokeLinecap="round"
              opacity={0.9}
            />
            {/* Road edge lines */}
            <path
              d={ROAD_PATH}
              fill="none"
              stroke="#6b7280"
              strokeWidth="4"
              strokeLinecap="round"
              transform="translate(0,-72)"
            />
            <path
              d={ROAD_PATH}
              fill="none"
              stroke="#6b7280"
              strokeWidth="4"
              strokeLinecap="round"
              transform="translate(0,72)"
            />
          </svg>

          {/* Letters along the path - rendered in DOM so we can drive opacity by scroll */}
          {pathReady && letterPositions.length === letters.length && (
            <LetterReveal
              letters={letters}
              positions={letterPositions}
              scrollWrapRef={scrollWrapRef}
            />
          )}

          {/* Car - positioned by GSAP along path, always on screen */}
          <div
            ref={carRef}
            className="absolute w-[clamp(140px,18vw,220px)] aspect-[2/1] pointer-events-none"
            style={{ left: 0, top: "50%", willChange: "transform" }}
            aria-hidden
          >
            <Image
              src={CAR_IMAGE}
              alt=""
              fill
              className="object-contain drop-shadow-2xl"
              sizes="220px"
              priority
              unoptimized
            />
          </div>
        </div>

        {/* Stats at bottom */}
        <div
          ref={statsRef}
          className="grid grid-cols-2 gap-4 max-w-2xl mx-auto px-6 py-6 z-10 shrink-0"
        >
          {STATS.map((stat, i) => (
            <div
              key={i}
              ref={(el) => {
                statItemsRef.current[i] = el;
              }}
              className="text-center"
            >
              <div className="font-display font-semibold text-2xl sm:text-3xl text-neutral-800">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-neutral-600 mt-0.5">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// Renders letters at path positions and reveals them in sequence based on scroll
function LetterReveal({
  letters,
  positions,
  scrollWrapRef,
}: {
  letters: string[];
  positions: { x: number; y: number; angle: number }[];
  scrollWrapRef: React.RefObject<HTMLDivElement | null>;
}) {
  const letterRefs = useRef<(SVGTextElement | null)[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      if (!scrollWrapRef.current || !svgRef.current) return;
      const trigger = scrollWrapRef.current;
      const total = letters.length;

      ScrollTrigger.create({
        trigger,
        start: "top top",
        end: "bottom top",
        scrub: 1,
        onUpdate: (self) => {
          const progress = self.progress;
          letterRefs.current.forEach((el, i) => {
            if (!el) return;
            const threshold = (i + 1) / total;
            const opacity = progress >= threshold ? 1 : progress >= threshold - 0.05 ? (progress - (threshold - 0.05)) / 0.05 : 0;
            el.setAttribute("opacity", String(opacity));
          });
        },
      });
    },
    [letters.length, positions.length]
  );

  if (positions.length === 0) return null;

  const vb = "0 0 2000 640";
  return (
    <svg
      ref={svgRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      viewBox={vb}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
    >
      {letters.map((char, i) => {
        const { x, y, angle } = positions[i];
        return (
          <text
            key={i}
            ref={(el) => {
              letterRefs.current[i] = el;
            }}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#0f172a"
            stroke="#0f172a"
            strokeWidth="3"
            strokeLinejoin="round"
            fontSize="44"
            fontFamily="var(--font-display), system-ui, sans-serif"
            fontWeight="800"
            letterSpacing="0.04em"
            opacity="0"
            transform={`rotate(${angle} ${x} ${y})`}
          >
            {char}
          </text>
        );
      })}
    </svg>
  );
}
