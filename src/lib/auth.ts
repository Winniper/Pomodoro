import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db } from './db';
import * as schema from './schema';
import logger from './logger';

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: 'pg',
        schema: {
            user: schema.user,
            session: schema.session,
            account: schema.account,
            verification: schema.verification,
        },
    }),
    emailAndPassword: {
        enabled: true,
    },
    session: {
        expiresIn: 60 * 60 * 24 * 7, // 7 days
        updateAge: 60 * 60 * 24, // 1 day
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    logger.info('Auth', 'Creating user - BEFORE hook');
                    logger.inspect('Auth', 'User data being inserted:', user);

                    // Check each field that might be a timestamp
                    const timestampFields = ['createdAt', 'updatedAt', 'emailVerified'];
                    for (const field of timestampFields) {
                        const value = (user as Record<string, unknown>)[field];
                        if (value !== undefined && value !== null) {
                            const isDate = value instanceof Date;
                            logger.debug('Auth', `Field "${field}": type=${typeof value}, isDate=${isDate}, value=${value}`);
                            if (!isDate && typeof value !== 'undefined') {
                                logger.error('Auth', `⚠️ TIMESTAMP ERROR: "${field}" is NOT a Date object!`, {
                                    type: typeof value,
                                    constructor: (value as object)?.constructor?.name,
                                    value: String(value),
                                });
                            }
                        }
                    }

                    return { data: user };
                },
                after: async (user) => {
                    logger.info('Auth', 'User created successfully - AFTER hook', { id: user.id, email: user.email });
                },
            },
        },
        session: {
            create: {
                before: async (session) => {
                    logger.info('Auth', 'Creating session - BEFORE hook');
                    logger.inspect('Auth', 'Session data:', session);
                    return { data: session };
                },
            },
        },
        account: {
            create: {
                before: async (account) => {
                    logger.info('Auth', 'Creating account - BEFORE hook');
                    logger.inspect('Auth', 'Account data:', account);
                    return { data: account };
                },
            },
        },
    },
});
