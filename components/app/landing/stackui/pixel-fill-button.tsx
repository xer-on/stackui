"use client";

import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { Link } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import { LiquidBorder } from "./liquid-border";

const GRAIN = 4;
const FILL_MS = 420;
const DRAIN_MS = 140;

/**
 * The reference landing CTA: a liquid-metal ring around a primary pill whose
 * background fills with square pixels radiating from the cursor entry point.
 * The reference ships this as a Pro component, so this is a local
 * reimplementation of its behaviour, not its source.
 */
export function PixelFillButton({
  href,
  children,
  pixelColor = "#e2e8f0",
  textColorOnHover = "#000000",
  className,
}: {
  href: string;
  children: ReactNode;
  pixelColor?: string;
  textColorOnHover?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const distancesRef = useRef<Float32Array | null>(null);
  const columnsRef = useRef(1);
  const radiusRef = useRef(1);
  const progressRef = useRef(0);
  const frameRef = useRef(0);
  const [filled, setFilled] = useState(false);

  const reduceMotion = useReducedMotion();
  const canHover = useHoverCapable();
  const animated = canHover && !reduceMotion;

  const paint = useCallback(
    (progress: number) => {
      const canvas = canvasRef.current;
      const distances = distancesRef.current;
      if (!canvas || !distances) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const grain = GRAIN * dpr;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = pixelColor;
      const radius = progress * radiusRef.current;
      const columns = columnsRef.current;
      for (let index = 0; index < distances.length; index++) {
        if (distances[index] > radius) continue;
        ctx.fillRect((index % columns) * grain, Math.floor(index / columns) * grain, grain, grain);
      }
    },
    [pixelColor],
  );

  const animateTo = useCallback(
    (target: number, duration: number) => {
      cancelAnimationFrame(frameRef.current);
      const from = progressRef.current;
      const start = performance.now();
      const step = (now: number) => {
        const frame = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - frame) ** 3;
        progressRef.current = from + (target - from) * eased;
        paint(progressRef.current);
        if (frame < 1) {
          frameRef.current = requestAnimationFrame(step);
        } else if (target === 0 && distancesRef.current) {
          const canvas = canvasRef.current;
          canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        }
      };
      frameRef.current = requestAnimationFrame(step);
    },
    [paint],
  );

  const onPointerEnter = useCallback(
    (event: PointerEvent<HTMLAnchorElement>) => {
      setFilled(true);
      if (!animated) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      const columns = Math.max(1, Math.ceil(rect.width / GRAIN));
      const rows = Math.max(1, Math.ceil(rect.height / GRAIN));
      const originX = event.clientX - rect.left;
      const originY = event.clientY - rect.top;
      const distances = new Float32Array(columns * rows);
      let radius = 1;
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const distance = Math.hypot(
            column * GRAIN + GRAIN / 2 - originX,
            row * GRAIN + GRAIN / 2 - originY,
          );
          distances[row * columns + column] = distance;
          if (distance > radius) radius = distance;
        }
      }
      distancesRef.current = distances;
      columnsRef.current = columns;
      radiusRef.current = radius;
      animateTo(1, FILL_MS);
    },
    [animated, animateTo],
  );

  const onPointerLeave = useCallback(() => {
    setFilled(false);
    if (animated) animateTo(0, DRAIN_MS);
  }, [animated, animateTo]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  return (
    <LiquidBorder
      className={cn(
        "w-fit cursor-pointer rounded-full p-[3px] transition-transform duration-300 motion-safe:hover:scale-105",
        className,
      )}
    >
      <Link
        href={href}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full border-0 bg-primary px-6 py-3.5 text-sm font-medium whitespace-nowrap text-primary-foreground select-none transition-[color,transform] duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring active:scale-[0.98]"
      >
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 z-0 size-full"
        />
        <span
          className="relative z-10 inline-flex items-center gap-2 transition-colors duration-300"
          style={{ color: filled ? textColorOnHover : undefined } as CSSProperties}
        >
          {children}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </span>
      </Link>
    </LiquidBorder>
  );
}
