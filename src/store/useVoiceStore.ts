import { create } from 'zustand';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { db } from '../db/client';
import { notes } from '../db/schema';

interface VoiceState {
    isRecording: boolean;
    recordingInstance: Audio.Recording | null;
    selectedDate: string | null;
    startRecording: () => void;
    stopRecording: (selectedDate?: string, onSuccess?: () => void) => void;
    setSelectedDate: (date: string) => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
    isRecording: false,
    recordingInstance: null,
    selectedDate: null,

    setSelectedDate: (date: string) => set({ selectedDate: date }),

    startRecording: async () => {
        try {
            const { granted } = await Audio.requestPermissionsAsync();
            if (!granted) return;

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording } = await Audio.Recording.createAsync(
                Audio.RecordingOptionsPresets.HIGH_QUALITY
            );

            set({ recordingInstance: recording, isRecording: true });
        } catch (err) {
            console.error('Помилка старту запису:', err);
        }
    },

    stopRecording: async (selectedDate, onSuccess) => {
        const { recordingInstance } = get();
        if (!recordingInstance) return;

        set({ isRecording: false });

        try {
            await recordingInstance.stopAndUnloadAsync();
            const uri = recordingInstance.getURI();

            if (uri) {
                const fileName = `voice_${Date.now()}.m4a`;
                const newPath = `${(FileSystem as any).documentDirectory}${fileName}`;
                await (FileSystem as any).moveAsync({ from: uri, to: newPath });

                const insertedDate = selectedDate || get().selectedDate || new Date().toISOString().split('T')[0];
                await db.insert(notes).values({
                    id: Math.random().toString(36).substring(2),
                    title: 'Голосовий запис',
                    content: '',
                    type: 'voice',
                    audioPath: `${newPath}`,
                    imagePath: '',
                    timestamp: Date.now(),
                    date: insertedDate,
                });

                if (onSuccess) onSuccess();
            }
        } catch (err) {
            console.error('Помилка зупинки запису:', err);
        } finally {
            set({ recordingInstance: null });
        }
    },
}));