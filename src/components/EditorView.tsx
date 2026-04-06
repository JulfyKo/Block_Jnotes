import { useEffect, useState } from 'react';
import { View, StyleSheet, TextInput, Text, TouchableOpacity, KeyboardAvoidingView, Platform, Image, ScrollView, Keyboard } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '../theme/colors';
import { useUIStore } from '../store/useUIStore';
import { db } from '../db/client';
import { notes } from '../db/schema';
import { eq } from 'drizzle-orm';

interface EditorViewProps {
    isVisible: boolean;
    editingNoteId: string | null;
    selectedDate: string;
    onSaved: () => void;
}

export const EditorView = ({ isVisible, editingNoteId, selectedDate, onSaved }: EditorViewProps) => {
    const { closeNoteInput } = useUIStore();
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [imagePath, setImagePath] = useState<string | null>(null);
    const [noteType, setNoteType] = useState<'text' | 'voice'>('text');

    useEffect(() => {
        if (!isVisible) {
            setTitle('');
            setContent('');
            setImagePath(null);
            setNoteType('text');
            return;
        }

        if (!editingNoteId) {
            setTitle('');
            setContent('');
            setImagePath(null);
            setNoteType('text');
            return;
        }

        (async () => {
            const [record] = await db.select().from(notes).where(eq(notes.id, editingNoteId));
            if (record) {
                setTitle(record.title ?? '');
                setContent(record.content ?? '');
                setImagePath(record.imagePath ?? null);
                setNoteType(record.type === 'voice' ? 'voice' : 'text');
            }
        })();
    }, [isVisible, editingNoteId]);

    if (!isVisible) return null;

    const addPhoto = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.7,
        });

        if (!result.canceled) {
            setImagePath(result.assets[0].uri);
        }
    };

    const saveNote = async () => {
        const now = Date.now();
        const day = selectedDate || new Date().toISOString().split('T')[0];
        const trimmedTitle = title.trim();
        const trimmedContent = content.trim();
        const safeImagePath = imagePath || '';

        const saveTitle = trimmedTitle || 'Без назви';
        const saveContent = trimmedContent || '';

        try {
            if (editingNoteId) {
                await db.update(notes).set({
                    title: saveTitle,
                    content: saveContent,
                    imagePath: safeImagePath,
                    timestamp: now,
                    date: day,
                }).where(eq(notes.id, editingNoteId));
            } else {
                await db.insert(notes).values({
                    id: Math.random().toString(36).substring(2),
                    title: saveTitle,
                    content: saveContent,
                    type: 'text',
                    audioPath: '',
                    imagePath: safeImagePath,
                    timestamp: now,
                    date: day,
                });
            }

            closeNoteInput();
            onSaved();
        } catch (err) {
            console.error('Помилка збереження нотатки:', err);
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.overlay}
        >
            <View style={styles.modal}>
                <Text style={styles.modalTitle}>{editingNoteId ? 'Редагувати нотатку' : 'Нова нотатка'}</Text>

                <TextInput
                    style={styles.titleInput}
                    placeholder="Заголовок"
                    placeholderTextColor={colors.textSecondary}
                    value={title}
                    onChangeText={setTitle}
                    returnKeyType="next"
                />

                <TextInput
                    style={styles.contentInput}
                    placeholder="Текст нотатки..."
                    placeholderTextColor={colors.textSecondary}
                    multiline
                    textAlignVertical="top"
                    value={content}
                    onChangeText={setContent}
                />

                {imagePath && (
                    <View style={styles.previewContainer}>
                        <Image source={{ uri: imagePath }} style={styles.preview} />
                        <TouchableOpacity style={styles.delImg} onPress={() => setImagePath(null)}>
                            <Text style={{ color: '#FFF' }}>✕</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <TouchableOpacity style={styles.photoBtn} onPress={addPhoto}>
                    <Text style={styles.photoBtnText}>+ ДОДАТИ ФОТО</Text>
                </TouchableOpacity>


                <View style={styles.actions}>
                    <TouchableOpacity style={styles.backBtn} onPress={closeNoteInput}>
                        <Text style={styles.backText}>НАЗАД</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.confirmBtn} onPress={saveNote}>
                        <Text style={styles.confirmText}>ПІДТВЕРДИТИ</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.65)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 999,
    },
    modal: {
        width: '90%',
        height: '70%',
        backgroundColor: colors.surface,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: colors.border,
        padding: 16,
    },
    modalTitle: {
        color: colors.text,
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    titleInput: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        color: colors.text,
        padding: 10,
        marginBottom: 10,
        fontSize: 16,
    },
    contentInput: {
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        backgroundColor: colors.background,
        color: colors.text,
        fontSize: 16,
        flex: 1,
        padding: 10,
        marginBottom: 10,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    btn: {
        flex: 1,
        marginHorizontal: 4,
        paddingVertical: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
    },
    btnText: {
        color: colors.text,
        fontWeight: 'bold',
    },
    previewContainer: {
        marginTop: 20,
        position: 'relative',
    },
    preview: {
        width: '100%',
        height: 220,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: colors.border,
    },
    delImg: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: colors.danger,
        width: 30,
        height: 30,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
    },
    photoBtn: {
        borderWidth: 2,
        borderColor: colors.border,
        padding: 14,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 20,
    },
    photoBtnText: {
        color: colors.accent,
        fontWeight: '900',
        letterSpacing: 1,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    backBtn: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: colors.border,
        flex: 0.45,
        alignItems: 'center',
    },
    backText: {
        color: colors.textSecondary,
        fontWeight: 'bold',
    },
    confirmBtn: {
        backgroundColor: colors.accent,
        padding: 16,
        borderRadius: 16,
        flex: 0.45,
        alignItems: 'center',
    },
    confirmText: {
        color: '#000',
        fontWeight: '900',
    },
    voiceNoteHint: {
        marginTop: 10,
        color: colors.accent,
        fontSize: 12,
        textAlign: 'center',
    },
});