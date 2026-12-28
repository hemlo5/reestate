'use client';

import { useEffect, useRef, useState } from 'react';

const MORPH_SECONDS = 1.5;
const PAUSE_SECONDS = 0.5;
const FILTER_ID = 'hemlo-morph-threshold';

interface MorphingTextProps {
  className?: string;
  texts: string[];
}

function useMorphingText(texts: string[]) {
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const first = text1Ref.current;
    const second = text2Ref.current;
    if (!first || !second || texts.length === 0) return;

    let index = 0;
    let activeLayer: 0 | 1 = 0;
    let morphSeconds = 0;
    let pauseSeconds = 0;
    let previousTime = 0;
    let animationFrame = 0;

    const setLayerStyle = (element: HTMLSpanElement, fraction: number, incoming: boolean) => {
      const visibility = incoming ? fraction : 1 - fraction;
      const safeVisibility = Math.max(visibility, 0.01);
      element.style.filter = `blur(${Math.min(8 / safeVisibility - 8, 100)}px)`;
      element.style.opacity = `${Math.pow(visibility, 0.4) * 100}%`;
    };

    const resetPair = () => {
      const current = activeLayer === 0 ? first : second;
      const incoming = activeLayer === 0 ? second : first;
      current.textContent = texts[index % texts.length];
      incoming.textContent = texts[(index + 1) % texts.length];
      current.style.filter = 'none';
      current.style.opacity = '100%';
      incoming.style.filter = 'blur(100px)';
      incoming.style.opacity = '0%';
    };

    resetPair();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => {
        cancelAnimationFrame(animationFrame);
      };
    }

    const animate = (time: number) => {
      if (!previousTime) previousTime = time;
      const delta = Math.min((time - previousTime) / 1000, 0.1);
      previousTime = time;

      if (pauseSeconds > 0) {
        pauseSeconds = Math.max(0, pauseSeconds - delta);
      } else {
        morphSeconds += delta;
        const fraction = Math.min(morphSeconds / MORPH_SECONDS, 1);
        const current = activeLayer === 0 ? first : second;
        const incoming = activeLayer === 0 ? second : first;
        setLayerStyle(current, fraction, false);
        setLayerStyle(incoming, fraction, true);

        if (fraction === 1) {
          index = (index + 1) % texts.length;
          activeLayer = activeLayer === 0 ? 1 : 0;
          morphSeconds = 0;
          pauseSeconds = PAUSE_SECONDS;
          setActiveIndex(index);
          resetPair();
        }
      }

      animationFrame = requestAnimationFrame(animate);
    };

    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [texts]);

  return { text1Ref, text2Ref, activeIndex };
}

function SvgFilters() {
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0" focusable="false">
      <defs>
        <filter id={FILTER_ID}>
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 255 -140"
          />
        </filter>
      </defs>
    </svg>
  );
}

export function MorphingText({ className = '', texts }: MorphingTextProps) {
  const { text1Ref, text2Ref, activeIndex } = useMorphingText(texts);
  const label = texts.length ? texts[activeIndex % texts.length] : '';

  return (
    <span
      role="img"
      aria-label={label}
      style={{ filter: `url(#${FILTER_ID}) blur(0.6px)` }}
      className={`relative isolate block w-full font-sans font-bold leading-none ${className}`}
    >
      <span ref={text1Ref} aria-hidden="true" style={{ filter: 'none', opacity: '100%' }} className="absolute inset-x-0 top-0 m-auto inline-block w-full">{texts[0] ?? ''}</span>
      <span ref={text2Ref} aria-hidden="true" style={{ filter: 'blur(100px)', opacity: '0%' }} className="absolute inset-x-0 top-0 m-auto inline-block w-full">{texts[1 % texts.length] ?? ''}</span>
      <span aria-hidden="true" className="invisible">{texts.reduce((longest, text) => text.length > longest.length ? text : longest, '')}</span>
      <SvgFilters />
    </span>
  );
}
