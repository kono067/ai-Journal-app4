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
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    try {
        await db.execute({
            sql: "DELETE FROM memos WHERE id = ? AND user_id = ?",
            args: [id, session.user.id],
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Memo Delete Error:", error);
        return NextResponse.json({ error: "Failed to delete memo" }, { status: 500 });
    }
}
