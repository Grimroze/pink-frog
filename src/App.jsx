import React, { useState, useMemo, useEffect, useRef } from 'react';
import LibraryHome from './components/LibraryHome';
import TargetCursor from './components/TargetCursor';
import DepthCarousel from './components/DepthCarousel';
import StoicCard from './components/StoicCard';
import ReadingDrawer from './components/ReadingDrawer';
import JellyRadio from './components/JellyRadio';
import WakeSlider from './components/WakeSlider';
import SpotlightSearch from './components/SpotlightSearch';
import stoicDaysData from './data/stoicDays.json';
import meditationsData from './data/meditationsData.json';
import enchiridionData from './data/enchiridionData.json';
import senecaLettersData from './data/senecaLettersData.json';
import taoTeChingData from './data/taoTeChingData.json';
import dhammapadaData from './data/dhammapadaData.json';
import artOfWarData from './data/artOfWarData.json';
import theProphetData from './data/theProphetData.json';
import bhagavadGeetaData from './data/bhagavadGeetaData.json';
import { Sun, Moon, Flame, Shuffle, BookmarkCheck, Search, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { soundHaptics } from './utils/audioHaptics';

const STOIC_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'Epictetus', label: 'Epictetus' },
  { value: 'Seneca', label: 'Seneca' },
  { value: 'Marcus Aurelius', label: 'Marcus' }
];

const MEDITATIONS_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'B1-4', label: 'Books I–IV' },
  { value: 'B5-8', label: 'Books V–VIII' },
  { value: 'B9-12', label: 'Books IX–XII' }
];

const ENCHIRIDION_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'A1-17', label: 'Axioms I–XVII' },
  { value: 'A18-34', label: 'Axioms XVIII–XXXIV' },
  { value: 'A35-51', label: 'Axioms XXXV–LI' }
];

const SENECA_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'L1-30', label: 'Letters I–XXX' },
  { value: 'L31-65', label: 'Letters XXXI–LXV' },
  { value: 'L66-95', label: 'Letters LXVI–XCV' },
  { value: 'L96-124', label: 'Letters XCVI–CXXIV' }
];

const TAO_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'DAO', label: 'The Way (I–XXXVII)' },
  { value: 'DE', label: 'Virtue (XXXVIII–LXXXI)' }
];

const DHAMMAPADA_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'CH1-6', label: 'Ch. I–VI (Mind & Wisdom)' },
  { value: 'CH7-14', label: 'Ch. VII–XIV (The World)' },
  { value: 'CH15-20', label: 'Ch. XV–XX (The Path)' },
  { value: 'CH21-26', label: 'Ch. XXI–XXVI (The Holy Man)' }
];

const ART_OF_WAR_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'CH1-4', label: 'Ch. I–IV (Strategy)' },
  { value: 'CH5-8', label: 'Ch. V–VIII (Tactics)' },
  { value: 'CH9-13', label: 'Ch. IX–XIII (Terrain & Spies)' }
];

const PROPHET_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'D1-7', label: 'Love & Work (I–VII)' },
  { value: 'D8-14', label: 'Society & Freedom (VIII–XIV)' },
  { value: 'D15-21', label: 'Self & Spirit (XV–XXI)' },
  { value: 'D22-28', label: 'Transcendence (XXII–XXVIII)' }
];

const GEETA_TABS = [
  { value: 'ALL', label: 'All' },
  { value: 'SAVED', label: 'Saved' },
  { value: 'KARMA', label: 'कर्म षटक (अ० १–६)' },
  { value: 'BHAKTI', label: 'भक्ति षटक (अ० ७–१२)' },
  { value: 'JNANA', label: 'ज्ञान षटक (अ० १३–१८)' }
];

