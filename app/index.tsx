import { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { db } from '../src/db/client';
import { notes } from '../src/db/schema';
import { eq, desc } from 'drizzle-orm';
import { CalendarHeader } from '../src/components/CalendarHeader';
import { AddButton } from '../src/components/AddButton';
import { NoteCard } from '../src/components/NoteCard';
import { EditorView } from '../src/components/EditorView';
import { colors } from '../src/theme/colors';
import { useUIStore } from '../src/store/useUIStore';


export default function Home() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [items, setItems] = useState<any[]>([]);

  const { openNoteInput, isNoteInputOpen, editingNoteId } = useUIStore();

  const loadData = async () => {
    const res = await db.select().from(notes)
      .where(eq(notes.date, selectedDate))
      .orderBy(desc(notes.timestamp));
    setItems(res);
  };

  useEffect(() => { loadData(); }, [selectedDate]);

  return (
    <View style={styles.container}>
      <CalendarHeader onDateSelect={setSelectedDate}>
        <FlatList
          key="single-column"
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <NoteCard
              item={item}
              onDelete={async (id: string) => {
                await db.delete(notes).where(eq(notes.id, id));
                loadData();
              }}
              onEdit={(note: any) => openNoteInput(note.id)}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      </CalendarHeader>

      <AddButton selectedDate={selectedDate} onSave={loadData} />
      <EditorView
        isVisible={isNoteInputOpen}
        editingNoteId={editingNoteId}
        selectedDate={selectedDate}
        onSaved={loadData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 100 },
});