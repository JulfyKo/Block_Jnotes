import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const notes = sqliteTable('notes', {
    id: text('id').primaryKey(),
    title: text('title'), // <-- Додали назву
    content: text('content'),
    type: text('type').notNull(), // 'text' | 'voice'
    audioPath: text('audio_path'),
    imagePath: text('image_path'), // <-- додано поле для збереження шляху фото
    timestamp: integer('timestamp').notNull(),
    date: text('date').notNull(), // Формат YYYY-MM-DD для фільтрації в календарі
});