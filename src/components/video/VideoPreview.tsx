import { Button } from "@/components/ui/button";
import { Download, Plus, Film } from "lucide-react";
import { Link } from "react-router-dom";

interface VideoPreviewProps {
  videoUrl: string | null;
  videoTitle: string;
  onNewVideo: () => void;
}

export default function VideoPreview({ videoUrl, videoTitle, onNewVideo }: VideoPreviewProps) {
  return (
    <div className="space-y-6 text-center">
      <div>
        <h1 className="font-display text-2xl font-bold">🎉 Videonuz Hazır!</h1>
        <p className="mt-1 text-muted-foreground">{videoTitle}</p>
      </div>

      <div className="glass rounded-xl p-4 mx-auto max-w-sm">
        {videoUrl ? (
          <video
            src={videoUrl}
            controls
            autoPlay
            muted
            className="w-full rounded-lg aspect-[9/16] bg-secondary"
          />
        ) : (
          <div className="aspect-[9/16] rounded-lg bg-secondary flex items-center justify-center">
            <Film className="h-12 w-12 text-muted-foreground" />
          </div>
        )}
      </div>

      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        {videoUrl && (
          <a href={videoUrl} download>
            <Button size="lg" className="gap-2">
              <Download className="h-5 w-5" /> İndir
            </Button>
          </a>
        )}
        <Link to="/dashboard/my-videos">
          <Button variant="outline" size="lg" className="gap-2">
            <Film className="h-5 w-5" /> Videolarıma Git
          </Button>
        </Link>
        <Button variant="outline" size="lg" className="gap-2" onClick={onNewVideo}>
          <Plus className="h-5 w-5" /> Yeni Video Oluştur
        </Button>
      </div>
    </div>
  );
}
