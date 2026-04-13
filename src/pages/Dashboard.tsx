import { Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Video, Plus, Film, TrendingUp } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: videos } = useQuery({
    queryKey: ["videos-count"],
    queryFn: async () => {
      const { count } = await supabase.from("videos").select("*", { count: "exact", head: true }).eq("user_id", user!.id);
      return count ?? 0;
    },
    enabled: !!user,
  });

  const { data: recentVideos } = useQuery({
    queryKey: ["recent-videos"],
    queryFn: async () => {
      const { data } = await supabase
        .from("videos")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(3);
      return data ?? [];
    },
    enabled: !!user,
  });

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Hoş geldiniz! Video oluşturmaya başlayın.</p>
        </div>
        <Link to="/dashboard/create-video">
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Yeni Video
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        {[
          { icon: Film, label: "Toplam Video", value: videos ?? 0 },
          { icon: TrendingUp, label: "Bu Ay", value: 0 },
          { icon: Video, label: "İşleniyor", value: 0 },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <stat.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="font-display text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="glass rounded-xl p-8 text-center">
        <Video className="mx-auto h-12 w-12 text-primary animate-pulse-glow" />
        <h2 className="mt-4 font-display text-xl font-bold">İlk Videonuzu Oluşturun</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          Tek bir istek yazın, AI sizin için 5 farklı senaryo üretsin. En beğendiğinizi seçin ve profesyonel videonuzu oluşturun.
        </p>
        <Link to="/dashboard/create-video" className="mt-6 inline-block">
          <Button size="lg" className="gap-2">
            <Plus className="h-5 w-5" /> Video Oluştur
          </Button>
        </Link>
      </div>

      {/* Recent videos */}
      {recentVideos && recentVideos.length > 0 && (
        <div>
          <h2 className="mb-4 font-display text-xl font-bold">Son Videolar</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {recentVideos.map((v) => (
              <div key={v.id} className="glass rounded-xl p-4">
                <div className="aspect-[9/16] rounded-lg bg-secondary flex items-center justify-center">
                  <Film className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="mt-3 text-sm font-medium truncate">{v.title ?? "Video"}</h3>
                <p className="text-xs text-muted-foreground capitalize">{v.status}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
