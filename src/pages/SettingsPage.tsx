import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function SettingsPage() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl space-y-8 animate-slide-up">
      <h1 className="font-display text-2xl font-bold">Ayarlar</h1>

      {/* Profile */}
      <div className="glass rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Profil</h2>
        <div className="space-y-3">
          <div>
            <Label>E-posta</Label>
            <Input value={user?.email ?? ""} disabled className="bg-secondary border-border" />
          </div>
        </div>
      </div>

      {/* Subscription */}
      <div className="glass rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Abonelik</h2>
        <div className="flex items-center gap-3">
          <Badge>Starter (Trial)</Badge>
          <span className="text-sm text-muted-foreground">7 günlük deneme süresi</span>
        </div>
        <Button variant="outline" disabled>Plan Yükselt (Yakında)</Button>
      </div>

      {/* Usage */}
      <div className="glass rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold">Kullanım</h2>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Bu ay kullanılan</span>
          <span className="font-medium">0 / 1 video</span>
        </div>
        <div className="h-2 rounded-full bg-secondary">
          <div className="h-full w-0 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}
