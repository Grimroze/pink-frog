import React, { useEffect, useState, useRef } from 'react';
import { X, Copy, Check, ChevronLeft, ChevronRight, Volume2, VolumeX, Download, CheckCircle2 } from 'lucide-react';
import GlideSelect from './GlideSelect';
import { SAVE_OPTIONS } from '../data/constants';
import { exportCardAsImage } from '../utils/cardExporter';
import { soundHaptics } from '../utils/audioHaptics';

const ReadingDrawer = ({ 
  item, 
  isOpen, 
  onClose, 
  onNavigateNext, 
  onNavigatePrev, 
  savedStatus = '', 
  onSaveChange, 
  theme = 'dark' 
}) => {
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [fontSize, setFontSize] = useState('base'); // 'sm' | 'base' | 'lg'
  const [isRead, setIsRead] = useState(false);
  const contentRef = useRef(null);

  const isDark = theme === 'dark';
  const isPaprika = theme === 'paprika';

  // Read status from localStorage
  useEffect(() => {
    if (!item) return;
    try {
      const stored = localStorage.getItem('stoic_read_days');
      if (stored) {
        const set = JSON.parse(stored);
        setIsRead(Boolean(set[item.id]));
      }
    } catch {}
  }, [item]);

  // Cancel speech synthesis on unmount, close or item change
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [item, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigateNext?.();
      if (e.key === 'ArrowLeft') onNavigatePrev?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, onNavigateNext, onNavigatePrev]);

  if (!isOpen || !item) return null;

  const handleCopyQuote = () => {
    const textToCopy = `"${item.quote}"\n— ${item.author}${item.source ? `, ${item.source}` : ''}`;
    navigator.clipboard.writeText(textToCopy);
    soundHaptics.tick(240, 0.015);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = async () => {
    setIsExporting(true);
    soundHaptics.snap(true);
    const success = await exportCardAsImage(item, theme, 'story');
    setIsExporting(false);
    if (success) {
      setExported(true);
      setTimeout(() => setExported(false), 2000);
    }
  };

  const quote = (item.quote || '').trim();
  const rawReflection = (item.reflection || item.commentary || '').trim();
  const takeaway = (item.takeaway || '').trim();

  // Normalize strings for fuzzy identity comparison (ignore outer quotes, punctuation, case)
  const norm = (s) => (s || '').toLowerCase().replace(/^[“"'\s]+|[”"'\s.]+$/g, '').trim();

  // Distinct reflection check: true ONLY when reflection is genuinely distinct from quote
  const hasDistinctReflection = Boolean(
    rawReflection &&
    norm(rawReflection) !== norm(quote) &&
    !norm(quote).startsWith(norm(rawReflection))
  );

  // Distinct takeaway check: true ONLY when takeaway is not repeating quote or reflection
  const hasDistinctTakeaway = Boolean(
    takeaway &&
    norm(takeaway) !== norm(quote) &&
    (!hasDistinctReflection || norm(takeaway) !== norm(rawReflection))
  );

  // Clean split into readable paragraphs for reflection (plain computation, no hook)
  const paragraphs = (() => {
    if (!hasDistinctReflection) return [];
    if (rawReflection.includes('\n\n')) {
      return rawReflection.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    }
    if (rawReflection.length > 300) {
      return rawReflection.split(/(?<=[.!?])\s+(?=[A-Z“"])/g).reduce((acc, curr, idx) => {
        const pIdx = Math.floor(idx / 3);
        if (!acc[pIdx]) acc[pIdx] = [];
        acc[pIdx].push(curr);
        return acc;
      }, []).map(group => group.join(' '));
    }
    return [rawReflection];
  })();

  const wordCount = (hasDistinctReflection ? rawReflection.split(/\s+/).length : 0) + (quote.split(/\s+/).length || 20);
  const readMins = Math.max(1, Math.ceil(wordCount / 160));

  const handleToggleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      soundHaptics.tick(160, 0.01);
    } else {
      window.speechSynthesis.cancel();
      const speakParts = [];
      if (item.id?.startsWith('geeta')) {
        if (item.speaker) speakParts.push(`${item.speaker}.`);
        speakParts.push(quote);
        if (item.translation) speakParts.push(item.translation);
        if (item.reflection) speakParts.push(item.reflection);
      } else {
        speakParts.push(`${item.title}.`);
        speakParts.push(`${item.author ? `${item.author}: ` : ''}${quote}`);
        if (hasDistinctReflection) {
          speakParts.push(rawReflection);
        }
        if (hasDistinctTakeaway) {
          speakParts.push(`Takeaway: ${takeaway}`);
        }
      }
      const textToSpeak = speakParts.join(' ');
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      if (item.id?.startsWith('geeta')) {
        utterance.lang = 'hi-IN';
        try {
          const voices = window.speechSynthesis.getVoices();
          const hiVoice = voices.find(v => v.lang.startsWith('hi') || v.lang.includes('Hindi'));
          if (hiVoice) utterance.voice = hiVoice;
        } catch {}
      }
      utterance.rate = 0.92;
      utterance.pitch = 0.95;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
      soundHaptics.snap(true);
    }
  };

  const handleToggleRead = () => {
    const next = !isRead;
    setIsRead(next);
    soundHaptics.snap(next);
    try {
      const stored = localStorage.getItem('stoic_read_days');
      const map = stored ? JSON.parse(stored) : {};
      if (next) {
        map[item.id] = true;
      } else {
        delete map[item.id];
      }
      localStorage.setItem('stoic_read_days', JSON.stringify(map));
    } catch {}
  };

  const handleScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    if (max > 0) {
      setScrollProgress((el.scrollTop / max) * 100);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm animate-fade-in ${
      isDark ? 'bg-[#0B0C0E]/82' : isPaprika ? 'bg-black/75' : 'bg-black/40'
    }`}>
      {/* Click outside to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Reader Container */}
      <div 
        data-cursor-surface={!isDark ? 'light' : undefined}
        className={`relative z-10 w-full max-w-2xl max-h-[92vh] flex flex-col rounded-2xl shadow-2xl overflow-hidden transition-colors ${
          isDark 
            ? 'midnight-slate-card border border-[#2D323B] text-[#EDE7DD] shadow-[0_25px_70px_rgba(0,0,0,0.85)]' 
            : isPaprika
              ? 'bg-[#fcfbf7] border border-[#932817]/25 text-[#191512]'
              : 'bg-[#ffffff] border border-black/10 text-zinc-800'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hairline Reading Scroll Progress Bar */}
        <div 
          className="absolute top-0 left-0 h-[2px] z-30 transition-all duration-75 pointer-events-none"
          style={{
            width: `${scrollProgress}%`,
            backgroundColor: isDark ? '#CFA861' : isPaprika ? '#932817' : '#000000',
            opacity: scrollProgress > 0 ? 0.9 : 0
          }}
        />

        {/* Header Bar */}
        <div className={`flex items-center justify-between px-5 sm:px-6 py-3.5 border-b ${
          isDark 
            ? 'border-[#2A2E37] bg-[#15171B]' 
            : isPaprika
              ? 'border-[#932817]/15 bg-[#f6f2e9]'
              : 'border-black/5 bg-[#fafafa]'
        }`}>
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className={`text-xs font-mono tracking-widest uppercase font-semibold ${
              isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-zinc-700'
            }`}>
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
            <span className={isDark ? 'text-[#353A45]' : isPaprika ? 'text-[#932817]/30' : 'text-zinc-300'}>•</span>
            <span className={`text-[11px] font-mono tracking-wider uppercase truncate max-w-[120px] sm:max-w-[200px] ${
              isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-600'
            }`}>
              {item.theme}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
            {/* Audio Voice Narration */}
            <button
              type="button"
              onClick={handleToggleSpeak}
              title={isSpeaking ? 'Stop narration' : 'Listen to meditation'}
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                isSpeaking
                  ? isDark
                    ? 'bg-[#CFA861] text-[#131518]'
                    : isPaprika
                      ? 'bg-[#e5ded0] text-[#932817]'
                      : 'bg-zinc-200 text-black'
                  : isDark 
                    ? 'text-[#9B958C] hover:text-[#EDE7DD] hover:bg-[#252931]' 
                    : isPaprika
                      ? 'text-[#7a7065] hover:text-[#932817] hover:bg-[#ede6d8]'
                      : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
              }`}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4 stroke-[2]" /> : <Volume2 className="w-4 h-4 stroke-[2]" />}
            </button>

            {/* Export Wallpaper / Story Image */}
            <button
              type="button"
              onClick={handleExport}
              disabled={isExporting}
              title="Export card image / wallpaper"
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'text-[#9B958C] hover:text-[#EDE7DD] hover:bg-[#252931]' 
                  : isPaprika
                    ? 'text-[#7a7065] hover:text-[#932817] hover:bg-[#ede6d8]'
                    : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
              }`}
            >
              {exported ? <Check className="w-4 h-4 text-emerald-400 stroke-[2.5]" /> : <Download className="w-4 h-4 stroke-[2]" />}
            </button>

            {/* Copy Quote Button */}
            <button
              type="button"
              onClick={handleCopyQuote}
              title="Copy quote text"
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'text-[#9B958C] hover:text-[#EDE7DD] hover:bg-[#252931]' 
                  : isPaprika
                    ? 'text-[#7a7065] hover:text-[#932817] hover:bg-[#ede6d8]'
                    : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
              }`}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400 stroke-[2.5]" /> : <Copy className="w-4 h-4 stroke-[2]" />}
            </button>

            {/* Save Selector */}
            <div className="flex items-center ml-0.5">
              <GlideSelect
                options={SAVE_OPTIONS}
                value={savedStatus}
                placeholder="Save"
                size="xs"
                radius={8}
                menuWidth={144}
                placement="bottom"
                align="right"
                accentColor={isDark ? '#CFA861' : isPaprika ? '#932817' : '#09090b'}
                surfaceColor={isDark ? '#22262D' : isPaprika ? '#f2eee5' : '#f4f4f5'}
                highlightColor={isDark ? '#2D323B' : isPaprika ? '#e6dfd1' : '#e4e4e7'}
                textColor={isDark ? '#EDE7DD' : isPaprika ? '#221d19' : '#27272a'}
                onChange={(val) => {
                  soundHaptics.tick(220, 0.012);
                  onSaveChange?.(item.id, val);
                }}
              />
            </div>

            <div className={`w-[1px] h-4 mx-1 ${isDark ? 'bg-[#2D323B]' : isPaprika ? 'bg-[#932817]/20' : 'bg-zinc-200'}`} />

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              title="Close (Esc)"
              className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                isDark 
                  ? 'text-[#9B958C] hover:text-[#EDE7DD] hover:bg-[#252931]' 
                  : isPaprika
                    ? 'text-[#7a7065] hover:text-[#932817] hover:bg-[#ede6d8]'
                    : 'text-zinc-500 hover:text-black hover:bg-zinc-100'
              }`}
            >
              <X className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Scrollable Reading Content */}
        <div 
          ref={contentRef}
          onScroll={handleScroll}
          className="overflow-y-auto px-6 sm:px-10 py-7 space-y-6 custom-scrollbar"
        >
          {/* Top Meta: Discipline + Read Time */}
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.22em]">
            <span className={isDark ? 'text-[#CFA861] font-semibold' : isPaprika ? 'text-[#932817] font-bold' : 'text-zinc-400'}>
              {item.discipline}
            </span>
            <div className={`flex items-center gap-3 ${isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-500'}`}>
              <span>
                {!hasDistinctReflection 
                  ? (item.id?.startsWith('dhammapada') ? 'SACRED VERSE' : item.id?.startsWith('artofwar') ? 'TACTICAL MAXIM' : 'APHORISM')
                  : `${readMins} MIN READ`}
              </span>
              <div className={`flex items-center gap-1 border-l pl-3 ${isDark ? 'border-[#2D323B]' : isPaprika ? 'border-[#932817]/20' : 'border-zinc-300'}`}>
                <button
                  type="button"
                  onClick={() => setFontSize(prev => prev === 'lg' ? 'base' : prev === 'base' ? 'sm' : 'base')}
                  title="Toggle font size"
                  className={`${isDark ? 'hover:text-[#EDE7DD]' : isPaprika ? 'hover:text-[#932817]' : 'hover:text-black'} transition-colors uppercase tracking-widest text-[9px]`}
                >
                  Size: {fontSize.toUpperCase()}
                </button>
              </div>
            </div>
          </div>

          {/* Lesson Title */}
          <h2 
            className={`text-2xl sm:text-3xl font-bold tracking-wide uppercase leading-tight ${
              isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-950'
            }`}
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {item.title}
          </h2>

          {/* Adaptive Presentation: Dedicated Sacred Gita layout vs. Concise texts vs. Multi-Part Commentary */}
          {item.id?.startsWith('geeta') ? (
            /* Dedicated Sacred Bhagavad Gita Layout */
            <div className="space-y-6">
              {/* Sacred Speaker & Chapter Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-serif font-semibold tracking-wide ${
                  isDark 
                    ? 'bg-[#CFA861]/15 text-[#CFA861] border border-[#CFA861]/30' 
                    : isPaprika
                      ? 'bg-[#932817]/10 text-[#932817] border border-[#932817]/25 font-bold'
                      : 'bg-amber-100 text-amber-950 border border-amber-200'
                }`}>
                  <span>{item.speaker || 'श्रीभगवानुवाच'}</span>
                </span>
                <span className={`text-xs font-serif ${
                  isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-600'
                }`}>
                  {item.chapterTitle} • {item.chapterYoga}
                </span>
              </div>

              {/* Mool Sanskrit Shloka Box */}
              <div className={`relative p-6 sm:p-8 rounded-2xl border text-center transition-colors overflow-hidden ${
                isDark 
                  ? 'bg-[#15171B] border-[#CFA861]/25 text-[#EDE7DD]' 
                  : isPaprika
                    ? 'bg-[#f4efe5] border-[#932817]/30 text-[#191512]'
                    : 'bg-amber-50/50 border-amber-200/80 text-zinc-950'
              }`}>
                <blockquote 
                  className={`text-lg sm:text-xl md:text-2xl leading-relaxed whitespace-pre-line font-medium ${
                    isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'
                  }`}
                  style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
                >
                  {quote}
                </blockquote>
                <div className={`mt-4 pt-3 flex items-center justify-center gap-2 text-xs font-serif ${isDark ? 'text-[#9B958C]' : 'opacity-75'}`}>
                  <span>{item.source}</span>
                </div>
              </div>

              {/* Hindi Translation Section */}
              <div className={`p-5 sm:p-6 rounded-xl border ${
                isDark 
                  ? 'bg-[#171A1F] border-[#2A2E37]' 
                  : isPaprika
                    ? 'bg-[#f8f5ee] border-[#932817]/15'
                    : 'bg-[#fafafa] border-black/5'
              }`}>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#CFA861]' : isPaprika ? 'bg-[#932817]' : 'bg-amber-600'}`} />
                  <span className={`text-[10px] uppercase font-mono tracking-[0.25em] font-semibold ${
                    isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-amber-800'
                  }`}>
                    सरल हिन्दी अनुवाद (भावार्थ)
                  </span>
                </div>
                <p 
                  className={`leading-relaxed ${
                    fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg sm:text-xl' : 'text-base sm:text-[17px]'
                  } ${
                    isDark ? 'text-[#DED8CE]' : isPaprika ? 'text-[#2b2520]' : 'text-zinc-800'
                  }`}
                  style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
                >
                  {item.translation}
                </p>
              </div>

              {/* Swami Samarpanananda Saraswati's Vishesh Vivechan Commentary (if present) */}
              {item.reflection && (
                <div className={`p-6 sm:p-7 rounded-2xl border transition-colors mt-6 ${
                  isDark 
                    ? 'bg-[#16181D] border-[#CFA861]/20 text-[#EDE7DD]' 
                    : isPaprika
                      ? 'bg-[#f4efe5] border-[#932817]/25 text-[#191512]'
                      : 'bg-[#f6f5f0] border-amber-200 text-zinc-900'
                }`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#CFA861]' : isPaprika ? 'bg-[#932817]' : 'bg-amber-600'}`} />
                    <span className={`text-[10px] uppercase font-mono tracking-[0.22em] font-semibold ${
                      isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-amber-800'
                    }`}>
                      विशेष विवेचन • समर्पण-भाष्य
                    </span>
                  </div>
                  <div 
                    className={`space-y-3 leading-relaxed ${
                      fontSize === 'sm' ? 'text-sm' : fontSize === 'lg' ? 'text-lg' : 'text-[15.5px] sm:text-base'
                    } ${
                      isDark ? 'text-[#D4CEC4]' : isPaprika ? 'text-[#3d322a]' : 'text-zinc-800'
                    }`}
                    style={{ fontFamily: "'Noto Serif Devanagari', serif" }}
                  >
                    {item.reflection.split('\n\n').map((p, i) => (
                      <p key={i}>
                        {p}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : !hasDistinctReflection ? (
            /* Single Sacred Passage Presentation (Dhammapada, Art of War stratagems, concise aphorisms) */
            <div className="py-8 sm:py-12 flex flex-col items-center text-center max-w-xl mx-auto my-auto">
              <div className={`w-12 h-[1px] mb-8 ${isDark ? 'bg-[#2D323B]' : isPaprika ? 'bg-[#932817]/25' : 'bg-zinc-300'}`} />
              
              <blockquote 
                className={`text-xl sm:text-2xl leading-relaxed italic font-serif ${isDark ? 'text-[#EDE7DD]' : ''}`}
                style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
              >
                &ldquo;{quote}&rdquo;
              </blockquote>

              <div className="mt-8 flex flex-col items-center gap-1.5">
                <span className={`text-xs font-semibold uppercase tracking-widest ${
                  isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'
                }`}>
                  {item.author}
                </span>
                {item.source && (
                  <span className={`text-[11px] font-mono tracking-wider uppercase ${
                    isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#7a7065]' : 'text-zinc-500'
                  }`}>
                    {item.source}
                  </span>
                )}
              </div>

              <div className={`w-12 h-[1px] mt-8 ${isDark ? 'bg-[#2D323B]' : isPaprika ? 'bg-[#932817]/25' : 'bg-zinc-300'}`} />
            </div>
          ) : (
            /* Multi-part Structure (The Daily Stoic, The Prophet, Art of War with Commentary, Seneca, Tao) */
            <>
              {/* Primary Quote Box */}
              <div className={`relative p-6 rounded-xl border-l-2 my-5 ${
                isDark 
                  ? 'bg-[#15171B] border-[#CFA861] text-[#EDE7DD]' 
                  : isPaprika
                    ? 'bg-[#f4efe5] border-[#932817] text-[#191512]'
                    : 'bg-[#f5f5f7] border-zinc-900 text-zinc-900'
              }`}>
                <blockquote 
                  className="text-lg sm:text-xl leading-relaxed italic"
                  style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                >
                  &ldquo;{quote}&rdquo;
                </blockquote>
                <div className={`mt-4 pt-3 border-t flex items-center justify-between text-xs ${
                  isDark 
                    ? 'border-[#2A2E37] text-[#9B958C]' 
                    : isPaprika
                      ? 'border-[#932817]/15 text-[#7a7065]'
                      : 'border-black/5 text-zinc-500'
                }`}>
                  <span className={`font-semibold uppercase tracking-wider ${
                    isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-900'
                  }`}>
                    {item.author}
                  </span>
                  {item.source && <span className="font-mono text-[11px] opacity-75">{item.source}</span>}
                </div>
              </div>

              {/* Commentary / Discourse Paragraphs with Dynamic Font Size */}
              <div className={`space-y-4 leading-relaxed font-sans font-light ${
                fontSize === 'sm' ? 'text-sm leading-relaxed' : fontSize === 'lg' ? 'text-[18px] sm:text-[19px] leading-loose' : 'text-base sm:text-[17px] leading-relaxed'
              } ${
                isDark ? 'text-[#D4CEC4]' : isPaprika ? 'text-[#2b2520]' : 'text-zinc-800'
              }`}>
                {paragraphs.map((p, i) => (
                  <p key={i}>
                    {p}
                  </p>
                ))}
              </div>

              {/* Editorial Takeaway Presentation (Only rendered when genuinely distinct) */}
              {hasDistinctTakeaway && (
                <div className={`relative p-6 sm:p-7 rounded-2xl border transition-colors mt-8 overflow-hidden ${
                  isDark 
                    ? 'bg-[#171A1F] border-[#2D323B] text-[#EDE7DD]' 
                    : isPaprika
                      ? 'bg-[#f4efe5] border-[#932817]/25 text-[#191512]'
                      : 'bg-[#f5f5f7] border-black/10 text-zinc-900'
                }`}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`w-1.5 h-1.5 rounded-full ${isDark ? 'bg-[#CFA861]' : isPaprika ? 'bg-[#932817]' : 'bg-zinc-600'}`} />
                    <span className={`text-[10px] uppercase font-mono tracking-[0.25em] font-semibold ${
                      isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#932817]' : 'text-zinc-600'
                    }`}>
                      Takeaway
                    </span>
                  </div>
                  <p 
                    className={`text-base sm:text-lg leading-relaxed italic font-serif ${
                      isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#191512]' : 'text-zinc-950'
                    }`}
                    style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                  >
                    &ldquo;{takeaway}&rdquo;
                  </p>
                </div>
              )}
            </>
          )}

          {/* Mark as Completed / Read Banner */}
          <div className="pt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleToggleRead}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono uppercase tracking-wider transition-all border ${
                isRead
                  ? isDark
                    ? 'bg-[#CFA861]/15 border-[#CFA861] text-[#CFA861]'
                    : isPaprika
                      ? 'bg-[#f4efe5] border-[#932817]/40 text-[#932817] font-bold'
                      : 'bg-zinc-100 border-zinc-300 text-zinc-900 font-semibold'
                  : isDark
                    ? 'border-[#2D323B] text-[#9B958C] hover:text-[#EDE7DD] hover:border-[#CFA861]/50'
                    : isPaprika
                      ? 'border-[#932817]/30 text-[#7a7065] hover:text-[#932817] hover:border-[#932817]'
                      : 'border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:border-zinc-300'
              }`}
            >
              <CheckCircle2 className={`w-3.5 h-3.5 ${isRead ? (isDark ? 'text-[#CFA861]' : 'text-emerald-500') : 'opacity-40'}`} />
              <span>{isRead ? 'Completed' : 'Mark as Read'}</span>
            </button>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className={`flex items-center justify-between px-6 py-3.5 border-t text-xs ${
          isDark 
            ? 'border-[#2A2E37] bg-[#15171B]' 
            : isPaprika
              ? 'border-[#932817]/15 bg-[#f6f2e9]'
              : 'border-black/5 bg-[#fafafa]'
        }`}>
          <button
            type="button"
            onClick={() => {
              soundHaptics.tick(180, 0.01);
              onNavigatePrev?.();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              isDark 
                ? 'text-[#9B958C] hover:text-[#EDE7DD] hover:bg-[#252931]' 
                : isPaprika
                  ? 'text-[#7a7065] hover:text-[#932817] hover:bg-[#ede6d8]'
                  : 'text-zinc-600 hover:text-black hover:bg-zinc-200/70'
            }`}
          >
            <ChevronLeft className="w-4 h-4 stroke-[2]" />
            <span>Previous</span>
          </button>

          <span className={`font-mono text-[11px] ${
            isDark ? 'text-[#CFA861] font-semibold' : isPaprika ? 'text-[#932817] font-bold' : 'text-zinc-500'
          }`}>
            {item.id?.startsWith('geeta')
              ? `अ० ${item.chapter} • श्लो० ${item.shlokaDevanagari || item.section}`
              : item.bookRoman 
                ? `${item.bookRoman} • §${item.sectionRoman}` 
                : `NO. ${String(item.num).padStart(3, '0')}`}
          </span>

          <button
            type="button"
            onClick={() => {
              soundHaptics.tick(180, 0.01);
              onNavigateNext?.();
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
              isDark 
                ? 'text-[#9B958C] hover:text-[#EDE7DD] hover:bg-[#252931]' 
                : isPaprika
                  ? 'text-[#7a7065] hover:text-[#932817] hover:bg-[#ede6d8]'
                  : 'text-zinc-600 hover:text-black hover:bg-zinc-200/70'
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReadingDrawer;
