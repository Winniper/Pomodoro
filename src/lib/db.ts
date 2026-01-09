import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import logger from './logger';

if (!process.env.DATABASE_URL) {
    logger.error('DB', 'DATABASE_URL environment variable is not set');
    throw new Error('DATABASE_URL environment variable is not set');
}

logger.info('DB', 'Initializing database connection...');
const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql);
logger.info('DB', 'Database connection established');
