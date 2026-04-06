import { StyleSheet, TouchableOpacity, Text } from 'react-native';
import { colors } from '../theme/colors';
import { useUIStore } from '../store/useUIStore';
import { useVoiceStore } from '../store/useVoiceStore';

export const AddButton = ({ selectedDate, onSave }: { selectedDate: string; onSave: () => void }) => {
    const { openNoteInput } = useUIStore();
    const { startRecording, stopRecording, isRecording } = useVoiceStore();

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            style={[
                styles.fab,
                {
                    backgroundColor: isRecording ? colors.danger : colors.background,
                    borderColor: isRecording ? colors.danger : colors.border,
                },
            ]}
            onPress={() => {
                if (!isRecording) openNoteInput();
            }}
            onLongPress={startRecording}
            onPressOut={() => {
                if (isRecording) {
                    stopRecording(selectedDate, onSave);
                }
            }}
            delayLongPress={250}
        >
            <Text style={[styles.icon, isRecording && { color: '#FFF' }]}>{isRecording ? '●' : '+'}</Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        zIndex: 999,
        width: 64,
        height: 64,
        borderRadius: 24,
        borderWidth: 3,
        justifyContent: 'center',
        alignItems: 'center',
    },
    icon: { color: colors.text, fontSize: 32, fontWeight: '400' }
});