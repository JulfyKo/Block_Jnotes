import { create } from 'zustand';
// import { db } from '../db/client';
// import { workouts } from '../db/schema';
// import { eq } from 'drizzle-orm';

interface WorkoutState {
    activeWorkoutId: string | null;
    startTime: number | null;
    startWorkout: () => void;
    stopWorkout: () => void;
}

export const useWorkoutStore = create<WorkoutState>((set, get) => ({
    activeWorkoutId: null,
    startTime: null,

    startWorkout: async () => {
        // const id = Math.random().toString(36).substring(7);
        // const now = Date.now();

        // await db.insert(workouts).values({
        //   id,
        //   status: 'active',
        //   startTime: now,
        // });

        // set({ activeWorkoutId: id, startTime: now });
    },

    stopWorkout: async () => {
        // const { activeWorkoutId } = get();
        // if (!activeWorkoutId) return;

        // await db.update(workouts)
        //   .set({ status: 'completed', endTime: Date.now() })
        //   .where(eq(workouts.id, activeWorkoutId));

        // set({ activeWorkoutId: null, startTime: null });
    },
}));