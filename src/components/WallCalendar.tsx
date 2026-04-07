import { useState, useMemo, useCallback } from "react";
import { ChevronLeft, ChevronRight, Moon, Sun } from "lucide-react";
import { CalendarDay, getCalendarDays, isSameDay, getRangeLength, formatDate, MONTH_THEMES } from "@/lib/calendar-utils";
import { useCalendarNotes } from "@/hooks/useCalendarNotes";
import { useDarkMode } from "@/hooks/useDarkMode";
import { soundManager } from "@/lib/SoundManager";
import CalendarFrame from "./CalendarFrame";
import BindingBar from "./BindingBar";
import LayeredPageStack from "./LayeredPageStack";
import CalendarHero from "./CalendarHero";
import CalendarGrid from "./CalendarGrid";
import CalendarNotes from "./CalendarNotes";

type FlipState = 'enter' | 'visible' | 'exit';

const WallCalendar = () => {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [rangeStart, setRangeStart] = useState<CalendarDay | null>(null);
  const [rangeEnd, setRangeEnd] = useState<CalendarDay | null>(null);
  
  // Animation state
  const [isAnimating, setIsAnimating] = useState(false);
  const [flipDirection, setFlipDirection] = useState<'forward' | 'backward' | null>(null);

  const { isDark, toggle: toggleDark } = useDarkMode();
  const { 
    currentNote, 
    setNote, 
    saveRangeNote, 
    hasRangeNoteOnDay,
    saveSingleDateNote,
    getSingleDateNote,
    hasSingleDateNote
  } = useCalendarNotes(year, month);

  // Calculate next month
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  const { currentNote: nextMonthNote } = useCalendarNotes(nextYear, nextMonth);

  const days = useMemo(() => getCalendarDays(year, month), [year, month]);
  const nextDays = useMemo(() => getCalendarDays(nextYear, nextMonth), [nextYear, nextMonth]);
  const accentColor = MONTH_THEMES[month];
  const nextAccentColor = MONTH_THEMES[nextMonth];

  const navigate = useCallback(
    (dir: -1 | 1) => {
      if (isAnimating) return; // Prevent rapid flips

      soundManager.playPageFlip();
      
      setIsAnimating(true);
      setFlipDirection(dir === 1 ? 'forward' : 'backward');

      // Trigger month change after animation starts
      setTimeout(() => {
        if (dir === -1) {
          if (month === 0) {
            setMonth(11);
            setYear((y) => y - 1);
          } else {
            setMonth((m) => m - 1);
          }
        } else {
          if (month === 11) {
            setMonth(0);
            setYear((y) => y + 1);
          } else {
            setMonth((m) => m + 1);
          }
        }
      }, 400); // Change month mid-flip

      // Reset animation state
      setTimeout(() => {
        setIsAnimating(false);
        setFlipDirection(null);
      }, 800);
    },
    [isAnimating, month]
  );

  const handleDayClick = (day: CalendarDay) => {
    if (isAnimating) return;
    
    soundManager.playClick();
    
    // First click: set start date
    if (!rangeStart) {
      setRangeStart(day);
      setRangeEnd(null);
      return;
    }
    
    // Clicking the same day again: save as single date note
    if (rangeStart && !rangeEnd && isSameDay(day, rangeStart)) {
      // User clicked same date twice - treat as single date selection
      return;
    }
    
    // Second click: set end date (only if after start date)
    const startTime = new Date(rangeStart.year, rangeStart.month, rangeStart.date).getTime();
    const clickTime = new Date(day.year, day.month, day.date).getTime();
    
    if (clickTime > startTime) {
      // Valid end date (after start date)
      setRangeEnd(day);
    } else if (clickTime < startTime) {
      // Clicked before start date - restart with this as new start
      setRangeStart(day);
      setRangeEnd(null);
    }
    // If clickTime === startTime, do nothing (already handled above)
  };

  const handleSaveRangeNote = (text: string) => {
    if (rangeStart && rangeEnd) {
      saveRangeNote(rangeStart, rangeEnd, text);
      // Reset range selection after saving
      setRangeStart(null);
      setRangeEnd(null);
    }
  };

  const handleSaveSingleDateNote = (text: string) => {
    if (rangeStart && !rangeEnd) {
      saveSingleDateNote(rangeStart, text);
      // Reset selection after saving
      setRangeStart(null);
    }
  };

  const rangeSummary = useMemo(() => {
    if (!rangeStart) return undefined;
    if (!rangeEnd) return `Start: ${formatDate(rangeStart)}`;
    const len = getRangeLength(rangeStart, rangeEnd);
    return `${len} days · ${formatDate(rangeStart)} – ${formatDate(rangeEnd)}`;
  }, [rangeStart, rangeEnd]);

  // Current page content
  const currentPageContent = (
    <>
      <CalendarHero month={month} year={year} accentColor={accentColor} />
      <div className="p-4 md:p-6 bg-[hsl(var(--calendar-paper))]">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          <CalendarNotes
            month={month}
            year={year}
            note={currentNote}
            onNoteChange={setNote}
            rangeSummary={rangeSummary}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            onSaveRangeNote={handleSaveRangeNote}
            onSaveSingleDateNote={handleSaveSingleDateNote}
          />
          <div className="hidden md:block w-px bg-border" />
          <CalendarGrid
            days={days}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            onDayClick={handleDayClick}
            hasRangeNote={hasRangeNoteOnDay}
            hasSingleDateNote={hasSingleDateNote}
          />
        </div>
      </div>
    </>
  );

  // Next page content
  const nextPageContent = (
    <>
      <CalendarHero month={nextMonth} year={nextYear} accentColor={nextAccentColor} />
      <div className="p-4 md:p-6 bg-[hsl(var(--calendar-paper))]">
        <div className="flex flex-col md:flex-row gap-4 md:gap-6">
          <CalendarNotes
            month={nextMonth}
            year={nextYear}
            note={nextMonthNote}
            onNoteChange={() => {}}
            rangeSummary={undefined}
          />
          <div className="hidden md:block w-px bg-border" />
          <CalendarGrid
            days={nextDays}
            rangeStart={null}
            rangeEnd={null}
            onDayClick={() => {}}
          />
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full flex items-center justify-center">
      {/* Wall hook with enhanced styling */}
      <div className="absolute top-0 flex justify-center animate-fadeIn">
        <div className="w-3 h-3 rounded-full bg-gradient-to-br from-red-500 to-red-600 shadow-lg" />
      </div>

      {/* String with gradient */}
      <div className="absolute top-3 flex justify-center">
        <div className="w-0.5 h-4 bg-gradient-to-b from-muted-foreground/40 to-muted-foreground/20" />
      </div>

      {/* Main layout container with buttons on sides */}
      <div className="w-full max-w-[900px] flex items-center justify-center gap-6 px-4 pt-7">
        {/* Left Navigation Button - Previous Month */}
        <button
          onClick={() => navigate(-1)}
          disabled={isAnimating}
          className="p-3 rounded-full bg-gradient-to-br from-card to-card/80 backdrop-blur hover:from-primary/20 hover:to-primary/10 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 border border-border/50 flex-shrink-0"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-6 h-6 text-foreground transition-colors" />
        </button>

        {/* Center Calendar */}
        <div className="flex-1 max-w-[700px]">
          {/* Calendar Frame with 3D perspective */}
          <CalendarFrame>
            {/* Fixed Binding Bar - Always on top, never animated */}
            <BindingBar />

            {/* Page Stack for flipping pages - Layered with next month behind */}
            <LayeredPageStack
              currentPageContent={currentPageContent}
              nextPageContent={nextPageContent}
              isAnimating={isAnimating}
              flipDirection={flipDirection}
            />

            {/* Dark Mode Toggle - Below Calendar */}
            <div className="relative flex justify-center">
  <button
    onClick={toggleDark}
    disabled={isAnimating}
    className="absolute left-1/2 -bottom-16 -translate-x-1/2 p-3 rounded-full bg-white/20 backdrop-blur-md shadow-xl hover:scale-110 transition-all duration-300 border border-white/30 disabled:opacity-50"
  >
    {isDark ? (
      <Sun className="w-5 h-5 text-foreground animate-spin-slow" />
    ) : (
      <Moon className="w-5 h-5 text-foreground" />
    )}
  </button>
</div>
          </CalendarFrame>
        </div>

        {/* Right Navigation Button - Next Month */}
        <button
          onClick={() => navigate(1)}
          disabled={isAnimating}
          className="p-3 rounded-full bg-gradient-to-br from-card to-card/80 backdrop-blur hover:from-primary/20 hover:to-primary/10 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100 border border-border/50 flex-shrink-0"
          aria-label="Next month"
        >
          <ChevronRight className="w-6 h-6 text-foreground transition-colors" />
        </button>
      </div>
    </div>
  );
};

export default WallCalendar;
