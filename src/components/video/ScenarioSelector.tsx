import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { ArrowLeft, Loader2, Check, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { soraClient } from "@/lib/kie-ai";
import type { Scenario } from "@/pages/CreateVideo";

interface ScenarioSelectorProps {
  scenarios: Scenario[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onBack: () => void;
  onGenerate: (videoId: string) => void;
  userId: string;
  requestId: string;
}

export default function ScenarioSelector({
  scenarios,
  selectedId,
  onSelect,
  onBack,
  onGenerate,
  userId,
  requestId,
}: ScenarioSelectorProps) {
  const [detailId, setDetailId] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const detailScenario = scenarios.find((s) => s.id === detailId);

  const handleGenerate = async () => {
    if (!selectedId) return;
    setGenerating(true);
    try {
      // Direct call to Kie AI for testing, bypassing Supabase Edge Function
      const selectedScenarioObj = scenarios.find(s => s.id === selectedId);
      if (!selectedScenarioObj) throw new Error("Senaryo bulunamadı");

      const response = await soraClient.generateVideo({
        prompt: selectedScenarioObj.sora_video_prompt || selectedScenarioObj.description,
        aspect_ratio: "9:16",
        duration: 10,
      });

      if (!response.generation_id) throw new Error("Video üretim ID'si alınamadı");

      // We still update Supabase for record keeping if possible
      try {
        await supabase.from("videos").insert({
          id: response.generation_id,
          user_id: userId,
          scenario_id: selectedId,
          video_request_id: requestId,
          title: selectedScenarioObj.title,
          status: "processing",
          sora_generation_id: response.generation_id
        });
      } catch (e) {
        console.warn("Could not save to Supabase, but video generation started", e);
      }

      onGenerate(response.generation_id);
    } catch (err: any) {
      toast.error(err.message || "Bir hata oluştu");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Size Özel Senaryolar Hazırlandı</h1>
        <p className="mt-1 text-muted-foreground">
          İsteğinize göre 5 farklı senaryo oluşturduk. En beğendiğinizi seçin ve video üretimini başlatın.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {scenarios.map((s) => {
          const isSelected = selectedId === s.id;
          return (
            <div
              key={s.id}
              className={`glass rounded-xl p-5 transition-all cursor-pointer ${isSelected ? "ring-2 ring-primary glow-primary" : "hover:ring-1 hover:ring-primary/30"}`}
              onClick={() => onSelect(s.id)}
            >
              <div className="flex items-start justify-between">
                <h3 className="font-display text-base font-bold">🎬 {s.title}</h3>
                {isSelected && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{s.description}</p>

              <div className="mt-3 space-y-2 text-sm">
                <div>
                  <span className="font-medium">Karakter: </span>
                  <span className="text-muted-foreground">{s.character_summary}</span>
                </div>
                <div>
                  <span className="font-medium">Diyalog: </span>
                  <span className="italic text-muted-foreground">"{s.dialogue_preview}..."</span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">{s.emotional_angle}</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto text-xs"
                  onClick={(e) => { e.stopPropagation(); setDetailId(s.id); }}
                >
                  <Eye className="mr-1 h-3 w-3" /> Detay
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Geri
        </Button>
        <Button
          className="flex-1 gap-2"
          disabled={!selectedId || generating}
          onClick={handleGenerate}
        >
          {generating ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Başlatılıyor...</>
          ) : (
            "Video Oluştur 🎬"
          )}
        </Button>
      </div>

      {/* Detail Modal */}
      <Dialog open={!!detailId} onOpenChange={() => setDetailId(null)}>
        <DialogContent className="max-w-lg glass border-border">
          <DialogHeader>
            <DialogTitle className="font-display">🎬 {detailScenario?.title}</DialogTitle>
          </DialogHeader>
          {detailScenario && (
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold mb-1">Açıklama</h4>
                <p className="text-muted-foreground">{detailScenario.description}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">Karakter</h4>
                <p className="text-muted-foreground">{detailScenario.character_summary}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">Türkçe Diyalog</h4>
                <p className="italic text-muted-foreground">{detailScenario.dialogue_script_turkish}</p>
              </div>
              <div>
                <h4 className="font-semibold mb-1">Duygusal Yaklaşım</h4>
                <Badge>{detailScenario.emotional_angle}</Badge>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
