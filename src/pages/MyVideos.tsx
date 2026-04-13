import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useState } from "react";
import { Search, Film, Download, Trash2, Play } from "lucide-react";

export default function MyVideos() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data: videos, isLoading } = useQuery({
    queryKey: ["my-videos", search],
    queryFn: async () => {
      let query = supabase
        .from("videos")
        .select("*, scenarios(title, dialogue_script_turkish), video_requests(user_prompt)")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (search) {
        query = query.ilike("title", `%${search}%`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("videos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-videos"] });
      toast.success("Video silindi");
    },
    onError: () => toast.error("Silme işlemi başarısız"),
  });

  const statusColor = (s: string) => {
    if (s === "completed") return "default";
    if (s === "processing" || s === "pending") return "secondary";
    return "destructive";
  };

  const statusText = (s: string) => {
    const map: Record<string, string> = {
      pending: "Bekliyor",
      processing: "İşleniyor",
      completed: "Tamamlandı",
      failed: "Başarısız",
    };
    return map[s] || s;
  };

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Videolarım</h1>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Video ara..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 bg-secondary border-border"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      ) : !videos?.length ? (
        <div className="glass rounded-xl p-12 text-center">
          <Film className="mx-auto h-12 w-12 text-muted-foreground" />
          <h2 className="mt-4 font-display text-lg font-bold">Henüz video yok</h2>
          <p className="mt-1 text-sm text-muted-foreground">İlk videonuzu oluşturmaya başlayın!</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v: any) => (
            <div key={v.id} className="glass rounded-xl overflow-hidden">
              <div
                className="aspect-video bg-secondary flex items-center justify-center cursor-pointer group relative"
                onClick={() => v.video_url && setPreviewVideo(v.video_url)}
              >
                {v.thumbnail_url ? (
                  <img src={v.thumbnail_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Film className="h-8 w-8 text-muted-foreground" />
                )}
                {v.video_url && (
                  <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Play className="h-10 w-10 text-primary" />
                  </div>
                )}
              </div>
              <div className="p-4 space-y-2">
                <h3 className="text-sm font-medium truncate">{v.title ?? "Video"}</h3>
                {v.video_requests?.user_prompt && (
                  <p className="text-xs text-muted-foreground truncate">İstek: {v.video_requests.user_prompt}</p>
                )}
                {v.scenarios?.title && (
                  <p className="text-xs text-muted-foreground">Senaryo: {v.scenarios.title}</p>
                )}
                <div className="flex items-center justify-between">
                  <Badge variant={statusColor(v.status)}>{statusText(v.status)}</Badge>
                  <div className="flex gap-1">
                    {v.video_url && (
                      <a href={v.video_url} download>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Download className="h-4 w-4" />
                        </Button>
                      </a>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => deleteMutation.mutate(v.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!previewVideo} onOpenChange={() => setPreviewVideo(null)}>
        <DialogContent className="max-w-sm glass border-border p-2">
          {previewVideo && (
            <video src={previewVideo} controls autoPlay className="w-full rounded-lg" />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
