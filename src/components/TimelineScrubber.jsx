'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import './TimelineScrubber.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

export default function TimelineScrubber({
  current = 0,
  total = 366,
  theme = 'dark',
  onChange,
  className = ''
}) {
  const isDark = theme === 'dark';
  const trackRef = useRef(null);
  const isDraggingRef = useRef(false);
  const [isHovered, setIsHovered] = useState(false);

  const maxIndex = Math.max(0, total - 1);
  const progressPct = maxIndex > 0 ? (current / maxIndex) * 100 : 0;

  const updateFromPointer = useCallback((clientX) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
    const targetIndex = Math.round(ratio * maxIndex);
    onChange?.(targetIndex);
  }, [maxIndex, onChange]);

  const onPointerDown = (e) => {
    isDraggingRef.current = true;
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
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div 
      className={`timeline-scrubber timeline-scrubber--${theme} ${className}`.trim()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Index Counter Left */}
      <span className="timeline-scrubber__label timeline-scrubber__label--start">
        {String(current + 1).padStart(3, '0')}
      </span>

      {/* Interactive Rail Track */}
      <div 
        ref={trackRef}
        className="timeline-scrubber__track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* Rail background */}
        <div className="timeline-scrubber__rail">
          {/* Subtle discipline tick markers (at 1/3 and 2/3 for Perception, Action, Will) */}
          <span className="timeline-scrubber__tick" style={{ left: '33.3%' }} title="The Discipline of Action" />
          <span className="timeline-scrubber__tick" style={{ left: '66.6%' }} title="The Discipline of Will" />
        </div>

        {/* Progress Fill Bar */}
        <div 
          className="timeline-scrubber__fill" 
          style={{ width: `${progressPct}%` }} 
        />

        {/* Tactile Scrubber Handle */}
        <div 
          className={`timeline-scrubber__thumb ${isHovered ? 'is-hovered' : ''}`}
          style={{ left: `${progressPct}%` }}
        />
      </div>

      {/* Total Counter Right */}
      <span className="timeline-scrubber__label timeline-scrubber__label--end">
        {String(total).padStart(3, '0')}
      </span>
    </div>
  );
}
