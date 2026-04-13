import { Link } from "react-router-dom";
import { Mail, ArrowLeft } from "lucide-react";

export default function VerifyEmail() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Ana Sayfa
        </Link>

        <div className="glass rounded-2xl p-8 text-center glow-primary">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Mail className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold">E-postanızı Doğrulayın</h1>
          <p className="mt-3 text-muted-foreground">
            Size bir doğrulama bağlantısı gönderdik. Lütfen e-postanızı kontrol edin ve bağlantıya tıklayın.
          </p>
          <Link to="/login" className="mt-6 inline-block text-sm text-primary hover:underline">
            Giriş sayfasına dön
          </Link>
        </div>
      </div>
    </div>
  );
}
