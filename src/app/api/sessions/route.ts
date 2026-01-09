import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { pomodoroSession } from '@/lib/schema';
import { eq, gte, and, desc } from 'drizzle-orm';
import { headers } from 'next/headers';

// POST: Save completed timer session
export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { type, duration } = body;

        if (!type || !duration) {
            return NextResponse.json({ error: 'Missing type or duration' }, { status: 400 });
        }

        const id = crypto.randomUUID();
        await db.insert(pomodoroSession).values({
            id,
            userId: session.user.id,
            type,
            duration,
            completedAt: new Date(),
        });

        return NextResponse.json({ success: true, id });
    } catch (error) {
        console.error('Error saving session:', error);
        return NextResponse.json({ error: 'Failed to save session' }, { status: 500 });
    }
}

// GET: Fetch last 7 days of sessions
export async function GET() {
    try {
        const session = await auth.api.getSession({
            headers: await headers(),
        });

        if (!session?.user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const sessions = await db
            .select()
            .from(pomodoroSession)
            .where(
                and(
                    eq(pomodoroSession.userId, session.user.id),
                    gte(pomodoroSession.completedAt, sevenDaysAgo)
                )
            )
            .orderBy(desc(pomodoroSession.completedAt));

        // Aggregate stats
        const stats = {
            totalFocusTime: 0,
            totalBreakTime: 0,
            focusSessions: 0,
            breakSessions: 0,
            dailyStats: {} as Record<string, { focus: number; break: number }>,
        };

        sessions.forEach((s) => {
            const dateKey = new Date(s.completedAt).toISOString().split('T')[0];
            if (!stats.dailyStats[dateKey]) {
                stats.dailyStats[dateKey] = { focus: 0, break: 0 };
            }

            if (s.type === 'focus') {
                stats.totalFocusTime += s.duration;
                stats.focusSessions += 1;
                stats.dailyStats[dateKey].focus += s.duration;
            } else {
                stats.totalBreakTime += s.duration;
                stats.breakSessions += 1;
                stats.dailyStats[dateKey].break += s.duration;
            }
        });

        return NextResponse.json(stats);
    } catch (error) {
        console.error('Error fetching sessions:', error);
        return NextResponse.json({ error: 'Failed to fetch sessions' }, { status: 500 });
    }
}
