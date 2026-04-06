import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, Image } from 'react-native';
import { Audio } from 'expo-av';
import { colors } from '../theme/colors';

export const NoteCard = ({ item, onDelete, onEdit }: any) => {
    const [isPlaying, setIsPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const soundRef = useRef<Audio.Sound | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const loadSound = async () => {
        if (!item.audioPath) return;

        const sound = new Audio.Sound();
        try {
            await sound.loadAsync({ uri: item.audioPath }, { shouldPlay: false });
            soundRef.current = sound;
        } catch (error) {
            console.error('Помилка завантаження аудіо:', error);
        }
    };

    useEffect(() => {
        if (item.type === 'voice') {
            loadSound();
        }

        return () => {
            if (soundRef.current) {
                soundRef.current.unloadAsync();
                soundRef.current = null;
            }
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [item.audioPath]);

    const togglePlay = async () => {
        if (!soundRef.current) return;

        try {
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: true,
                staysActiveInBackground: false,
                shouldDuckAndroid: true,
                playThroughEarpieceAndroid: false,
            });
        } catch (modeErr) {
            console.warn('Не вдалося встановити режим аудіо:', modeErr);
        }

        if (isPlaying) {
            await soundRef.current.pauseAsync();
            setIsPlaying(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
        } else {
            await soundRef.current.playAsync();
            setIsPlaying(true);

            intervalRef.current = setInterval(async () => {
                const status = await soundRef.current?.getStatusAsync();
                if (status?.isLoaded) {
                    setProgress(status.positionMillis / Math.max(status.durationMillis || 1, 1));
                    if (status.didJustFinish) {
                        setIsPlaying(false);
                        setProgress(0);
                        if (intervalRef.current) clearInterval(intervalRef.current);
                    }
                }
            }, 200);
        }
    };

    const handleLongPress = () => {
        Alert.alert(
            'Дії з нотаткою',
            '',
            [
                { text: 'Скасувати', style: 'cancel' },
                { text: 'Редагувати', onPress: () => onEdit(item) },
                { text: 'Видалити', onPress: () => onDelete(item.id), style: 'destructive' },
            ]
        );
    };

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onEdit(item)}
            onLongPress={handleLongPress}
            delayLongPress={400}
            activeOpacity={0.7}
        >
            <View style={styles.header}>
                <Text style={styles.typeTag}>{item.type === 'voice' ? '● АУДІО' : '— ТЕКСТ'}</Text>
                <Text style={styles.time}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
            </View>

            <Text style={styles.title}>{item.title ?? 'Без назви'}</Text>

            {item.imagePath && (
                <Image source={{ uri: item.imagePath }} style={styles.noteImage} />
            )}

            <Text style={styles.content} numberOfLines={item.type === 'voice' ? 1 : 3}>
                {item.type === 'voice'
                    ? 'Голосовий запис...'
                    : item.content
                        ? item.content
                        : 'Немає тексту'}
            </Text>

            {item.type === 'voice' && (
                <View style={styles.audioRow}>
                    <TouchableOpacity style={styles.audioButton} onPress={togglePlay}>
                        <Text style={styles.audioButtonText}>{isPlaying ? 'Пауза' : 'Грати'}</Text>
                    </TouchableOpacity>
                    <View style={styles.progressBase}>
                        <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
                    </View>
                </View>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        width: '100%',
        borderRadius: 20,
        borderWidth: 2,
        borderColor: colors.border,
        padding: 20,
        marginBottom: 16,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    typeTag: {
        color: colors.text,
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 1,
    },
    time: {
        color: colors.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
    },
    title: {
        color: colors.accent,
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    content: {
        color: colors.text,
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 8,
    },
    audioRow: {
        flexDirection: 'column',
        gap: 8,
    },
    audioButton: {
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingVertical: 6,
        paddingHorizontal: 12,
    },
    audioButtonText: {
        color: colors.text,
        fontSize: 12,
        fontWeight: 'bold',
    },
    progressBase: {
        height: 4,
        width: '100%',
        backgroundColor: colors.bgOverlay,
        borderRadius: 2,
        overflow: 'hidden',
        marginTop: 6,
    },
    progressFill: {
        height: '100%',
        backgroundColor: colors.primary,
    },
    noteImage: {
        width: '100%',
        height: 180,
        borderRadius: 14,
        marginBottom: 10,
        borderWidth: 2,
        borderColor: colors.border,
        resizeMode: 'cover',
    },
});