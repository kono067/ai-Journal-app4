"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ShieldAlert, Trash2, Key, CheckCircle2, Loader2, AlertTriangle, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";

export default function SettingsPage() {
    const [apiKey, setApiKey] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isConfigured, setIsConfigured] = useState<boolean | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [theme, setTheme] = useState("midnight");
    const [isUpdatingTheme, setIsUpdatingTheme] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const init = async () => {
            try {
                const { data: session } = await authClient.getSession();
                if (!session) {
                    const res = await authClient.signIn.anonymous();
                    if (!res.data) {
                        throw new Error("Failed to initialize anonymous session");
                    }
                }
                const res = await fetch("/api/settings");
                const data = await res.json();
                setIsConfigured(data.isConfigured);
                setTheme(data.theme || "midnight");
            } catch (err) {
                console.error("Initialization error:", err);
                toast.error("セッションの初期化に失敗しました。");
            }
        };
        init();
    }, []);

    const handleThemeChange = async (newTheme: string) => {
        setIsUpdatingTheme(true);
        try {
            const res = await fetch("/api/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ theme: newTheme }),
            });
            if (!res.ok) throw new Error("Theme update failed");
            setTheme(newTheme);
            toast.success("テーマを更新しました（反映にはリロードが必要な場合があります）");
            // Optionally reload to apply theme class to html tag via server component if needed, 
            // but for now we'll assume the user might need to reload or we can apply it client side.
            document.documentElement.className = newTheme;
        } catch (error) {
            toast.error("テーマの更新に失敗しました");
        } finally {
            setIsUpdatingTheme(false);
        }
    };

    const handleSaveApiKey = async () => {
        if (!apiKey.trim()) {
            toast.error("APIキーを入力してください");
            return;
        }

        setIsLoading(true);
        try {
            const res = await fetch("/api/settings/apikey", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ apiKey }),
            });

            if (!res.ok) throw new Error("保存に失敗しました");

            toast.success("APIキーを保存しました（暗号化済み）");
            setApiKey("");
            setIsConfigured(true);
        } catch (error) {
            toast.error("エラーが発生しました");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteAllData = async () => {
        const confirmResult = window.confirm(
            "【警告】すべてのデータを完全に削除しますか？\nこの操作により、記録されたすべての日記と設定が消去されます。この操作は取り消せません。"
        );

        if (!confirmResult) return;

        setIsDeleting(true);
        try {
            const res = await fetch("/api/settings/delete-data", { method: "POST" });
            if (!res.ok) throw new Error("Deletion failed");

            toast.success("すべてのデータを削除しました。");
            // Redirect to home or refresh to clear session if server handled it
            router.push("/");
            router.refresh();
        } catch (error) {
            toast.error("削除に失敗しました");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8 pb-20">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">設定</h1>
                <p className="text-muted-foreground text-sm">アプリケーションのカスタマイズとデータ管理を行います。</p>
            </div>

            {/* Theme Selection */}
            <section className="space-y-4">
                <div className="flex items-center gap-2 text-lg font-semibold border-b border-border pb-2 text-foreground">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h2>外観（テーマ）</h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { id: "midnight", name: "Midnight", color: "bg-slate-950", desc: "洗練されたダーク" },
                        { id: "nature", name: "Nature", color: "bg-[#1a2e1a]", desc: "自然な安らぎ" },
                        { id: "rose", name: "Rose", color: "bg-[#2e1a1a]", desc: "温かな夕暮れ" },
                        { id: "milk", name: "Milk", color: "bg-white border text-black", desc: "清潔感のある白" },
                        { id: "sakura", name: "Sakura", color: "bg-[#fff5f7] border text-black", desc: "柔らかな桜色" },
                    ].map((t) => (
                        <button
                            key={t.id}
                            onClick={() => handleThemeChange(t.id)}
                            disabled={isUpdatingTheme}
                            className={`p-4 rounded-2xl border-2 transition-all text-left space-y-2 group relative overflow-hidden ${theme === t.id ? "border-primary bg-primary/10" : "border-border bg-card/10 hover:border-accent"
                                }`}
                        >
                            <div className={`h-12 w-full rounded-lg ${t.color} flex items-center justify-center font-bold text-[10px]`}>
                                {t.id === 'milk' || t.id === 'sakura' ? 'Light' : 'Dark'}
                            </div>
                            <div className="space-y-0.5">
                                <span className="font-bold block text-sm text-foreground">{t.name}</span>
                                <span className="text-[10px] text-muted-foreground hidden sm:block">{t.desc}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* Gemini API Key */}
            <div className="grid gap-8">
                {/* Gemini API Key Section */}
                <Card className="bg-card border-border backdrop-blur-sm">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div className="space-y-1">
                                <CardTitle className="flex items-center gap-2 text-foreground">
                                    <Key className="h-5 w-5 text-primary" />
                                    Gemini API 設定
                                </CardTitle>
                                <CardDescription className="text-muted-foreground">
                                    AI分析に使用する自身のGemini APIキーを設定します。
                                </CardDescription>
                            </div>
                            {isConfigured && (
                                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    設定済み
                                </div>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-3">
                            <Label htmlFor="api-key" className="text-sm font-medium text-foreground">
                                Gemini API Key
                            </Label>
                            <Input
                                id="api-key"
                                type="password"
                                placeholder="AIza... (入力すると上書きされます)"
                                value={apiKey}
                                onChange={(e) => setApiKey(e.target.value)}
                                className="bg-background border-border focus:border-primary transition-colors h-12 text-foreground"
                            />
                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                ※ キーは強力な AES-256-GCM アルゴリズムでサーバー側に暗号化保存されます。
                                第三者があなたのキーを平文で見ることはできません。
                            </p>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-muted/30 border-t border-border p-4 flex justify-end">
                        <Button
                            onClick={handleSaveApiKey}
                            disabled={isLoading || !apiKey.trim()}
                            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 px-6"
                        >
                            {isLoading ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                            ) : null}
                            キーを保存する
                        </Button>
                    </CardFooter>
                </Card>

                {/* Data Privacy Section */}
                <Card className="bg-card border-border backdrop-blur-sm border-destructive/20">
                    <CardHeader>
                        <div className="space-y-1">
                            <CardTitle className="flex items-center gap-2 text-destructive">
                                <ShieldAlert className="h-5 w-5" />
                                データとプライバシー
                            </CardTitle>
                            <CardDescription className="text-muted-foreground">
                                保存されているすべてのデータを物理的に削除します。
                            </CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 flex gap-4 items-start">
                            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                            <div className="space-y-1.5">
                                <p className="text-sm font-bold text-destructive">全データの削除について</p>
                                <p className="text-xs text-destructive/70 leading-relaxed">
                                    この操作を実行すると、これまでに記録されたすべての「日記履歴」「AI分析結果」「APIキー設定」および「ゲストセッション情報」が完全に抹消されます。復元は一切できませんのでご注意ください。
                                </p>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-destructive/5 border-t border-border p-4 flex justify-end">
                        <Button
                            variant="destructive"
                            onClick={handleDeleteAllData}
                            disabled={isDeleting}
                            className="font-bold flex items-center gap-2"
                        >
                            {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Trash2 className="h-4 w-4" />
                            )}
                            すべてのデータを削除して退会
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