export default function App() {
  const [currentView, setCurrentView] = useState('library'); // 'library' | 'reader'
  const [activeBookId, setActiveBookId] = useState('stoic'); // 'stoic' | 'meditations'

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('stoic_theme') || 'paprika';
    }
    return 'paprika';
  });

  const [savedCards, setSavedCards] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('stoic_saved_cards');
        return stored ? JSON.parse(stored) : {};
      } catch {
        return {};
      }
    }
    return {};
  });

  const [soundEnabled, setSoundEnabled] = useState(soundHaptics.enabled);
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [activeIdx, setActiveIdx] = useState(0);
  const [readingItem, setReadingItem] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const carouselRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('stoic_theme', theme);
    document.documentElement.classList.remove('dark', 'light', 'paprika');
    document.documentElement.classList.add(theme);

    if (theme === 'dark') {
      document.body.style.backgroundColor = '#131518';
      document.body.style.color = '#EDE7DD';
    } else if (theme === 'paprika') {
      document.body.style.backgroundColor = '#932817';
      document.body.style.color = '#fffdfa';
    } else {
      document.body.style.backgroundColor = '#f7f7f8';
      document.body.style.color = '#09090b';
    }
  }, [theme]);

  const toggleTheme = () => {
    soundHaptics.snap(true);
    setTheme(prev => {
      if (prev === 'dark') return 'light';
      if (prev === 'light') return 'paprika';
      return 'dark';
    });
  };

  const toggleSound = () => {
    const next = soundHaptics.toggleSound();
    setSoundEnabled(next);
  };

  const handleSelectBook = (bookId) => {
    setActiveBookId(bookId);
    setSelectedFilter('ALL');
    setActiveIdx(0);
    setCurrentView('reader');
  };

  const handleSaveChange = (cardId, status) => {
    setSavedCards(prev => {
      const next = { ...prev };
      if (!status || status === 'none') {
        delete next[cardId];
      } else {
        next[cardId] = status;
      }
      try {
        localStorage.setItem('stoic_saved_cards', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const currentBookData = useMemo(() => {
    if (activeBookId === 'geeta') return bhagavadGeetaData;
    if (activeBookId === 'prophet') return theProphetData;
    if (activeBookId === 'artofwar') return artOfWarData;
    if (activeBookId === 'dhammapada') return dhammapadaData;
    if (activeBookId === 'tao') return taoTeChingData;
    if (activeBookId === 'seneca') return senecaLettersData;
    if (activeBookId === 'enchiridion') return enchiridionData;
    if (activeBookId === 'meditations') return meditationsData;
    return stoicDaysData;
  }, [activeBookId]);

  const filterTabs = useMemo(() => {
    if (activeBookId === 'geeta') return GEETA_TABS;
    if (activeBookId === 'prophet') return PROPHET_TABS;
    if (activeBookId === 'artofwar') return ART_OF_WAR_TABS;
    if (activeBookId === 'dhammapada') return DHAMMAPADA_TABS;
    if (activeBookId === 'tao') return TAO_TABS;
    if (activeBookId === 'seneca') return SENECA_TABS;
    if (activeBookId === 'enchiridion') return ENCHIRIDION_TABS;
    if (activeBookId === 'meditations') return MEDITATIONS_TABS;
    return STOIC_TABS;
  }, [activeBookId]);

  // Filtered items based on active book and tab
  const filteredDays = useMemo(() => {
    if (activeBookId === 'geeta') {
      if (selectedFilter === 'SAVED') {
        return bhagavadGeetaData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'KARMA') {
        return bhagavadGeetaData.filter(d => d.chapter >= 1 && d.chapter <= 6);
      }
      if (selectedFilter === 'BHAKTI') {
        return bhagavadGeetaData.filter(d => d.chapter >= 7 && d.chapter <= 12);
      }
      if (selectedFilter === 'JNANA') {
        return bhagavadGeetaData.filter(d => d.chapter >= 13 && d.chapter <= 18);
      }
      return bhagavadGeetaData;
    } else if (activeBookId === 'prophet') {
      if (selectedFilter === 'SAVED') {
        return theProphetData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'D1-7') {
        return theProphetData.filter(d => d.num >= 1 && d.num <= 7);
      }
      if (selectedFilter === 'D8-14') {
        return theProphetData.filter(d => d.num >= 8 && d.num <= 14);
      }
      if (selectedFilter === 'D15-21') {
        return theProphetData.filter(d => d.num >= 15 && d.num <= 21);
      }
      if (selectedFilter === 'D22-28') {
        return theProphetData.filter(d => d.num >= 22 && d.num <= 28);
      }
      return theProphetData;
    } else if (activeBookId === 'artofwar') {
      if (selectedFilter === 'SAVED') {
        return artOfWarData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'CH1-4') {
        return artOfWarData.filter(d => d.book >= 1 && d.book <= 4);
      }
      if (selectedFilter === 'CH5-8') {
        return artOfWarData.filter(d => d.book >= 5 && d.book <= 8);
      }
      if (selectedFilter === 'CH9-13') {
        return artOfWarData.filter(d => d.book >= 9 && d.book <= 13);
      }
      return artOfWarData;
    } else if (activeBookId === 'dhammapada') {
      if (selectedFilter === 'SAVED') {
        return dhammapadaData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'CH1-6') {
        return dhammapadaData.filter(d => d.book >= 1 && d.book <= 6);
      }
      if (selectedFilter === 'CH7-14') {
        return dhammapadaData.filter(d => d.book >= 7 && d.book <= 14);
      }
      if (selectedFilter === 'CH15-20') {
        return dhammapadaData.filter(d => d.book >= 15 && d.book <= 20);
      }
      if (selectedFilter === 'CH21-26') {
        return dhammapadaData.filter(d => d.book >= 21 && d.book <= 26);
      }
      return dhammapadaData;
    } else if (activeBookId === 'tao') {
      if (selectedFilter === 'SAVED') {
        return taoTeChingData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'DAO') {
        return taoTeChingData.filter(d => d.num <= 37);
      }
      if (selectedFilter === 'DE') {
        return taoTeChingData.filter(d => d.num >= 38);
      }
      return taoTeChingData;
    } else if (activeBookId === 'seneca') {
      if (selectedFilter === 'SAVED') {
        return senecaLettersData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'L1-30') {
        return senecaLettersData.filter(d => d.num >= 1 && d.num <= 30);
      }
      if (selectedFilter === 'L31-65') {
        return senecaLettersData.filter(d => d.num >= 31 && d.num <= 65);
      }
      if (selectedFilter === 'L66-95') {
        return senecaLettersData.filter(d => d.num >= 66 && d.num <= 95);
      }
      if (selectedFilter === 'L96-124') {
        return senecaLettersData.filter(d => d.num >= 96 && d.num <= 124);
      }
      return senecaLettersData;
    } else if (activeBookId === 'enchiridion') {
      if (selectedFilter === 'SAVED') {
        return enchiridionData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'A1-17') {
        return enchiridionData.filter(d => d.num >= 1 && d.num <= 17);
      }
      if (selectedFilter === 'A18-34') {
        return enchiridionData.filter(d => d.num >= 18 && d.num <= 34);
      }
      if (selectedFilter === 'A35-51') {
        return enchiridionData.filter(d => d.num >= 35 && d.num <= 51);
      }
      return enchiridionData;
    } else if (activeBookId === 'meditations') {
      if (selectedFilter === 'SAVED') {
        return meditationsData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'B1-4') {
        return meditationsData.filter(d => d.book >= 1 && d.book <= 4);
      }
      if (selectedFilter === 'B5-8') {
        return meditationsData.filter(d => d.book >= 5 && d.book <= 8);
      }
      if (selectedFilter === 'B9-12') {
        return meditationsData.filter(d => d.book >= 9 && d.book <= 12);
      }
      return meditationsData;
    } else {
      if (selectedFilter === 'SAVED') {
        return stoicDaysData.filter(d => Boolean(savedCards[d.id]));
      }
      if (selectedFilter === 'ALL') return stoicDaysData;
      return stoicDaysData.filter(d => d.author === selectedFilter);
    }
  }, [activeBookId, selectedFilter, savedCards]);

  useEffect(() => {
    if (activeIdx >= filteredDays.length && filteredDays.length > 0) {
      setActiveIdx(filteredDays.length - 1);
    }
  }, [filteredDays.length, activeIdx]);

  const activeDay = filteredDays[activeIdx] || filteredDays[0];

  const handleOpenDetail = (item) => {
    soundHaptics.snap(true);
    setReadingItem(item);
  };

  const handleNavigateNext = () => {
    if (!readingItem || filteredDays.length === 0) return;
    const currIdx = filteredDays.findIndex(d => d.id === readingItem.id);
    const nextIdx = (currIdx + 1) % filteredDays.length;
    setReadingItem(filteredDays[nextIdx]);
    carouselRef.current?.setFocus(nextIdx, true);
  };

  const handleNavigatePrev = () => {
    if (!readingItem || filteredDays.length === 0) return;
    const currIdx = filteredDays.findIndex(d => d.id === readingItem.id);
    const prevIdx = (currIdx - 1 + filteredDays.length) % filteredDays.length;
    setReadingItem(filteredDays[prevIdx]);
    carouselRef.current?.setFocus(prevIdx, true);
  };

  const handleFilterChange = (val) => {
    soundHaptics.tick(200, 0.012);
    setSelectedFilter(val);
    setActiveIdx(0);
  };

  const handleSliderChange = (newVal) => {
    setActiveIdx(newVal);
    carouselRef.current?.setFocus(newVal, false);
  };

  const handleRandom = () => {
    if (filteredDays.length === 0) return;
    soundHaptics.snap(true);
    const randomIdx = Math.floor(Math.random() * filteredDays.length);
    setActiveIdx(randomIdx);
    carouselRef.current?.setFocus(randomIdx, true);
  };

  const handleSpotlightSelect = (item) => {
    setIsSearchOpen(false);
    if (selectedFilter !== 'ALL') {
      setSelectedFilter('ALL');
    }
    setTimeout(() => {
      const targetIdx = currentBookData.findIndex(d => d.id === item.id);
      if (targetIdx !== -1) {
        setActiveIdx(targetIdx);
        carouselRef.current?.setFocus(targetIdx, true);
      }
    }, 50);
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      const isCmd = e.metaKey || e.ctrlKey;

      if ((isCmd && e.key.toLowerCase() === 'k') || e.key === '/') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (isSearchOpen) {
          setIsSearchOpen(false);
          return;
        }
        if (readingItem) {
          setReadingItem(null);
          return;
        }
        if (currentView === 'reader') {
          setCurrentView('library');
          return;
        }
      }

      if (e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setCurrentView(prev => prev === 'library' ? 'reader' : 'library');
        soundHaptics.snap(true);
        return;
      }

      // If search or reading modal is open, let them handle keys
      if (isSearchOpen || readingItem) return;

      if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        toggleTheme();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleSound();
      }

      // Reader-specific shortcuts
      if (currentView === 'reader') {
        if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
          e.preventDefault();
          carouselRef.current?.navigateBy?.(1);
        } else if (e.key === 'ArrowLeft' || e.key === 'h' || e.key === 'H') {
          e.preventDefault();
          carouselRef.current?.navigateBy?.(-1);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          if (activeDay) {
            handleOpenDetail(activeDay);
          }
        } else if (e.key.toLowerCase() === 'r') {
          e.preventDefault();
          handleRandom();
        } else if (e.key.toLowerCase() === 's') {
          e.preventDefault();
          if (activeDay) {
            const curStatus = savedCards[activeDay.id];
            handleSaveChange(activeDay.id, curStatus ? 'none' : 'saved');
            soundHaptics.snap(!curStatus);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, readingItem, activeDay, savedCards, currentView]);

  const isDark = theme === 'dark';
  const isPaprika = theme === 'paprika';
  const savedCount = Object.keys(savedCards).length;

  return (
    <>
      {/* Precision Lock-on Target Cursor with Architectural Spring Brackets */}
      <TargetCursor
        cursorColor={isDark ? '#EDE7DD' : isPaprika ? '#fffdfa' : '#09090b'}
        cursorColorOnTarget={isDark ? '#CFA861' : isPaprika ? '#fffdfa' : '#000000'}
        cursorColorOnLight={isPaprika ? '#932817' : undefined}
        size={34}
        cornerSize={10}
        thickness={2}
        padding={6}
        spinDuration={3}
        hoverDuration={0.18}
      />

      {currentView === 'library' ? (
        <LibraryHome
          theme={theme}
          onSelectBook={handleSelectBook}
          onToggleTheme={toggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
        />
      ) : (
        <div 
          className={`h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col justify-between transition-colors duration-300 ${
            isDark 
              ? 'midnight-slate-bg text-[#EDE7DD]' 
              : isPaprika
                ? 'bg-[#932817] text-[#fffdfa]'
                : 'bg-[#f7f7f8] text-[#09090b]'
          }`}
        >
          {/* Top Floating Header: 3-column Grid for 100% Mathematical Center & Horizontal Alignment */}
          <header className="w-full sticky top-0 z-40 px-4 sm:px-8 py-2.5 sm:py-3 grid grid-cols-[auto_1fr_auto] sm:grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 flex-shrink-0 pointer-events-none">
            {/* Left: Greek Omega (Ω) Sign Wordmark & Library Switcher */}
            <div className="flex items-center gap-2 sm:gap-2.5 justify-start pointer-events-auto">
              <button
                type="button"
                onClick={() => {
                  soundHaptics.snap(true);
                  setCurrentView('library');
                }}
                className="cursor-target p-1 -ml-1 rounded-lg transition-transform active:scale-95 flex items-center justify-center"
                data-cursor-label="LIBRARY"
                title="Return to Library Vault (B or Esc)"
              >
                <span 
                  className={`text-2xl sm:text-3xl font-serif font-bold leading-none select-none transition-colors cursor-pointer ${
                    isDark 
                      ? 'text-[#CFA861] hover:text-[#E2C282] drop-shadow-[0_0_12px_rgba(207,168,97,0.22)]' 
                      : isPaprika
                        ? 'text-[#fffdfa] hover:text-white drop-shadow-sm'
                        : 'text-zinc-900 hover:text-black'
                  }`}
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  {activeBookId === 'geeta' ? 'ॐ' : activeBookId === 'prophet' ? '🕊' : activeBookId === 'artofwar' ? '⚔' : activeBookId === 'dhammapada' ? '☸' : activeBookId === 'tao' ? '☯' : activeBookId === 'seneca' ? 'Σ' : activeBookId === 'enchiridion' ? 'Ξ' : activeBookId === 'meditations' ? 'XII' : 'Ω'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundHaptics.snap(true);
                  setCurrentView('library');
                }}
                className={`cursor-target hidden md:inline-flex items-center gap-1.5 text-[9.5px] font-mono tracking-widest uppercase px-2.5 py-1 rounded-full border transition-all active:scale-95 ${
                  isDark 
                    ? 'border-[#2D323B] bg-[#1B1E23]/90 text-[#EDE7DD]/75 hover:text-[#CFA861] hover:border-[#CFA861]/50' 
                    : isPaprika 
                      ? 'border-white/20 bg-white/10 text-[#fffdfa]/80 hover:text-white hover:border-white/40' 
                      : 'border-zinc-300 bg-zinc-100/80 text-zinc-600 hover:text-black hover:border-zinc-400'
                }`}
                data-cursor-label="BACK"
                title="Back to Library (Esc)"
              >
                <ArrowLeft className="w-2.5 h-2.5 stroke-[2.5]" />
                <span>Back</span>
              </button>
            </div>

            {/* Center: Tactile Bouncy JellyRadio Navigation (100% Dead-Center Aligned with Cards) */}
            <div className="flex items-center justify-center scale-90 sm:scale-100 origin-center pointer-events-auto">
              <JellyRadio
                items={filterTabs}
                value={selectedFilter}
                onChange={handleFilterChange}
                size="sm"
                gap={4}
                radius={22}
                swell={0.23}
                barge={0}
                shrink={0.13}
                jelly={1}
                bounce={0.4}
                stagger={60}
                stiffness={580}
                chipColor={isDark ? '#1B1E23' : isPaprika ? '#791f11' : '#e4e4e7'}
                activeColor={isDark ? '#CFA861' : isPaprika ? '#fffdfa' : '#18181b'}
                textColor={isDark ? 'rgba(237, 231, 221, 0.65)' : isPaprika ? 'rgba(255, 245, 240, 0.72)' : '#71717a'}
                activeTextColor={isDark ? '#131518' : isPaprika ? '#932817' : '#ffffff'}
              />
            </div>

            {/* Right: Horizontal Row of Borderless Minimalist Utility Icons */}
            <div className="flex items-center justify-end gap-2 sm:gap-3 pointer-events-auto">
              {/* Spotlight Search Button (Cmd+K) */}
              <button
                type="button"
                onClick={() => setIsSearchOpen(true)}
                aria-label="Search (Cmd+K)"
                title="Search principles (Cmd+K or /)"
                className={`cursor-target transition-colors p-1 ${
                  isDark 
                    ? 'text-[#9B958C] hover:text-[#EDE7DD]' 
                    : isPaprika
                      ? 'text-[#fffdfa]/75 hover:text-white'
                      : 'text-zinc-500 hover:text-black'
                }`}
                data-cursor-label="SEARCH"
              >
                <Search className="w-4 h-4 stroke-[2.25]" />
              </button>

              {/* Random Wisdom Shuffle Button (R) */}
              <button
                type="button"
                onClick={handleRandom}
                aria-label="Random lesson (R)"
                title="Random lesson (R)"
                className={`cursor-target transition-colors p-1 ${
                  isDark 
                    ? 'text-[#9B958C] hover:text-[#EDE7DD]' 
                    : isPaprika
                      ? 'text-[#fffdfa]/75 hover:text-white'
                      : 'text-zinc-500 hover:text-black'
                }`}
                data-cursor-label="SHUFFLE"
              >
                <Shuffle className="w-4 h-4 stroke-[2.25]" />
              </button>

              {/* Tactile Audio Mute Toggle Button (M) */}
              <button
                type="button"
                onClick={toggleSound}
                aria-label={soundEnabled ? 'Mute sound (M)' : 'Unmute sound (M)'}
                title={soundEnabled ? 'Tactile sound ON (M to mute)' : 'Tactile sound OFF (M to unmute)'}
                className={`cursor-target transition-colors p-1 ${
                  soundEnabled
                    ? isDark 
                      ? 'text-[#EDE7DD] hover:text-[#CFA861]' 
                      : isPaprika
                        ? 'text-[#fffdfa] hover:text-white'
                        : 'text-zinc-700 hover:text-black'
                    : isDark 
                      ? 'text-[#9B958C]/50 hover:text-[#EDE7DD]' 
                      : isPaprika
                        ? 'text-[#fffdfa]/40 hover:text-[#fffdfa]/70'
                        : 'text-zinc-400 hover:text-zinc-600'
                }`}
                data-cursor-label={soundEnabled ? 'MUTE' : 'UNMUTE'}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4 stroke-[2.25]" />
                ) : (
                  <VolumeX className="w-4 h-4 stroke-[2.25]" />
                )}
              </button>

              {/* Theme Toggle Button (T) */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Toggle theme (T)"
                title={`Theme: ${theme === 'dark' ? 'MIDNIGHT' : theme.toUpperCase()} (T to switch)`}
                className={`cursor-target transition-colors p-1 ${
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

          {/* Main 3D Depth Carousel Stage (Fits within 100dvh, zero page scroll) */}
          <main className="flex-1 flex flex-col items-center justify-between min-h-0 relative py-1 px-2 sm:px-4 overflow-hidden">
            {/* Clean Discipline Header */}
            <div className="text-center mb-0.5 sm:mb-1 z-10 flex-shrink-0">
              <span className={`text-[10px] sm:text-[11px] font-mono tracking-[0.28em] uppercase ${
                isDark 
                  ? 'text-[#CFA861] font-semibold' 
                  : isPaprika
                    ? 'text-[#fffdfa]/90 font-bold'
                    : 'text-zinc-600 font-medium'
              }`}>
                {selectedFilter === 'SAVED' 
                  ? `SAVED ENTRIES (${savedCount})`
                  : activeDay?.discipline || (
                      activeBookId === 'geeta'
                        ? 'श्रीमद्भगवद्गीता: भगवान श्रीकृष्ण'
                        : activeBookId === 'prophet'
                          ? 'THE PROPHET: KAHLIL GIBRAN'
                        : activeBookId === 'artofwar'
                          ? 'THE ART OF WAR: SUN TZU'
                        : activeBookId === 'dhammapada'
                          ? 'THE DHAMMAPADA: THE BUDDHA'
                        : activeBookId === 'tao'
                          ? 'TAO TE CHING: LAO TZU'
                        : activeBookId === 'seneca'
                          ? 'LETTERS FROM A STOIC: SENECA'
                          : activeBookId === 'enchiridion' 
                            ? 'THE ENCHIRIDION: EPICTETUS'
                            : activeBookId === 'meditations' 
                              ? 'MEDITATIONS: MARCUS AURELIUS' 
                              : 'THE DISCIPLINE OF PERCEPTION'
                    )}
              </span>
            </div>

            {/* 3D Depth Carousel or Empty State */}
            <div className="w-full max-w-4xl flex-1 min-h-[360px] max-h-[480px] sm:max-h-[510px] flex items-center justify-center relative">
              {filteredDays.length === 0 ? (
                <div className="w-full max-w-sm flex flex-col items-center justify-center text-center p-8 z-10 select-none">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
                    isDark 
                      ? 'bg-[#1B1E23] border border-[#2D323B]' 
                      : isPaprika
                        ? 'bg-[#791f11] border border-white/20'
                        : 'bg-zinc-200/80 border border-zinc-300'
                  }`}>
                    <BookmarkCheck className={`w-5 h-5 ${isDark ? 'text-[#CFA861]' : isPaprika ? 'text-[#fffdfa]' : 'text-zinc-600'}`} />
                  </div>
                  <h4 className={`text-xs font-mono uppercase tracking-widest font-semibold ${
                    isDark ? 'text-[#EDE7DD]' : isPaprika ? 'text-[#fffdfa]' : 'text-zinc-800'
                  }`}>
                    NO SAVED ENTRIES
                  </h4>
                  <p className={`text-[11px] mt-2 leading-relaxed ${
                    isDark ? 'text-[#9B958C]' : isPaprika ? 'text-[#fffdfa]/70' : 'text-zinc-500'
                  }`}>
                    Save principles using the Save selector at the bottom of any meditation card to build your personalized archive.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedFilter('ALL')}
                    className={`cursor-target mt-5 px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-all ${
                      isDark 
                        ? 'text-[#131518] bg-[#CFA861] hover:bg-[#DFBC7B] border border-[#CFA861] font-semibold' 
                        : isPaprika
                          ? 'text-[#932817] bg-[#fffdfa] hover:bg-white border border-white/40 font-bold'
                          : 'text-zinc-800 bg-zinc-200 hover:bg-zinc-300 border border-zinc-300'
                    }`}
                    data-cursor-label="RESET FILTER"
                  >
                    Browse All Entries
                  </button>
                </div>
              ) : (
                <DepthCarousel
                  ref={carouselRef}
                  items={filteredDays}
                  cardWidth={300}
                  cardHeight={420}
                  depth={170}
                  spread={68}
                  tilt={14}
                  tiltDirection="right"
                  duration={450}
                  theme={theme}
                  showIndicators={false}
                  onChange={(idx) => setActiveIdx(idx)}
                  onCardActiveClick={(item) => handleOpenDetail(item)}
                  renderCard={(item, index, isActive) => (
                    <StoicCard
                      item={item}
                      isActive={isActive}
                      theme={theme}
                      savedStatus={savedCards[item.id] || ''}
                      onSaveChange={handleSaveChange}
                      onClickRead={handleOpenDetail}
                    />
                  )}
                />
              )}
            </div>

            {/* Dense WaveSlider Progress Scrubber */}
            {filteredDays.length > 0 && (
              <div className="w-full max-w-xs sm:max-w-sm flex flex-col items-center z-20 px-4 mb-2 sm:mb-3 flex-shrink-0">
                <WakeSlider
                  value={activeIdx}
                  min={0}
                  max={Math.max(0, filteredDays.length - 1)}
                  step={1}
                  bars={Math.min(48, Math.max(16, filteredDays.length))}
                  height={38}
                  restHeight={9}
                  gap={3}
                  sensitivity={1}
                  reach={6}
                  skew={0.6}
                  glide={0.3}
                  smoothing={100}
                  fillColor={isDark ? '#CFA861' : isPaprika ? '#fffdfa' : '#18181b'}
                  trackColor={isDark ? '#252931' : isPaprika ? 'rgba(0, 0, 0, 0.28)' : '#e4e4e7'}
                  crestColor={isDark ? '#EDE7DD' : isPaprika ? '#ffffff' : '#18181b'}
                  onChange={handleSliderChange}
                  ariaLabel="Meditation timeline"
                />
              </div>
            )}
          </main>

          {/* Slide-over / Modal Reader */}
          <ReadingDrawer
            item={readingItem}
            isOpen={Boolean(readingItem)}
            onClose={() => setReadingItem(null)}
            onNavigateNext={handleNavigateNext}
            onNavigatePrev={handleNavigatePrev}
            savedStatus={readingItem ? savedCards[readingItem.id] || '' : ''}
            onSaveChange={handleSaveChange}
            theme={theme}
          />

          {/* Spotlight Command Palette (Cmd+K) */}
          <SpotlightSearch
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            items={currentBookData}
            theme={theme}
            onSelectItem={handleSpotlightSelect}
          />
        </div>
      )}
    </>
  );
}
