import { useState, useEffect } from "react";
import { CalendarDay } from "@/lib/calendar-utils";

const STORAGE_KEY = "wall-calendar-notes";
const RANGE_NOTES_KEY = "wall-calendar-range-notes";
const SINGLE_DATE_NOTES_KEY = "wall-calendar-single-date-notes";

interface NotesStore {
  [monthKey: string]: string;
}

export interface RangeNote {
  startDate: string;
  endDate: string;
  text: string;
  createdAt: number;
}

export interface SingleDateNote {
  date: string;
  text: string;
  createdAt: number;
}

interface RangeNotesStore {
  [rangeKey: string]: RangeNote;
}

interface SingleDateNotesStore {
  [dateKey: string]: SingleDateNote;
}

export function useCalendarNotes(year: number, month: number) {
  const [notes, setNotes] = useState<NotesStore>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [rangeNotes, setRangeNotes] = useState<RangeNotesStore>(() => {
    try {
      const stored = localStorage.getItem(RANGE_NOTES_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const [singleDateNotes, setSingleDateNotes] = useState<SingleDateNotesStore>(() => {
    try {
      const stored = localStorage.getItem(SINGLE_DATE_NOTES_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const monthKey = `${year}-${month}`;
  const currentNote = notes[monthKey] || "";

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(RANGE_NOTES_KEY, JSON.stringify(rangeNotes));
  }, [rangeNotes]);

  useEffect(() => {
    localStorage.setItem(SINGLE_DATE_NOTES_KEY, JSON.stringify(singleDateNotes));
  }, [singleDateNotes]);

  const setNote = (text: string) => {
    setNotes((prev) => ({ ...prev, [monthKey]: text }));
  };

  const saveRangeNote = (startDay: CalendarDay, endDay: CalendarDay, text: string) => {
    const startStr = `${startDay.year}-${startDay.month}-${startDay.date}`;
    const endStr = `${endDay.year}-${endDay.month}-${endDay.date}`;
    const rangeKey = `${startStr}__${endStr}`;

    setRangeNotes((prev) => ({
      ...prev,
      [rangeKey]: {
        startDate: startStr,
        endDate: endStr,
        text,
        createdAt: Date.now(),
      },
    }));
  };

  const deleteRangeNote = (rangeKey: string) => {
    setRangeNotes((prev) => {
      const { [rangeKey]: _, ...rest } = prev;
      return rest;
    });
  };

  const getRangeNotesForMonth = (year: number, month: number): RangeNote[] => {
    return Object.values(rangeNotes).filter((note) => {
      const [startYear, startMonth] = note.startDate.split("-").map(Number);
      const [endYear, endMonth] = note.endDate.split("-").map(Number);
      return (
        (startYear === year && startMonth === month) ||
        (endYear === year && endMonth === month) ||
        (startYear < year && endYear > year) ||
        (startYear === year && startMonth < month && endYear === year && endMonth > month)
      );
    });
  };

  const hasRangeNoteOnDay = (day: CalendarDay): boolean => {
    const dayStr = `${day.year}-${day.month}-${day.date}`;
    return Object.values(rangeNotes).some((note) => {
      const startTime = new Date(
        parseInt(note.startDate.split("-")[0]),
        parseInt(note.startDate.split("-")[1]),
        parseInt(note.startDate.split("-")[2])
      ).getTime();
      const endTime = new Date(
        parseInt(note.endDate.split("-")[0]),
        parseInt(note.endDate.split("-")[1]),
        parseInt(note.endDate.split("-")[2])
      ).getTime();
      const dayTime = new Date(day.year, day.month, day.date).getTime();
      return dayTime >= startTime && dayTime <= endTime;
    });
  };

  const saveSingleDateNote = (day: CalendarDay, text: string) => {
    const dateStr = `${day.year}-${day.month}-${day.date}`;
    setSingleDateNotes((prev) => ({
      ...prev,
      [dateStr]: {
        date: dateStr,
        text,
        createdAt: Date.now(),
      },
    }));
  };

  const deleteSingleDateNote = (dateKey: string) => {
    setSingleDateNotes((prev) => {
      const { [dateKey]: _, ...rest } = prev;
      return rest;
    });
  };

  const getSingleDateNote = (day: CalendarDay): SingleDateNote | undefined => {
    const dateStr = `${day.year}-${day.month}-${day.date}`;
    return singleDateNotes[dateStr];
  };

  const hasSingleDateNote = (day: CalendarDay): boolean => {
    const dateStr = `${day.year}-${day.month}-${day.date}`;
    return dateStr in singleDateNotes;
  };

  return {
    currentNote,
    setNote,
    rangeNotes,
    saveRangeNote,
    deleteRangeNote,
    getRangeNotesForMonth,
    hasRangeNoteOnDay,
    singleDateNotes,
    saveSingleDateNote,
    deleteSingleDateNote,
    getSingleDateNote,
    hasSingleDateNote,
  };
}
