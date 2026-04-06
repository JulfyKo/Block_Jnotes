import { useState, useEffect, useCallback } from 'react';
import { db } from './client';
import { notes } from './schema';
import { desc, eq } from 'drizzle-orm';

export const useNotes = () => {
  const [data, setData] = useState<any[]>([]);

  const fetchNotes = useCallback(async () => {
    const res = await db.select().from(notes).orderBy(desc(notes.timestamp));
    setData(res);
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  return { data, refetch: fetchNotes };
};

export const deleteNote = async (id: string) => {
  await db.delete(notes).where(eq(notes.id, id));
};