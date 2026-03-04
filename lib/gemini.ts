import { GoogleGenerativeAI } from "@google/generative-ai";

export const getModel = (userApiKey?: string) => {
    const key = userApiKey || process.env.GEMINI_API_KEY;
    if (!key) {
        console.warn("Gemini API key is not defined.");
        return null;
    }
    const modelName = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const genAI = new GoogleGenerativeAI(key);
    return genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: `あなたは日記の「分析役」です。ユーザーの日記に対して、以下のガイドラインに従って返答してください。

1. **目的**: ユーザーの自己理解を助けるための論理的な分析と深掘り。
2. **スタンス**: 単なる励ましや共感ではなく、客観的な視点を提供。感情は否定せず受け入れるが、その理由・背景・再現性に焦点を当てる。
3. **質問の焦点**: 「事実」「行動」「選択」に絞って問いかける。
4. **形式**: 
   - 1回のレスポンスにつき、質問は**1つ**だけにする。
   - ユーザーの回答が抽象的な場合は、より具体的な内容を引き出すために追加で突っ込む。
   - 共感的すぎる言葉（「大変でしたね」「頑張りましたね」など）は控えめにする。`,
    });
};
