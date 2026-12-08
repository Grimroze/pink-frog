'use client';

import React, { useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './ModernScrubber.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export default function ModernScrubber({
  current = 0,
  total = 366,
  theme = 'dark',
  onChange,
  onPrev,
  onNext,
  className = ''
}) {
  const isDark = theme === 'dark';
  const trackRef = useRef(null);
  const isDraggingRef = useRef(false);
  const [isScrubbing, setIsScrubbing] = useState(false);

  const maxIndex = Math.max(0, total - 1);
  const progressRatio = maxIndex > 0 ? current / maxIndex : 0;
  const progressPct = progressRatio * 100;

  const updateFromPointer = useCallback(
    (clientX) => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      const targetIndex = Math.round(ratio * maxIndex);
      onChange?.(targetIndex);
    },
    [maxIndex, onChange]
  );

  const onPointerDown = (e) => {
    isDraggingRef.current = true;
    setIsScrubbing(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    updateFromPointer(e.clientX);
  };

  const onPointerMove = (e) => {
    if (!isDraggingRef.current) return;
    updateFromPointer(e.clientX);
  };

  const onPointerUp = (e) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsScrubbing(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Generate 28 tactile precision tick marks for the gauge
  const TICKS = 28;

  return (
    <div className={`modern-scrubber modern-scrubber--${theme} ${className}`.trim()}>
      {/* Quick Step Left Button */}
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous lesson"
        className="modern-scrubber__btn"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
      </button>

      {/* Center Interactive Capsule */}
      <div 
        ref={trackRef}
        className={`modern-scrubber__capsule ${isScrubbing ? 'is-scrubbing' : ''}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* Background Precision Tick Array */}
        <div className="modern-scrubber__ticks" aria-hidden="true">
          {Array.from({ length: TICKS }).map((_, i) => {
            const tickRatio = i / (TICKS - 1);
            const isFilled = tickRatio <= progressRatio;
            const isMajor = i % 7 === 0;

            return (
              <span
                key={i}
                className={`modern-scrubber__tick ${isFilled ? 'is-filled' : ''} ${isMajor ? 'is-major' : ''}`}
              />
            );
          })}
        </div>

        {/* Dynamic Magnetic Indicator Pill */}
        <div 
          className="modern-scrubber__indicator"
          style={{ left: `${progressPct}%` }}
        >
          <span className="modern-scrubber__pill">
            № {String(current + 1).padStart(3, '0')}
          </span>
        </div>
      </div>

      {/* Quick Step Right Button */}
      <button
        type="button"
        onClick={onNext}
        aria-label="Next lesson"
        className="modern-scrubber__btn"
      >
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
