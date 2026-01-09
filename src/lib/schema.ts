import { pgTable, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';

// Better Auth required tables
export const user = pgTable('user', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()).$onUpdate(() => new Date()),
});

export const session = pgTable('session', {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()).$onUpdate(() => new Date()),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id').notNull().references(() => user.id),
});

export const account = pgTable('account', {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id').notNull().references(() => user.id),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { mode: 'date' }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { mode: 'date' }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()).$onUpdate(() => new Date()),
});

export const verification = pgTable('verification', {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { mode: 'date' }).notNull(),
    createdAt: timestamp('created_at', { mode: 'date' }).$defaultFn(() => new Date()),
    updatedAt: timestamp('updated_at', { mode: 'date' }).$defaultFn(() => new Date()).$onUpdate(() => new Date()),
});

// Custom table for tracking pomodoro sessions
export const pomodoroSession = pgTable('pomodoro_session', {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => user.id),
    type: text('type').notNull(), // 'focus' or 'break'
    duration: integer('duration').notNull(), // in seconds
    completedAt: timestamp('completed_at', { mode: 'date' }).notNull().$defaultFn(() => new Date()),
});
