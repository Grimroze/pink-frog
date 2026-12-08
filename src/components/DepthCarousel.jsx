'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { soundHaptics } from '../utils/audioHaptics';
import './DepthCarousel.css';

const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

// 6 fixed 3D depth slots
const SLOTS = [-1, 0, 1, 2, 3, 4];

const DepthCarousel = forwardRef(function DepthCarousel(
  {
    items = [],
    cardWidth = 310,
    cardHeight = 440,
    radius = 18,
    theme = 'dark',
    depth = 175,
    spread = 70,
    tilt = 14,
    tiltDirection = 'right',
    perspective = 1400,
    duration = 450,
    ease = 'power2.out',
    showIndicators = false,
    onChange,
    onCardActiveClick,
    renderCard,
    className = ''
  },
  ref
) {
  const data = useMemo(() => (Array.isArray(items) ? items : []), [items]);
  const count = data.length;

  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const slotEls = useRef([]);
  const overlayEls = useRef([]);

  const posRef = useRef(0);
  const focusRef = useRef(0);
  const tweenRef = useRef(null);
  const scaleRef = useRef(1);
  const dragRef = useRef(null);
  const wheelLockRef = useRef(false);
  const wheelTimeoutRef = useRef(null);
  const wheelDeltaRef = useRef(0);

  const [active, setActive] = useState(0);

  // Apply 3D transforms to the 6 fixed slots
  const renderSlotsAt = useCallback(
    pos => {
      const n = data.length;
      if (!n) return;

      const base = Math.floor(pos);
      const frac = pos - base;
      const dir = tiltDirection === 'left' ? -1 : 1;
      const sc = scaleRef.current;
      const isDark = theme === 'dark';

      SLOTS.forEach((k, slotIdx) => {
        const el = slotEls.current[slotIdx];
        if (!el) return;

        const d = k - frac;
        const az = Math.abs(d);
        const back = Math.max(0, d);

        const tz = -depth * d;
        const tx = dir * spread * d;
        const ry = dir * tilt * clamp(d, 0, 1);

        let opacity = 1;
        if (d < 0) {
          opacity = Math.max(0, 1 + d * 1.4);
        } else if (d > 3.5) {
          opacity = Math.max(0, 1 - (d - 3.5) * 2);
        } else {
          opacity = Math.max(0.1, 1 - back * 0.22);
        }

        const zi = Math.round(2000 - d * 25);

        el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), -50%, ${tz.toFixed(1)}px) scale(${sc}) rotateY(${ry.toFixed(2)}deg)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zi);
        el.style.pointerEvents = az < 0.5 ? 'auto' : 'none';

        const ov = overlayEls.current[slotIdx];
        if (ov) {
          const overlayAlpha = clamp(back * (isDark ? 0.36 : 0.3), 0, isDark ? 0.92 : 0.88);
          ov.style.opacity = overlayAlpha.toFixed(3);
        }
      });
    },
    [data.length, depth, spread, tilt, tiltDirection, theme]
  );

  const tweenTo = useCallback(
    (target, animate = true) => {
      tweenRef.current?.kill();
      const n = data.length;
      if (!n) return;

      const cleanTarget = ((target % n) + n) % n;

      if (!animate) {
        posRef.current = cleanTarget;
        focusRef.current = cleanTarget;
        setActive(cleanTarget);
        onChange?.(cleanTarget, data[cleanTarget]);
        renderSlotsAt(cleanTarget);
        return;
      }

      let delta = cleanTarget - (posRef.current % n);
      if (delta > n / 2) delta -= n;
      if (delta < -n / 2) delta += n;

      const finalPos = posRef.current + delta;
      const proxy = { p: posRef.current };

      tweenRef.current = gsap.to(proxy, {
        p: finalPos,
        duration: duration / 1000,
        ease: ease,
        onUpdate: () => {
          posRef.current = proxy.p;
          renderSlotsAt(proxy.p);
        },
        onComplete: () => {
          posRef.current = ((finalPos % n) + n) % n;
          focusRef.current = posRef.current;
          setActive(posRef.current);
          onChange?.(posRef.current, data[posRef.current]);
          renderSlotsAt(posRef.current);
        }
      });

      if (cleanTarget !== focusRef.current) {
        focusRef.current = cleanTarget;
        setActive(cleanTarget);
        soundHaptics.tick(170, 0.01);
        onChange?.(cleanTarget, data[cleanTarget]);
      }
    },
    [data, duration, ease, onChange, renderSlotsAt]
  );

  const setFocus = useCallback(
    (idx, animate = true) => {
      tweenTo(idx, animate);
    },
    [tweenTo]
  );

  const navigateBy = useCallback(
    step => {
      const n = data.length;
      if (!n) return;
      const next = ((focusRef.current + step) % n + n) % n;
      tweenTo(next, true);
    },
    [data.length, tweenTo]
  );

  useImperativeHandle(
    ref,
    () => ({
      setFocus,
      navigateBy,
      getActive: () => focusRef.current
    }),
    [setFocus, navigateBy]
  );

  useEffect(() => {
    tweenRef.current?.kill();
    posRef.current = 0;
    focusRef.current = 0;
    setActive(0);
    renderSlotsAt(0);
  }, [data, renderSlotsAt]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro = new ResizeObserver(entries => {
      const w = entries[0].contentRect.width;
      const needed = cardWidth + Math.abs(spread) * 1.6 + 20;
      scaleRef.current = clamp(w / needed, 0.5, 1);
      renderSlotsAt(posRef.current);
    });
    ro.observe(root);
    return () => ro.disconnect();
  }, [cardWidth, spread, renderSlotsAt]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const onWheel = e => {
      if (data.length < 2) return;
      e.preventDefault();
      if (wheelLockRef.current) return;

      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      wheelDeltaRef.current += raw;

      if (Math.abs(wheelDeltaRef.current) > 30) {
        const step = wheelDeltaRef.current > 0 ? 1 : -1;
        wheelDeltaRef.current = 0;
        wheelLockRef.current = true;
        navigateBy(step);

        if (wheelTimeoutRef.current) clearTimeout(wheelTimeoutRef.current);
        wheelTimeoutRef.current = setTimeout(() => {
          wheelLockRef.current = false;
        }, 300);
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      if (wheelTimeoutRef.current) clearTimeout(wheelTimeoutRef.current);
    };
  }, [data.length, navigateBy]);

  const onPointerDown = useCallback(
    e => {
      if (data.length < 2) return;
      tweenRef.current?.kill();
      dragRef.current = {
        x: e.clientX,
        startPos: posRef.current,
        lastX: e.clientX,
        lastT: performance.now(),
        v: 0,
        moved: false,
        id: e.pointerId
      };
    },
    [data.length]
  );

  const onPointerMove = useCallback(
    e => {
      const drag = dragRef.current;
      if (!drag) return;
      const stepPx = Math.max(cardWidth * 0.7 * scaleRef.current, 60);
      const dx = e.clientX - drag.x;

      if (!drag.moved && Math.abs(dx) > 6) {
        drag.moved = true;
        try {
          rootRef.current?.setPointerCapture(drag.id);
        } catch {}
      }
      if (!drag.moved) return;

      const now = performance.now();
      const dt = Math.max(now - drag.lastT, 1);
      drag.v = (e.clientX - drag.lastX) / dt;
      drag.lastX = e.clientX;
      drag.lastT = now;

      posRef.current = drag.startPos - dx / stepPx;
      renderSlotsAt(posRef.current);
    },
    [cardWidth, renderSlotsAt]
  );

  const onPointerEnd = useCallback(() => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved) return;

    let targetOffset = 0;
    if (Math.abs(drag.v) > 0.35) {
      targetOffset = drag.v > 0 ? -1 : 1;
    } else {
      targetOffset = clamp(Math.round(posRef.current - drag.startPos), -1, 1);
    }

    const nextIndex = Math.round(drag.startPos + targetOffset);
    tweenTo(nextIndex, true);
  }, [tweenTo]);

  const onKeyDown = useCallback(
    e => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateBy(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateBy(1);
      }
    },
    [navigateBy]
  );

  const onSlotClick = useCallback(
    (slotOffset) => {
      if (dragRef.current?.moved) return;
      if (slotOffset === 0) {
        const activeItem = data[focusRef.current];
        if (activeItem) onCardActiveClick?.(activeItem, focusRef.current);
      } else {
        navigateBy(slotOffset);
      }
    },
    [data, navigateBy, onCardActiveClick]
  );

  const tintColor = theme === 'dark' ? '#0D0F12' : theme === 'paprika' ? '#932817' : '#f7f7f8';
  const base = Math.floor(posRef.current);

  return (
    <div
      ref={rootRef}
      className={`depth-carousel depth-carousel--${theme} ${className}`.trim()}
      style={{ '--dc-perspective': `${perspective}px` }}
      role="group"
      aria-roledescription="carousel"
      aria-label="Daily Principles Carousel"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      <div className="depth-carousel__stage" ref={stageRef}>
        {SLOTS.map((k, slotIdx) => {
          if (!count) return null;
          const itemIdx = ((base + k) % count + count) % count;
          const item = data[itemIdx];
          if (!item) return null;

          const isActive = k === 0 && Math.abs(posRef.current - Math.round(posRef.current)) < 0.25;

          return (
            <div
              key={slotIdx}
              className={`depth-carousel__card ${isActive ? 'depth-carousel__card--active' : ''}`}
              ref={el => (slotEls.current[slotIdx] = el)}
              style={{ width: cardWidth, height: cardHeight, borderRadius: radius }}
              aria-roledescription="slide"
              aria-hidden={!isActive}
              onClick={() => onSlotClick(k)}
            >
              {renderCard ? (
                renderCard(item, itemIdx, isActive)
              ) : item.image ? (
                <img className="depth-carousel__img" src={item.image} alt={item.alt || ''} draggable={false} />
              ) : null}

              {/* Depth fade overlay */}
              <span
                className="depth-carousel__tint"
                ref={el => (overlayEls.current[slotIdx] = el)}
                style={{ background: tintColor }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});

export default DepthCarousel;
