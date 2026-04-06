import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import BottomSheet, { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { colors } from '../theme/colors';
import { db } from '../db/client';
import { notes } from '../db/schema';
import { eq } from 'drizzle-orm';
import { useUIStore } from '../store/useUIStore';

export const QuickNoteSheet = ({ onSave, selectedDate, items }: any) => {
    const bottomSheetRef = useRef<BottomSheet>(null);
    const { isNoteInputOpen, closeNoteInput, editingNoteId } = useUIStore();
    const [text, setText] = useState('');

    useEffect(() => {
        if (isNoteInputOpen) {
            if (editingNoteId) {
                const noteToEdit = items.find((n: any) => n.id === editingNoteId);
                setText(noteToEdit?.content || '');
            } else {
                setText('');
            }
            bottomSheetRef.current?.expand();
        } else {
            bottomSheetRef.current?.close();
        }
    }, [isNoteInputOpen, editingNoteId, items]);

    const handleSave = async () => {
        if (!text.trim()) return;

        if (editingNoteId) {
            await db.update(notes)
                .set({ content: text.trim() })
                .where(eq(notes.id, editingNoteId));
        } else {
            await db.insert(notes).values({
                id: Math.random().toString(36).substring(7),
                type: 'text',
                content: text.trim(),
                timestamp: Date.now(),
                date: selectedDate,
            });
        }

        setText('');
        closeNoteInput();
        onSave();
    };

    return (
        <BottomSheet
            ref={bottomSheetRef}
            index={-1}
            snapPoints={['60%']}
            enablePanDownToClose
            onClose={closeNoteInput}
            backgroundStyle={{ backgroundColor: colors.surface }}
            handleIndicatorStyle={{ backgroundColor: colors.accent }}
        >
            <View style={styles.container}>
                <Text style={styles.header}>Нова нотатка ({selectedDate})</Text>
                <BottomSheetTextInput
                    style={styles.input}
                    placeholder="Пиши сюди..."
                    placeholderTextColor="#666"
                    value={text}
                    onChangeText={setText}
                    multiline
                />
                <TouchableOpacity style={styles.btn} onPress={handleSave}>
                    <Text style={styles.btnText}>Зберегти</Text>
                </TouchableOpacity>
            </View>
        </BottomSheet>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    header: { color: colors.accent, fontSize: 12, marginBottom: 10, fontWeight: 'bold' },
    input: { color: '#FFF', fontSize: 18, flex: 1, textAlignVertical: 'top' },
    btn: { backgroundColor: colors.accent, padding: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    btnText: { color: '#FFF', fontWeight: 'bold' }
});