import { StyleSheet, View, Text } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS
} from 'react-native-reanimated';
import { colors } from '../theme/colors';
import { useWorkoutStore } from '../store/useWorkoutStore';
import { useVoiceStore } from '../store/useVoiceStore';
import { useUIStore } from '../store/useUIStore';

export const SmartFAB = () => {
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const isPressed = useSharedValue(false);

    const { startRecording, stopRecording } = useVoiceStore();

    const openNoteInput = useUIStore((state) => state.openNoteInput);

    const startWorkout = useWorkoutStore((state) => state.startWorkout);
    const triggerAction = (action: string) => {
        if (action === 'startWorkout') {
            startWorkout();
        } else {
            console.log(`Викликано дію: ${action}`);
        }
    };

    const pan = Gesture.Pan()
        .onBegin(() => {
            isPressed.value = true;
        })
        .onUpdate((event) => {
            translateX.value = event.translationX;
            translateY.value = event.translationY;
        })
        .onEnd((event) => {
            runOnJS(stopRecording)();
            const THRESHOLD = 50;

            if (event.translationY < -THRESHOLD) {
                runOnJS(triggerAction)('startWorkout');
            } else if (event.translationX < -THRESHOLD) {
                runOnJS(triggerAction)('openCalendar');
            } else if (event.translationX > THRESHOLD) {
                runOnJS(triggerAction)('openStats');
            }

            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
            isPressed.value = false;
        });

    const tap = Gesture.Tap()
        .onEnd(() => {
            runOnJS(openNoteInput)();
        });

    const longPress = Gesture.LongPress()
        .onStart(() => {
            runOnJS(startRecording)();
        })
        .onEnd(() => {
            runOnJS(stopRecording)();
        });

    const composedGesture = Gesture.Simultaneous(tap, Gesture.Simultaneous(longPress, pan));

    const animatedStyle = useAnimatedStyle(() => {
        return {
            transform: [
                { translateX: translateX.value },
                { translateY: translateY.value },
                { scale: withSpring(isPressed.value ? 1.1 : 1) }
            ],
        };
    });

    return (
        <View style={styles.position}>
            <GestureDetector gesture={composedGesture}>
                <Animated.View style={[styles.fab, animatedStyle]}>
                    <Animated.Text style={styles.icon}>+</Animated.Text>
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

const styles = StyleSheet.create({
    position: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        zIndex: 100,
    },
    fab: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.surface,
        borderWidth: 2,
        borderColor: colors.accent,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.accent,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    icon: {
        color: colors.accent,
        fontSize: 32,
        fontWeight: '300',
    },
});