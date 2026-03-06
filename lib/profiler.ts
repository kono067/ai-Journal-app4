import { db } from "./db";
import { getModel } from "./gemini";

export async function updateUserProfile(userId: string, userApiKey?: string) {
    try {
        // 1. Fetch recent diary entries and memos
        const diaryEntries = await db.execute({
            sql: "SELECT content, ai_response FROM diary_entries WHERE user_id = ? ORDER BY created_at DESC LIMIT 10",
            args: [userId],
        });

        const memos = await db.execute({
            sql: "SELECT content FROM memos WHERE user_id = ? ORDER BY created_at DESC LIMIT 10",
            args: [userId],
        });

        if (diaryEntries.rows.length === 0 && memos.rows.length === 0) return;

        // 2. Prepare content for AI analysis
        const combinedContent = [
            ...diaryEntries.rows.map((r: any) => `Diary: ${r.content}\nAI: ${r.ai_response}`),
            ...memos.rows.map((r: any) => `Memo: ${r.content}`)
        ].join("\n\n---\n\n");

        // 3. Use Gemini to summarize/profile the user
        const profilerModel = getModel(userApiKey);
        if (!profilerModel) return;

        const prompt = `あなたは「日記の所有者」という人物を深く理解するためのプロファイリングAIです。
以下の日記の断片とメモを分析し、ユーザーの現在の「状態」「価値観」「性格の傾向」「悩み」「目標」などを、今後のAI相談に役立つ形で1000文字程度の日本語でまとめてください。

【分析するデータ】
${combinedContent}

【アウトプット形式】
以下の項目を網羅して記述してください：
- 基本的な性格・思考の傾向
- 大切にしている価値観
- 現在の主なテーマ（悩みや関心事）
- AIとして接する際に留意すべき点`;

        const result = await profilerModel.generateContent(prompt);
        const insights = result.response.text();

        // 4. Update the user_profiles table
        const now = new Date().toISOString();
        await db.execute({
            sql: `INSERT INTO user_profiles (user_id, insights, updated_at) 
                  VALUES (?, ?, ?)
                  ON CONFLICT(user_id) DO UPDATE SET 
                  insights = excluded.insights,
                  updated_at = excluded.updated_at`,
            args: [userId, insights, now],
        });

        console.log(`User profile updated for user: ${userId}`);
    } catch (error) {
        console.error("Failed to update user profile:", error);
    }
}
