import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Sparkles, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { Scenario } from "@/pages/CreateVideo";
import { geminiClient } from "@/lib/gemini";

const suggestions = [
  "Yediler Restoranının tanıtımını yap",
  "Doğal el kremi ürünü için TikTok videosu",
  "E-ticaret sitem için influencer style tanıtım",
  "Fitness salonu için enerjik tanıtım videosu",
];

interface RequestFormProps {
  userId: string;
  onComplete: (requestId: string, scenarios: Scenario[]) => void;
}

export default function RequestForm({ userId, onComplete }: RequestFormProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.length < 10) {
      toast.error("Lütfen en az 10 karakter girin");
      return;
    }

    setLoading(true);
    try {
      // Direct call to Gemini for local development
      const result = await geminiClient.generateScenarios(prompt);

      if (!result.success) throw new Error(result.error ?? "Senaryo üretimi başarısız");

      // Optional: Try to save to Supabase history if possible
      try {
        const { data: videoRequest } = await supabase
          .from("video_requests")
          .insert({ user_id: userId, user_prompt: prompt, status: "completed" })
          .select()
          .single();

        if (videoRequest && result.scenarios) {
          await supabase.from("scenarios").insert(
            result.scenarios.map(s => ({
              ...s,
              video_request_id: videoRequest.id,
              user_id: userId,
              is_selected: false
            }))
          );
        }
      } catch (e) {
        console.warn("Could not save to history, but scenarios generated", e);
      }

      onComplete(result.request_id!, (result.scenarios as any) || []);
      toast.success("Senaryolar hazır!");
    } catch (err: any) {
      toast.error(err.message || "Bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Ne Tür Bir Video İstiyorsunuz?</h1>
        <p className="mt-1 text-muted-foreground">
          Lütfen ne tür bir video istediğinizi detaylı açıklayın. Marka/ürün adını, hedef kitlenizi ve istediğiniz tonu belirtebilirsiniz.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <Textarea
            placeholder="Örn: Yediler Restoranının tanıtımını yap"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[120px] bg-secondary border-border resize-none"
            maxLength={500}
            required
          />
          <p className="mt-1 text-xs text-muted-foreground">{prompt.length}/500 karakter</p>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-muted-foreground">Örnek istekler:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setPrompt(s)}
                className="rounded-full border border-border bg-secondary px-3 py-1.5 text-xs transition-colors hover:border-primary hover:text-primary"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="mr-2 h-4 w-4" /> İptal
          </Button>
          <Button type="submit" disabled={loading || prompt.length < 10} className="flex-1 gap-2">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Senaryolar oluşturuluyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Senaryoları Oluştur →
              </>
            )}
          </Button>
        </div>
      </form>

      {loading && (
        <div className="glass rounded-xl p-8 text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          <p className="mt-4 font-display text-lg font-semibold">Sizin için özel senaryolar oluşturuluyor...</p>
          <p className="mt-1 text-sm text-muted-foreground">Bu işlem 30-60 saniye sürebilir</p>
        </div>
      )}
    </div>
  );
}
