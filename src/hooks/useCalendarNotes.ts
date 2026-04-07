import { useState, useEffect } from "react";

const STORAGE_KEY = "wall-calendar-notes";

interface NotesStore {
  [monthKey: string]: string;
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

  const monthKey = `${year}-${month}`;
  const currentNote = notes[monthKey] || "";

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const setNote = (text: string) => {
    setNotes((prev) => ({ ...prev, [monthKey]: text }));
  };

  return { currentNote, setNote };
}
