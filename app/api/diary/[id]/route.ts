import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

import { headers } from "next/headers";

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session) {
        return NextResponse.json({ error: "Unauthorized. Please enable cookies." }, { status: 401 });
    }

    const { id } = await params;

    try {
        // Check ownership first
        const check = await db.execute({
            sql: "SELECT id FROM diary_entries WHERE id = ? AND user_id = ?",
            args: [id, session.user.id],
        });

        if (check.rows.length === 0) {
            return NextResponse.json({ error: "Entry not found or unauthorized" }, { status: 404 });
        }

        await db.execute({
            sql: "DELETE FROM diary_entries WHERE id = ?",
            args: [id],
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("DB Delete Error:", error);
        return NextResponse.json({ error: "Failed to delete entry" }, { status: 500 });
    }
}
