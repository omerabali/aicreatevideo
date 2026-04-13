import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Video, Sparkles, Zap, Users, ArrowRight, Check, Play } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const features = [
  {
    icon: Sparkles,
    title: "AI Senaryo Üretimi",
    desc: "Tek bir istek ile 5 farklı yaratıcı senaryo oluşturun. Gemini AI en iyi senaryoları sizin için hazırlar.",
  },
  {
    icon: Video,
    title: "Sora Video Üretimi",
    desc: "Seçtiğiniz senaryo ile profesyonel AI videoları üretin. Gerçekçi influencer videoları saniyeler içinde.",
  },
  {
    icon: Zap,
    title: "Hızlı & Kolay",
    desc: "Kod bilgisi gerektirmez. İsteğinizi yazın, senaryonuzu seçin, videonuzu alın. Bu kadar basit.",
  },
  {
    icon: Users,
    title: "Hedef Kitle Odaklı",
    desc: "E-ticaret, restoran, fitness, dropshipping — her sektöre uygun içerik stratejileri.",
  },
];

const plans = [
  { name: "Starter", price: "Ücretsiz", videos: "1 video/ay", features: ["1 video üretimi", "5 senaryo/istek", "720p kalite"] },
  { name: "Pro", price: "₺299/ay", videos: "10 video/ay", features: ["10 video üretimi", "5 senaryo/istek", "1080p kalite", "Öncelikli destek"], popular: true },
  { name: "Agency", price: "₺899/ay", videos: "30 video/ay", features: ["30 video üretimi", "5 senaryo/istek", "1080p kalite", "API erişimi", "Özel destek"] },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="/Play Button 'A' Concept.png"
              alt="InfluencerAI Logo"
              className="h-8 w-8 object-contain"
            />
            <span className="font-display text-xl font-bold gradient-text">InfluencerAI Studio</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm">Giriş Yap</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Ücretsiz Dene</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 z-0">
          <img src={heroBg} alt="" className="h-full w-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          <div className="mx-auto max-w-3xl animate-slide-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-sm text-primary">
              <Sparkles className="h-4 w-4" /> AI Destekli Video Üretimi
            </div>
            <h1 className="font-display text-5xl font-bold leading-tight md:text-7xl">
              <span className="gradient-text">AI Influencer</span>
              <br />
              Videolarınızı Oluşturun
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
              Tek bir istek yazın, 5 farklı senaryo alın, en beğendiğinizi seçin ve profesyonel AI videosu üretin. Saniyeler içinde.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/register">
                <Button size="lg" className="gap-2 text-base px-8">
                  Ücretsiz Başla <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="gap-2 text-base px-8">
                <Play className="h-5 w-5" /> Nasıl Çalışır?
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-center font-display text-3xl font-bold md:text-4xl">
            Nasıl <span className="gradient-text">Çalışır?</span>
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-muted-foreground">
            3 basit adımda profesyonel influencer videoları oluşturun
          </p>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {[
              { step: "1", title: "İsteğinizi Yazın", desc: "Ne tür bir video istediğinizi kısaca açıklayın. Marka adı, sektör, hedef kitle belirtin." },
              { step: "2", title: "Senaryo Seçin", desc: "AI sizin için 5 farklı senaryo üretir. Enerjik, profesyonel, samimi — favori olanı seçin." },
              { step: "3", title: "Videonuzu Alın", desc: "Sora AI seçtiğiniz senaryoyu videoya dönüştürür. İndirin, paylaşın, büyüyün." },
            ].map((item) => (
              <div key={item.step} className="glass rounded-2xl p-8 text-center transition-all hover:glow-primary">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 font-display text-xl font-bold text-primary">
                  {item.step}
                </div>
                <h3 className="font-display text-xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-secondary/20">
        <div className="container mx-auto px-4">
          <h2 className="text-center font-display text-3xl font-bold md:text-4xl">
            Güçlü <span className="gradient-text">Özellikler</span>
          </h2>
          <div className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="glass rounded-2xl p-6 transition-all hover:glow-primary">
                <f.icon className="h-10 w-10 text-primary" />
                <h3 className="mt-4 font-display text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <h2 className="text-center font-display text-3xl font-bold md:text-4xl">
            Fiyatlandırma
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-center text-muted-foreground">
            Her bütçeye uygun planlar
          </p>

          <div className="mt-16 grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`glass rounded-2xl p-8 transition-all ${plan.popular ? "glow-primary ring-1 ring-primary/40 scale-105" : ""}`}
              >
                {plan.popular && (
                  <span className="mb-4 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                    Popüler
                  </span>
                )}
                <h3 className="font-display text-xl font-bold">{plan.name}</h3>
                <p className="mt-2 font-display text-3xl font-bold gradient-text">{plan.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">{plan.videos}</p>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-primary" /> {f}
                    </li>
                  ))}
                </ul>
                <Link to="/register" className="mt-8 block">
                  <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                    Başla
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="flex flex-col items-center justify-center gap-2">
            <div className="flex items-center gap-2">
              <img
                src="/Play Button 'A' Concept.png"
                alt="InfluencerAI Logo"
                className="h-6 w-6 object-contain"
              />
              <p className="font-display text-lg font-bold gradient-text">InfluencerAI Studio</p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">© 2026 Tüm hakları saklıdır.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
