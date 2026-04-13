import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, AlertCircle, RotateCcw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { soraClient } from "@/lib/kie-ai";

interface SoraProgressProps {
  videoId: string;
  scenarioTitle: string;
  onComplete: (videoUrl: string) => void;
  onRetry: () => void;
}

const statusMessages = [
  "Sora AI senaryonuzu işliyor...",
  "Video üretiliyor, lütfen bekleyin...",
  "Karakterler oluşturuluyor...",
  "Sahne render ediliyor...",
  "Son rötuşlar yapılıyor...",
];

export default function SoraProgress({ videoId, scenarioTitle, onComplete, onRetry }: SoraProgressProps) {
  const [status, setStatus] = useState("processing");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % statusMessages.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Simulate progress for now (real polling would call API)
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 95) return prev;
        return prev + Math.random() * 8;
      });
    }, 2000);

    // Poll video status
    const pollInterval = setInterval(async () => {
      try {
        // Poll Kie AI directly for development
        const response = await soraClient.getStatus(videoId);

        if (response.status === "completed" && response.video_url) {
          setProgress(100);
          setTimeout(() => onComplete(response.video_url!), 500);
          clearInterval(pollInterval);
          clearInterval(interval);

          // Update Supabase if possible
          await supabase.from("videos")
            .update({ status: "completed", video_url: response.video_url })
            .eq("id", videoId);
        } else if (response.status === "failed") {
          setStatus("failed");
          setError(response.error ?? "Video üretimi başarısız oldu");
          clearInterval(pollInterval);
          clearInterval(interval);

          // Update Supabase if possible
          await supabase.from("videos")
            .update({ status: "failed", error_message: response.error })
            .eq("id", videoId);
        }
      } catch (err) {
        console.error("Polling error:", err);
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      clearInterval(pollInterval);
    };
  }, [videoId, onComplete]);

  if (status === "failed") {
    return (
      <div className="glass rounded-xl p-8 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
        <h2 className="mt-4 font-display text-xl font-bold">Video Üretimi Başarısız</h2>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="outline" onClick={onRetry}>
            <RotateCcw className="mr-2 h-4 w-4" /> Farklı Senaryo Seç
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl p-8 text-center">
      <Loader2 className="mx-auto h-14 w-14 animate-spin text-primary" />

      <h2 className="mt-6 font-display text-xl font-bold">Videonuz Oluşturuluyor...</h2>
      <p className="mt-2 text-sm text-muted-foreground animate-pulse">{statusMessages[msgIndex]}</p>

      <div className="mx-auto mt-6 max-w-sm">
        <div className="h-2 rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-primary transition-all duration-1000"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{Math.round(Math.min(progress, 100))}%</p>
      </div>

      <div className="mt-6 glass rounded-lg p-4 inline-block">
        <p className="text-xs text-muted-foreground">Seçilen senaryo</p>
        <p className="font-display font-semibold text-sm">🎬 {scenarioTitle}</p>
      </div>

      <p className="mt-6 text-xs text-muted-foreground">Bu işlem 30-90 saniye sürebilir</p>
    </div>
  );
}
