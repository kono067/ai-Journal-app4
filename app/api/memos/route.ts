import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";
import { v4 as uuidv4 } from "uuid";

export async function GET(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const memos = await db.execute({
            sql: "SELECT * FROM memos WHERE user_id = ? ORDER BY created_at DESC",
            args: [session.user.id],
        });

        return NextResponse.json(memos.rows);
    } catch (error) {
        console.error("Memos Fetch Error:", error);
        return NextResponse.json({ error: "Failed to fetch memos" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { content } = await req.json();

    if (!content || !content.trim()) {
        return NextResponse.json({ error: "Content is required" }, { status: 400 });
    }

    try {
        const id = uuidv4();
        const now = new Date().toISOString();

        await db.execute({
            sql: "INSERT INTO memos (id, user_id, content, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
            args: [id, session.user.id, content, now, now],
        });

        return NextResponse.json({ id, content, created_at: now });
    } catch (error) {
        console.error("Memo Create Error:", error);
        return NextResponse.json({ error: "Failed to save memo" }, { status: 500 });
    }
}
