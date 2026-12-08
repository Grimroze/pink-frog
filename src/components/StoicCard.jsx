import React, { useRef } from 'react';
import { BookOpen } from 'lucide-react';
import GlideSelect from './GlideSelect';
import { soundHaptics } from '../utils/audioHaptics';
import { SAVE_OPTIONS } from '../data/constants';

const StoicCard = ({ 
  item, 
  isActive, 
  onClickRead, 
  savedStatus = '', 
  onSaveChange, 
  theme = 'dark' 
}) => {
  const isDark = theme === 'dark';
  const isPaprika = theme === 'paprika';
  const cardRef = useRef(null);
  const touchStartY = useRef(null);

  const handleMouseMove = (e) => {
    if (!isActive || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rx = -(y / (rect.height / 2)) * 3;
    const ry = (x / (rect.width / 2)) * 3.5;
    cardRef.current.style.transform = `perspective(800px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = '';
  };

  const handleTouchStart = (e) => {
    if (!isActive) return;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (!isActive || touchStartY.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartY.current - touchEndY;
    // Swipe up opens the reader directly
    if (deltaY > 55) {
      soundHaptics.snap(true);
      onClickRead?.(item);
    }
    touchStartY.current = null;
  };

  return (
    <div 
      ref={cardRef}
      data-cursor-surface={!isDark ? 'light' : undefined}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`relative w-full h-full flex flex-col justify-between p-6 sm:p-7 select-none overflow-hidden transition-[transform,colors] duration-200 ${
        isDark 
          ? 'midnight-slate-card text-[#EDE7DD]' 
          : isPaprika
            ? 'bg-[#fcfbf7] text-[#191512]'
            : 'bg-[#ffffff] text-[#09090b]'
      }`}
    >
      {/* Subtle tactile micro grid */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.045] bg-repeat"
        style={{
          backgroundImage: `radial-gradient(circle at 50% 50%, ${isDark ? '#EDE7DD' : isPaprika ? '#932817' : '#000000'} 1px, transparent 1px)`,
          backgroundSize: '18px 18px'
        }}
      />

      {/* Architectural corner marks */}
      <div className={`absolute top-3.5 left-3.5 w-2 h-2 border-t border-l pointer-events-none ${isDark ? 'border-[#353A45]' : isPaprika ? 'border-[#932817]/30' : 'border-black/20'}`} />
      <div className={`absolute top-3.5 right-3.5 w-2 h-2 border-t border-r pointer-events-none ${isDark ? 'border-[#353A45]' : isPaprika ? 'border-[#932817]/30' : 'border-black/20'}`} />
      <div className={`absolute bottom-3.5 left-3.5 w-2 h-2 border-b border-l pointer-events-none ${isDark ? 'border-[#353A45]' : isPaprika ? 'border-[#932817]/30' : 'border-black/20'}`} />
      <div className={`absolute bottom-3.5 right-3.5 w-2 h-2 border-b border-r pointer-events-none ${isDark ? 'border-[#353A45]' : isPaprika ? 'border-[#932817]/30' : 'border-black/20'}`} />

      {/* Top Metadata Header (No dates) */}
      <div className="relative z-10 flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px] tracking-[0.22em] uppercase font-mono">
          <span className={isDark ? 'text-[#CFA861] font-semibold' : isPaprika ? 'text-[#932817] font-bold' : 'text-zinc-700 font-semibold'}>
            {item.id?.startsWith('geeta')
              ? `गीता • अध्याय ${item.chapter} • श्लोक ${item.shlokaDevanagari || item.section}`
              : item.id?.startsWith('prophet')
                ? `THE PROPHET • §${item.sectionRoman}`
                : item.id?.startsWith('artofwar')
                  ? `ART OF WAR • CH. ${item.bookRoman?.replace('CH. ', '')} • §${item.sectionRoman}`
                : item.id?.startsWith('dhammapada')
                  ? `DHAMMAPADA • VERSE ${item.sectionRoman}`
                : item.id?.startsWith('tao')
                  ? `TAO TE CHING • CH. ${item.sectionRoman}`
                  : item.id?.startsWith('seneca')
                    ? `EPISTULAE • LETTER ${item.sectionRoman}`
                  : item.id?.startsWith('enchiridion') 
                    ? `ENCHIRIDION • §${item.sectionRoman}` 
                    : item.bookRoman 
                      ? `${item.bookRoman} • §${item.sectionRoman}` 
                      : `NO. ${String(item.num).padStart(3, '0')}`}
          </span>
          <span className={`font-mono tracking-widest text-[10px] uppercase ${isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-600'}`}>
            {item.theme || 'PRINCIPLE'}
          </span>
        </div>
        <p className={`text-[10px] tracking-[0.25em] uppercase font-medium ${isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#932817]/90 font-bold' : 'text-zinc-600'}`}>
          {item.discipline}
        </p>
      </div>

      {/* Center: Title & Ancient Quote (Dedicated layout for Shrimad Bhagavad Gita) */}
      {item.id?.startsWith('geeta') ? (
        <div className="relative z-10 my-auto py-2 flex flex-col gap-2.5">
          {/* Sacred Speaker Badge */}
          <div className="flex items-center gap-1.5">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-serif font-medium tracking-wide ${
              isDark 
                ? 'bg-[#CFA861]/15 text-[#CFA861] border border-[#CFA861]/30 font-semibold' 
                : isPaprika
                  ? 'bg-[#932817]/10 text-[#932817] border border-[#932817]/20 font-bold'
                  : 'bg-amber-100 text-amber-900 border border-amber-200'
            }`}>
              <span>{item.speaker || 'श्रीभगवानुवाच'}</span>
            </span>
            <span className={`text-[11px] font-serif ${isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-500'}`}>
              {item.chapterTitle}
            </span>
          </div>

          {/* Sanskrit Shloka Couplet */}
          <blockquote 
            className={`text-sm sm:text-[15px] leading-relaxed whitespace-pre-line font-medium ${
              isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'
            }`}
            style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
          >
            {item.quote}
          </blockquote>

          {/* Subtle Golden/Warm Divider */}
          <div className={`w-10 h-[1px] my-0.5 ${
            isDark ? 'bg-[#CFA861]/40' : isPaprika ? 'bg-[#932817]/30' : 'bg-amber-700/30'
          }`} />

          {/* Hindi Bhavarth / Translation */}
          <p 
            className={`text-xs sm:text-[12.5px] leading-relaxed line-clamp-3 font-normal ${
              isDark ? 'text-[#D4CEC4]' : isPaprika ? 'text-[#4a4037]' : 'text-zinc-700'
            }`}
            style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
          >
            {item.translation}
          </p>

          <div className="flex items-center gap-2 pt-0.5 text-xs font-sans tracking-wide">
            <span className={`font-semibold uppercase tracking-wider text-[11px] ${isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'}`}>
              {item.author}
            </span>
            {item.source && (
              <>
                <span className={isDark ? 'text-[#353A45]' : isPaprika ? 'text-[#932817]/40' : 'text-zinc-300'}>•</span>
                <span className={`truncate text-[11px] ${isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-600'}`}>
                  {item.source}
                </span>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="relative z-10 my-auto py-2 flex flex-col gap-3">
          <h3 
            className={`text-lg sm:text-xl font-bold tracking-[0.07em] uppercase leading-snug line-clamp-2 ${
              isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'
            }`}
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {item.title}
          </h3>

          <div className={`w-8 h-[1px] ${isDark ? 'bg-[#2D323B]' : isPaprika ? 'bg-[#932817]/25' : 'bg-zinc-300'}`} />

          <blockquote 
            className={`text-sm sm:text-base leading-relaxed italic line-clamp-5 sm:line-clamp-6 font-normal ${
              isDark ? 'text-[#DED8CE]' : isPaprika ? 'text-[#2b2520]' : 'text-zinc-800'
            }`}
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            &ldquo;{item.quote}&rdquo;
          </blockquote>

          <div className="flex items-center gap-2 pt-1 text-xs font-sans tracking-wide">
            <span className={`font-semibold uppercase tracking-wider text-[11px] ${isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'}`}>
              {item.author}
            </span>
            {item.source && (
              <>
                <span className={isDark ? 'text-[#353A45]' : isPaprika ? 'text-[#932817]/40' : 'text-zinc-300'}>•</span>
                <span className={`truncate text-[11px] ${isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-600'}`}>
                  {item.source}
                </span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Bottom Footer Action Bar: GlideSelect Save on Left, Read on Right */}
      <div className={`relative z-20 pt-3 border-t flex items-center justify-between ${
        isDark ? 'border-[#2A2E37]' : isPaprika ? 'border-[#932817]/15' : 'border-black/5'
      }`}>
        <div className="flex items-center">
          <GlideSelect
            options={SAVE_OPTIONS}
            value={savedStatus}
            placeholder="Save"
            size="xs"
            radius={8}
            menuWidth={144}
            placement="top"
            align="left"
            disabled={!isActive}
            accentColor={isDark ? '#CFA861' : isPaprika ? '#932817' : '#09090b'}
            surfaceColor={isDark ? '#15171B' : isPaprika ? '#f2eee5' : '#f4f4f5'}
            highlightColor={isDark ? '#252931' : isPaprika ? '#e6dfd1' : '#e4e4e7'}
            textColor={isDark ? '#EDE7DD' : isPaprika ? '#221d19' : '#27272a'}
            onChange={(val) => {
              soundHaptics.tick(220, 0.012);
              onSaveChange?.(item.id, val);
            }}
          />
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            soundHaptics.snap(true);
            onClickRead?.(item);
          }}
          data-cursor-label="READ"
          className={`cursor-target inline-flex items-center justify-center gap-1 h-[22px] px-2.5 rounded-full text-[9px] font-mono uppercase tracking-wider transition-all ${
            isDark 
              ? 'text-[#CFA861] hover:text-[#131518] bg-[#22262D] hover:bg-[#CFA861] border border-[#2D323B] hover:border-[#CFA861] font-semibold active:scale-95' 
              : isPaprika
                ? 'text-[#932817] hover:text-[#781f11] bg-[#f2eee5] hover:bg-[#eae3d5] border border-[#932817]/30 active:scale-95'
                : 'text-zinc-600 hover:text-zinc-900 bg-zinc-100 hover:bg-zinc-200 border border-zinc-300/70 active:scale-95'
          }`}
        >
          <BookOpen className="w-2.5 h-2.5 opacity-60" />
          <span>Read</span>
        </button>
      </div>
    </div>
  );
};

export default StoicCard;
