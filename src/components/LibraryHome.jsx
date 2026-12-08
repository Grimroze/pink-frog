import React from 'react';
import { Sun, Moon, Flame, Volume2, VolumeX } from 'lucide-react';
import { soundHaptics } from '../utils/audioHaptics';

export default function LibraryHome({
  onSelectBook,
  theme = 'dark',
  onToggleTheme,
  soundEnabled,
  onToggleSound
}) {
  const isDark = theme === 'dark';
  const isPaprika = theme === 'paprika';

  const BOOKS = [
    {
      id: 'stoic',
      glyph: 'Ω',
      title: 'THE DAILY STOIC',
      author: 'SENECA • EPICTETUS • MARCUS AURELIUS',
      period: 'CHRONOLOGICAL COMPENDIUM',
      desc: 'Three eternal Stoic disciplines: Perception, Action, and Will across an entire year of daily contemplation.',
      active: true
    },
    {
      id: 'meditations',
      glyph: 'XII',
      title: 'MEDITATIONS',
      author: 'MARCUS AURELIUS ANTONINUS',
      period: 'DANUBE FRONTIER (161–180 AD)',
      desc: 'The deeply private wartime journals of the Roman Emperor, written to himself in military camps under fire.',
      active: true
    },
    {
      id: 'enchiridion',
      glyph: 'Ξ',
      title: 'THE HANDBOOK',
      author: 'EPICTETUS',
      period: 'NICOPOLIS, GREECE (~108 AD)',
      desc: 'The concentrated tactical manual of moral freedom, recorded by Arrian from the lectures of the freed slave.',
      active: true
    },
    {
      id: 'seneca',
      glyph: 'Σ',
      title: 'LETTERS FROM A STOIC',
      author: 'LUCIUS ANNAEUS SENECA',
      period: 'ROME & CAMPANIA (62–65 AD)',
      desc: 'Intimate philosophical epistles on friendship, time, mortality, and tranquility addressed to Lucilius.',
      active: true
    },
    {
      id: 'tao',
      glyph: '☯',
      title: 'TAO TE CHING',
      author: 'LAO TZU (LAOZI)',
      period: 'CHUNQIU ERA (~6TH C. BC)',
      desc: 'The ancient water-like doctrine of the Way and Virtue: effortless action (wu wei), harmony, and deep silence.',
      active: true
    },
    {
      id: 'dhammapada',
      glyph: '☸',
      title: 'THE DHAMMAPADA',
      author: 'THE BUDDHA',
      period: 'ANCIENT INDIA (~5TH C. BC)',
      desc: 'The path of dharma: mastery of mind, heedfulness, ethical purity, and supreme spiritual liberation.',
      active: true
    },
    {
      id: 'artofwar',
      glyph: '⚔',
      title: 'THE ART OF WAR',
      author: 'SUN TZU (SUNZI)',
      period: 'ANCIENT CHINA (~5TH C. BC)',
      desc: 'The supreme art of strategy: victory without conflict, tactical deception, timing, terrain, and psychological discipline.',
      active: true
    },
    {
      id: 'prophet',
      glyph: '🕊',
      title: 'THE PROPHET',
      author: 'KAHLIL GIBRAN',
      period: 'EARLY 20TH C. (1923)',
      desc: 'Poetic spiritual meditations on love, freedom, sorrow, work, and the infinite human soul.',
      active: true
    },
    {
      id: 'geeta',
      glyph: 'ॐ',
      title: 'श्रीमद्भगवद्गीता',
      author: 'भगवान श्रीकृष्ण • महर्षि वेदव्यास',
      period: 'कुरुक्षेत्र (~३००० ई० पू०)',
      desc: 'The supreme song of God: the eternal dialogue on Dharma, Nishkama Karma, Bhakti, and spiritual liberation on the sacred battlefield.',
      active: true,
      isDevanagari: true
    }
  ];

  const handleCardMouseMove = (e) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const rx = -(y / (rect.height / 2)) * 4.5;
    const ry = (x / (rect.width / 2)) * 5;
    el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
  };

  const handleCardMouseLeave = (e) => {
    e.currentTarget.style.transform = '';
  };

  return (
    <div 
      className={`min-h-[100dvh] w-full flex flex-col justify-between transition-colors duration-300 select-none overflow-x-hidden ${
        isDark 
          ? 'midnight-slate-bg text-[#EDE7DD]' 
          : isPaprika
            ? 'bg-[#932817] text-[#fffdfa]'
            : 'bg-[#f7f7f8] text-[#09090b]'
      }`}
    >
      {/* Top Header */}
      <header className="w-full px-5 sm:px-10 py-4 flex items-center justify-between flex-shrink-0 z-30">
        <div className="flex items-center gap-3">
          <span 
            className={`text-2xl sm:text-3xl font-serif font-bold leading-none cursor-default ${
              isDark ? 'text-[#CFA861] drop-shadow-[0_0_12px_rgba(207,168,97,0.22)]' : isPaprika ? 'text-[#fffdfa]' : 'text-zinc-900'
            }`}
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            Ω
          </span>
          <div className="hidden sm:flex flex-col">
            <span className={`text-[10px] font-mono tracking-[0.25em] uppercase font-bold ${
              isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#fffdfa]' : 'text-zinc-800'
            }`}>
              STOA ARCHIVE
            </span>
            <span className={`text-[9px] font-mono tracking-widest uppercase ${
              isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#fffdfa]/60' : 'text-zinc-400'
            }`}>
              2,591 SACRED ENTRIES
            </span>
          </div>
        </div>

        {/* Simple & Clean Center Tagline */}
        <div className="hidden md:flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] uppercase">
          <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#CFA861]' : isPaprika ? 'bg-[#fffdfa]' : 'bg-zinc-600'}`} />
          <span className={isDark ? 'text-[#9B958C] font-medium' : isPaprika ? 'text-[#fffdfa]/80' : 'text-zinc-600'}>
            PHILOSOPHICAL ARCHIVE
          </span>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-3">
          {/* Sound Toggle */}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label="Toggle sound"
            className={`cursor-target p-1.5 rounded-lg transition-colors ${
              soundEnabled
                ? isDark ? 'text-[#EDE7DD] hover:text-[#CFA861]' : isPaprika ? 'text-[#fffdfa]' : 'text-zinc-700 hover:text-black'
                : isDark ? 'text-[#9B958C]/50 hover:text-[#EDE7DD]' : isPaprika ? 'text-[#fffdfa]/40' : 'text-zinc-400'
            }`}
            data-cursor-label={soundEnabled ? 'MUTE' : 'UNMUTE'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 stroke-[2.25]" /> : <VolumeX className="w-4 h-4 stroke-[2.25]" />}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className={`cursor-target p-1.5 rounded-lg transition-colors ${
              isDark 
                ? 'text-[#CFA861] hover:text-[#EDE7DD]' 
                : isPaprika 
                  ? 'text-[#fffdfa]/85 hover:text-white' 
                  : 'text-zinc-500 hover:text-black'
            }`}
            data-cursor-label="THEME"
          >
            {theme === 'dark' ? (
              <Moon className="w-4 h-4 stroke-[2.25] text-[#CFA861]" />
            ) : theme === 'light' ? (
              <Sun className="w-4 h-4 stroke-[2.25] text-zinc-800" />
            ) : (
              <Flame className="w-4 h-4 stroke-[2.25] text-[#fffdfa]" />
            )}
          </button>
        </div>
      </header>

      {/* Main Spacious & Scrollable Grid */}
      <main className="flex-1 flex flex-col items-center justify-start px-4 sm:px-8 pt-4 sm:pt-6 pb-16 sm:pb-24 relative z-10 w-full">
        <div className="w-full max-w-6xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 items-stretch">
          {BOOKS.map((book) => {
            return (
              <div
                key={book.id}
                onClick={() => {
                  soundHaptics.snap(true);
                  onSelectBook(book.id);
                }}
                onMouseEnter={() => {
                  soundHaptics.tick(220, 0.01);
                }}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                data-cursor-label={book.title}
                data-cursor-surface={!isDark ? 'light' : undefined}
                className={`cursor-target group relative flex flex-col justify-between p-6 sm:p-7 rounded-2xl border transition-[transform,shadow,border-color] duration-200 cursor-pointer overflow-hidden ${
                  isDark
                    ? 'midnight-slate-card border-[#2A2E37] hover:border-[#CFA861]/55 text-[#EDE7DD]'
                    : isPaprika
                      ? 'bg-[#fcfbf7] border-white/40 hover:border-white text-[#191512] shadow-2xl hover:shadow-2xl'
                      : 'bg-[#ffffff] border-black/10 hover:border-black/30 text-zinc-900 shadow-xl'
                }`}
                style={{
                  minHeight: '330px'
                }}
              >
                {/* Subtle tactile micro grid */}
                <div 
                  className="absolute inset-0 pointer-events-none opacity-[0.045] bg-repeat"
                  style={{
                    backgroundImage: `radial-gradient(circle at 50% 50%, ${isDark ? '#EDE7DD' : isPaprika ? '#932817' : '#000000'} 1px, transparent 1px)`,
                    backgroundSize: '16px 16px'
                  }}
                />

                {/* Architectural hairline corner marks */}
                <div className={`absolute top-3.5 left-3.5 w-2.5 h-2.5 border-t border-l pointer-events-none transition-colors ${
                  isDark ? 'border-[#353A45] group-hover:border-[#CFA861]/70' : isPaprika ? 'border-[#932817]/30 group-hover:border-[#932817]' : 'border-black/20 group-hover:border-black/50'
                }`} />
                <div className={`absolute top-3.5 right-3.5 w-2.5 h-2.5 border-t border-r pointer-events-none transition-colors ${
                  isDark ? 'border-[#353A45] group-hover:border-[#CFA861]/70' : isPaprika ? 'border-[#932817]/30 group-hover:border-[#932817]' : 'border-black/20 group-hover:border-black/50'
                }`} />
                <div className={`absolute bottom-3.5 left-3.5 w-2.5 h-2.5 border-b border-l pointer-events-none transition-colors ${
                  isDark ? 'border-[#353A45] group-hover:border-[#CFA861]/70' : isPaprika ? 'border-[#932817]/30 group-hover:border-[#932817]' : 'border-black/20 group-hover:border-black/50'
                }`} />
                <div className={`absolute bottom-3.5 right-3.5 w-2.5 h-2.5 border-b border-r pointer-events-none transition-colors ${
                  isDark ? 'border-[#353A45] group-hover:border-[#CFA861]/70' : isPaprika ? 'border-[#932817]/30 group-hover:border-[#932817]' : 'border-black/20 group-hover:border-black/50'
                }`} />

                {/* Top Subtle Era / Period */}
                <div className="relative z-10 flex items-center justify-between text-[9.5px] font-mono tracking-[0.2em] uppercase">
                  <span className={`truncate ${isDark ? 'text-[#CFA861]/90 font-semibold' : isPaprika ? 'text-[#932817]/75 font-semibold' : 'text-zinc-500'}`}>
                    {book.period}
                  </span>
                </div>

                {/* Center Monolithic Icon, Title & Philosophy */}
                <div className="relative z-10 my-auto py-4 flex flex-col items-center text-center">
                  <div 
                    className={`text-3xl sm:text-4xl font-serif font-bold mb-2.5 select-none transition-transform duration-300 group-hover:scale-110 ${
                      book.id === 'geeta' 
                        ? (isDark ? 'text-[#CFA861] drop-shadow-[0_0_12px_rgba(207,168,97,0.28)]' : isPaprika ? 'text-[#fffdfa]' : 'text-amber-700')
                        : (isDark ? 'text-[#EDE7DD] drop-shadow-[0_0_10px_rgba(207,168,97,0.12)]' : isPaprika ? 'text-[#932817]' : 'text-zinc-900')
                    }`}
                    style={{ fontFamily: book.isDevanagari ? "'Noto Serif Devanagari', serif" : "'Cinzel', serif" }}
                  >
                    {book.glyph}
                  </div>

                  <h3 
                    className={`text-base sm:text-lg font-bold ${book.isDevanagari ? 'tracking-[0.02em] font-serif' : 'tracking-[0.06em] uppercase'} ${
                      isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-950'
                    }`}
                    style={{ fontFamily: book.isDevanagari ? "'Noto Serif Devanagari', serif" : "'Cinzel', serif" }}
                  >
                    {book.title}
                  </h3>

                  <p className={`text-[9.5px] sm:text-[10px] font-mono tracking-wider uppercase mt-1 ${
                    book.isDevanagari ? 'font-serif text-[11px]' : ''
                  } ${
                    isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-600'
                  }`}>
                    {book.author}
                  </p>

                  <div className={`w-7 h-[1px] my-3 ${
                    isDark ? 'bg-[#2D323B] group-hover:bg-[#CFA861]/60' : isPaprika ? 'bg-[#932817]/25 group-hover:bg-[#932817]' : 'bg-zinc-300 group-hover:bg-zinc-500'
                  }`} />

                  <p className={`text-[11.5px] sm:text-xs leading-relaxed font-sans line-clamp-3 px-1.5 ${
                    isDark ? 'text-[#C8C2B8]' : isPaprika ? 'text-[#4a4037]' : 'text-zinc-600'
                  }`}>
                    {book.desc}
                  </p>
                </div>

                {/* Minimalist Bottom Indicator Accent */}
                <div className={`relative z-10 pt-2 flex items-center justify-center`}>
                  <div className={`w-1 h-1 rounded-full transition-all duration-300 group-hover:scale-150 ${
                    isDark ? 'bg-[#353A45] group-hover:bg-[#CFA861]' : isPaprika ? 'bg-[#932817]/25 group-hover:bg-[#932817]' : 'bg-zinc-300 group-hover:bg-zinc-800'
                  }`} />
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Bottom Coordinates & Shortcut Bar */}
      <footer className={`w-full px-5 sm:px-10 py-5 flex items-center justify-between text-[10px] font-mono tracking-widest uppercase flex-shrink-0 z-30 mt-auto ${
        isDark ? 'text-[#9B958C]/75' : 'opacity-75'
      }`}>
        <div className="flex items-center gap-2">
          <span>LAT 41°53'36"N</span>
          <span>•</span>
          <span>LON 12°29'53"E (ROME)</span>
        </div>

        <div className="hidden sm:flex items-center gap-4">
          <span>[ T ] THEME</span>
          <span>•</span>
          <span>[ M ] AUDIO</span>
          <span>•</span>
          <span>[ HOVER ] TARGET LOCK</span>
        </div>
      </footer>
    </div>
  );
}
