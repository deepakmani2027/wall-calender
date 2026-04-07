import { useState } from "react";
import { MONTH_NAMES } from "@/lib/calendar-utils";
import { CalendarDay } from "@/lib/calendar-utils";
import { Button } from "@/components/ui/button";

interface CalendarNotesProps {
  month: number;
  year: number;
  note: string;
  onNoteChange: (text: string) => void;
  rangeSummary?: string;
  rangeStart?: CalendarDay | null;
  rangeEnd?: CalendarDay | null;
  onSaveRangeNote?: (text: string) => void;
  onSaveSingleDateNote?: (text: string) => void;
}

const CalendarNotes = ({ month, note, onNoteChange, rangeSummary, rangeStart, rangeEnd, onSaveRangeNote, onSaveSingleDateNote }: CalendarNotesProps) => {
  const [rangeNoteText, setRangeNoteText] = useState("");
  const [showRangeNoteForm, setShowRangeNoteForm] = useState(false);
  const [singleDateNoteText, setSingleDateNoteText] = useState("");
  const [showSingleDateForm, setShowSingleDateForm] = useState(false);

  const handleSaveRangeNote = () => {
    if (rangeNoteText.trim() && onSaveRangeNote) {
      onSaveRangeNote(rangeNoteText);
      setRangeNoteText("");
      setShowRangeNoteForm(false);
    }
  };

  const handleSaveSingleDateNote = () => {
    if (singleDateNoteText.trim() && onSaveSingleDateNote) {
      onSaveSingleDateNote(singleDateNoteText);
      setSingleDateNoteText("");
      setShowSingleDateForm(false);
    }
  };

  const hasRangeSelected = rangeStart && rangeEnd;
  const hasSingleDateSelected = rangeStart && !rangeEnd;

  return (
    <div className="w-full md:w-48 lg:w-56 flex flex-col">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-sm font-bold text-foreground tracking-widest uppercase">
          Notes
        </h3>
        <div className="flex-1 h-px bg-gradient-to-r from-muted to-transparent" />
      </div>

      {rangeSummary && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-gradient-to-r from-primary/15 to-primary/5 text-xs text-primary font-semibold backdrop-blur border border-primary/20 shadow-sm">
          📍 {rangeSummary}
        </div>
      )}

      {hasSingleDateSelected && !showSingleDateForm && (
        <Button
          onClick={() => setShowSingleDateForm(true)}
          size="sm"
          variant="outline"
          className="mb-4 w-full text-xs h-8"
        >
          Add Single Date Note
        </Button>
      )}

      {showSingleDateForm && hasSingleDateSelected && (
        <div className="mb-4 flex flex-col gap-2 p-3 rounded-lg border border-blue-500/30 bg-blue-500/5">
          <textarea
            value={singleDateNoteText}
            onChange={(e) => setSingleDateNoteText(e.target.value)}
            placeholder="Add a note for this single date..."
            className="w-full min-h-[80px] resize-none bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none rounded p-2 border border-blue-500/20 focus:border-blue-500/50"
          />
          <div className="flex gap-2">
            <Button
              onClick={handleSaveSingleDateNote}
              size="sm"
              className="text-xs h-7 flex-1 bg-blue-500 hover:bg-blue-600"
              disabled={!singleDateNoteText.trim()}
            >
              Save Date Note
            </Button>
            <Button
              onClick={() => {
                setShowSingleDateForm(false);
                setSingleDateNoteText("");
              }}
              size="sm"
              variant="ghost"
              className="text-xs h-7"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {hasRangeSelected && !showRangeNoteForm && (
        <Button
          onClick={() => setShowRangeNoteForm(true)}
          size="sm"
          variant="outline"
          className="mb-4 w-full text-xs h-8"
        >
          Add Range Note
        </Button>
      )}

      {showRangeNoteForm && hasRangeSelected && (
        <div className="mb-4 flex flex-col gap-2 p-3 rounded-lg border border-primary/30 bg-primary/5">
          <textarea
            value={rangeNoteText}
            onChange={(e) => setRangeNoteText(e.target.value)}
            placeholder="Add a note for this date range..."
            className="w-full min-h-[80px] resize-none bg-transparent text-xs text-foreground placeholder:text-muted-foreground/50 focus:outline-none rounded p-2 border border-primary/20 focus:border-primary/50"
          />
          <div className="flex gap-2">
            <Button
              onClick={handleSaveRangeNote}
              size="sm"
              className="text-xs h-7 flex-1"
              disabled={!rangeNoteText.trim()}
            >
              Save Range Note
            </Button>
            <Button
              onClick={() => {
                setShowRangeNoteForm(false);
                setRangeNoteText("");
              }}
              size="sm"
              variant="ghost"
              className="text-xs h-7"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      <div className="relative flex-1 min-h-[200px] rounded-xl overflow-hidden border border-transparent transition-all hover:shadow-md group focus-within:shadow-md">
        <textarea
          value={note}
          onChange={(e) => onNoteChange(e.target.value)}
          placeholder={`Notes for ${MONTH_NAMES[month]}...`}
          className="w-full h-full min-h-[200px] resize-none bg-transparent lined-paper text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none leading-[28px] pt-[12px] px-4 transition-all duration-200 group-focus:ring-1 group-focus:ring-primary/30"
        />
      </div>
    </div>
  );
};

export default CalendarNotes;
