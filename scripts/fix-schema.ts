// Script to fix the email_verified column type
import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const sql = neon(process.env.DATABASE_URL!);

async function fixSchema() {
    console.log('Fixing email_verified column type...');

    try {
        // First, drop dependent tables (order matters due to foreign keys)
        console.log('Dropping dependent tables...');
        await sql`DROP TABLE IF EXISTS pomodoro_session CASCADE`;
        await sql`DROP TABLE IF EXISTS verification CASCADE`;
        await sql`DROP TABLE IF EXISTS account CASCADE`;
        await sql`DROP TABLE IF EXISTS session CASCADE`;
        await sql`DROP TABLE IF EXISTS "user" CASCADE`;

        console.log('All tables dropped. Run npx drizzle-kit push to recreate.');
    } catch (error) {
        console.error('Error:', error);
    }
}

fixSchema();
