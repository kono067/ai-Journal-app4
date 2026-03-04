import { LogIn, Sparkles, Shield, Zap } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-20 py-10">
      {/* Hero Section */}
      <section className="flex flex-col items-center text-center gap-6 max-w-3xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight bg-gradient-to-b from-foreground to-muted-foreground bg-clip-text text-transparent leading-tight">
          AIがあなたの半日を、<br />深い気づきに変える。
        </h1>
        <p className="text-xl text-muted-foreground leading-relaxed">
          単なる記録ではありません。Gemini 搭載の「分析役」AIが、<br />
          あなたの事実・行動・選択を鋭く問い直し、言語化を助けます。
        </p>
        <Link href="/diary" className="mt-4">
          <button className="group relative px-8 py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg">
            <span className="flex items-center gap-2">
              今すぐ始める <Sparkles className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </Link>
      </section>

      {/* Features Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 rounded-3xl border border-border bg-card/30 hover:bg-card/50 transition-colors group">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground">AI「分析役」</h3>
          <p className="text-muted-foreground leading-relaxed">
            共感に留まらず、あなたの行動の背景や選択の理由を深掘りする一つの質問を投げかけます。
          </p>
        </div>

        <div className="p-8 rounded-3xl border border-border bg-card/30 hover:bg-card/50 transition-colors group">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground">セキュアな設計</h3>
          <p className="text-muted-foreground leading-relaxed">
            APIキーは AES-256-GCM で暗号化。あなたのプライベートな思考は、あなた自身の管理下にあります。
          </p>
        </div>

        <div className="p-8 rounded-3xl border border-border bg-card/30 hover:bg-card/50 transition-colors group">
          <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-foreground">爆速な体験</h3>
          <p className="text-muted-foreground leading-relaxed">
            Gemini 2.0 Flash による低遅延なレスポンス。Next.js の最新技術で快適に動作します。
          </p>
        </div>
      </section>
    </div>
  );
}
