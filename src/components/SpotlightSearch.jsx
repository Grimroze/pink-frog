import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Search, X, CornerDownLeft, Sparkles } from 'lucide-react';
import { soundHaptics } from '../utils/audioHaptics';

export default function SpotlightSearch({
  isOpen,
  onClose,
  items = [],
  onSelectItem,
  theme = 'dark'
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const isDark = theme === 'dark';
  const isPaprika = theme === 'paprika';

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
      soundHaptics.tick(220, 0.015);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    if (!query.trim()) {
      // Suggest top/curated principles when empty
      return items.slice(0, 8);
    }
    const q = query.toLowerCase().trim();
    const isNum = !isNaN(Number(q));
    const targetNum = isNum ? parseInt(q, 10) : null;

    return items
      .filter(item => {
        if (targetNum !== null && item.num === targetNum) return true;
        if (String(item.num).includes(q)) return true;
        if (item.title?.toLowerCase().includes(q)) return true;
        if (item.author?.toLowerCase().includes(q)) return true;
        if (item.quote?.toLowerCase().includes(q)) return true;
        if (item.discipline?.toLowerCase().includes(q)) return true;
        if (item.theme?.toLowerCase().includes(q)) return true;
        if (item.takeaway?.toLowerCase().includes(q)) return true;
        return false;
      })
      .slice(0, 15);
  }, [query, items]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  const handleKeyDown = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => {
        const next = Math.min(results.length - 1, prev + 1);
        soundHaptics.tick(160, 0.008);
        return next;
      });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => {
        const next = Math.max(0, prev - 1);
        soundHaptics.tick(180, 0.008);
        return next;
      });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (results[selectedIndex]) {
        soundHaptics.snap(true);
        onSelectItem(results[selectedIndex]);
        onClose();
      }
    }
  };

  useEffect(() => {
    const activeEl = listRef.current?.children[selectedIndex];
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 backdrop-blur-sm select-none ${
        isDark ? 'bg-[#0B0C0E]/75' : 'bg-black/60'
      }`}
      onClick={onClose}
    >
      <div
        data-cursor-surface={!isDark ? 'light' : undefined}
        className={`w-full max-w-xl rounded-xl border shadow-2xl overflow-hidden transition-all duration-200 animate-fade-in ${
          isDark
            ? 'midnight-slate-card border-[#2D323B] text-[#EDE7DD] shadow-[0_24px_60px_rgba(0,0,0,0.85)]'
            : isPaprika
              ? 'bg-[#fcfbf7] border-[#932817]/25 text-[#191512] shadow-2xl'
              : 'bg-[#ffffff] border-black/10 text-zinc-900 shadow-xl'
        }`}
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div
          className={`flex items-center gap-3 px-4 py-3.5 border-b ${
            isDark 
              ? 'border-[#2A2E37] bg-[#15171B]' 
              : isPaprika 
                ? 'border-[#932817]/15 bg-[#f6f2e9]' 
                : 'border-black/5 bg-[#fafafa]'
          }`}
        >
          <Search className={`w-4 h-4 stroke-[2.25] ${isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-zinc-500'}`} />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search 366 principles, keywords, or type day number (e.g. 42)..."
            className={`flex-1 bg-transparent text-sm font-sans outline-none ${
              isDark ? 'text-[#EDE7DD] placeholder:text-[#9B958C]/60' : isPaprika ? 'text-[#191512] placeholder:text-[#8c8073]' : 'text-zinc-900 placeholder:text-zinc-400'
            }`}
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className={`p-1 transition-colors ${
                isDark ? 'text-[#9B958C] hover:text-[#EDE7DD]' : isPaprika ? 'text-[#8c8073] hover:text-[#932817]' : 'text-zinc-400 hover:text-zinc-600'
              }`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                isDark 
                  ? 'bg-[#22262D] border-[#2D323B] text-[#9B958C]' 
                  : isPaprika 
                    ? 'bg-[#ede6d8] border-[#932817]/30 text-[#932817]' 
                    : 'bg-zinc-100 border-zinc-200 text-zinc-500'
              }`}
            >
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div ref={listRef} className="max-h-[380px] overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {results.length === 0 ? (
            <div className="py-10 text-center">
              <p className={`text-xs font-mono uppercase tracking-widest ${
                isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#8c8073]' : 'text-zinc-400'
              }`}>
                NO MEDITATIONS FOUND
              </p>
              <p className={`text-[11px] mt-1 ${isDark ? 'text-[#9B958C]/75' : isPaprika ? 'text-[#9c9083]' : 'text-zinc-500'}`}>
                Try another keyword like “control”, “fear”, or day number.
              </p>
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    soundHaptics.snap(true);
                    onSelectItem(item);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-start justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                    isSelected
                      ? isDark
                        ? 'bg-[#252931] text-[#EDE7DD]'
                        : isPaprika
                          ? 'bg-[#efe8dc] text-[#191512]'
                          : 'bg-zinc-100 text-black'
                      : isDark
                        ? 'hover:bg-[#1F2329] text-[#D4CEC4]'
                        : isPaprika
                          ? 'hover:bg-[#f6f2e9] text-[#38312b]'
                          : 'hover:bg-zinc-50 text-zinc-700'
                  }`}
                >
                  <div className="flex flex-col gap-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-semibold tracking-wider uppercase ${
                        isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-zinc-500'
                      }`}>
                        {item.id?.startsWith('geeta')
                          ? `गीता • अ० ${item.chapter} • श्लो० ${item.shlokaDevanagari || item.section}`
                          : item.id?.startsWith('prophet')
                            ? `DISCOURSE ${item.sectionRoman}`
                            : item.id?.startsWith('artofwar')
                            ? `CH. ${item.bookRoman?.replace('CH. ', '')} • §${item.sectionRoman}`
                            : item.id?.startsWith('dhammapada')
                              ? `VERSE ${item.sectionRoman}`
                            : item.id?.startsWith('tao')
                              ? `CH. ${item.sectionRoman}`
                              : item.id?.startsWith('seneca')
                                ? `LETTER ${item.sectionRoman}`
                              : item.id?.startsWith('enchiridion') 
                                ? `§${item.sectionRoman}` 
                                : item.bookRoman 
                                  ? `${item.bookRoman} • §${item.sectionRoman}` 
                                  : `NO. ${String(item.num).padStart(3, '0')}`}
                      </span>
                      <span className={isDark ? 'text-[#353A45]' : isPaprika ? 'text-[#932817]/30' : 'text-zinc-300'}>•</span>
                      <span className={`text-[10px] font-mono uppercase ${
                        isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-500'
                      }`}>
                        {item.author}
                      </span>
                    </div>

                    <h5 className="text-xs font-semibold tracking-wide font-sans truncate">
                      {item.title}
                    </h5>

                    <p className={`text-[11px] font-serif italic truncate ${
                      isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#5a5047]' : 'text-zinc-600'
                    }`}>
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0 pt-1">
                    <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded ${
                      isDark 
                        ? 'bg-[#15171B] text-[#CFA861] border border-[#2D323B] font-semibold' 
                        : isPaprika 
                          ? 'bg-[#e5ded0] text-[#932817] font-semibold' 
                          : 'bg-zinc-200/80 text-zinc-600'
                    }`}>
                      {item.theme || 'STRENGTH'}
                    </span>
                    {isSelected && (
                      <CornerDownLeft className={`w-3.5 h-3.5 ${
                        isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-zinc-400'
                      }`} />
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div
          className={`flex items-center justify-between px-4 py-2 border-t text-[10px] font-mono ${
            isDark 
              ? 'border-[#2A2E37] bg-[#15171B] text-[#9B958C]' 
              : isPaprika 
                ? 'border-[#932817]/15 bg-[#f6f2e9] text-[#7a7065]' 
                : 'border-black/5 bg-[#fafafa] text-zinc-400'
          }`}
        >
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Jump to card</span>
          </div>
          <span>366 Meditations Indexed</span>
        </div>
      </div>
    </div>
  );
}
