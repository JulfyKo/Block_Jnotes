import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';
import { db } from '../db/client';
import { notes } from '../db/schema';
import { eq } from 'drizzle-orm';

const SwipeableCard = ({ item, onDelete }: { item: any; onDelete: () => void }) => {
    const handleDelete = async () => {
        await db.delete(notes).where(eq(notes.id, item.id));
        onDelete();
    };

    return (
        <View style={styles.card}>
            <View style={styles.content}>
                <Text style={styles.cardType}>{item.type === 'voice' ? 'ГОЛОС' : 'ТЕКСТ'}</Text>
                <Text style={styles.cardContent}>{item.audioPath ? '🎤 Голосова нотатка' : item.content}</Text>
            </View>
            <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Text style={styles.deleteText}>Видалити</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        flexDirection: 'row',
        alignItems: 'center',
    },
    content: { flex: 1 },
    cardType: {
        color: colors.textSecondary,
        fontSize: 12,
        fontWeight: 'bold',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    cardContent: {
        color: colors.text,
        fontSize: 16,
    },
    deleteButton: {
        backgroundColor: 'red',
        padding: 10,
        borderRadius: 8,
    },
    deleteText: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
});

export default SwipeableCard;
