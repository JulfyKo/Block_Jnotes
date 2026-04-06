import { create } from 'zustand';

interface UIState {
    isNoteInputOpen: boolean;
    editingNoteId: string | null;
    openNoteInput: (id?: string | null) => void;
    closeNoteInput: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    isNoteInputOpen: false,
    editingNoteId: null,
    openNoteInput: (id = null) => set({ isNoteInputOpen: true, editingNoteId: id }),
    closeNoteInput: () => set({ isNoteInputOpen: false, editingNoteId: null }),
}));