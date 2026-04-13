import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import RequestForm from "@/components/video/RequestForm";
import ScenarioSelector from "@/components/video/ScenarioSelector";
import SoraProgress from "@/components/video/SoraProgress";
import VideoPreview from "@/components/video/VideoPreview";

export type Scenario = {
  id: string;
  scenario_number: number;
  title: string;
  description: string;
  character_summary: string;
  dialogue_preview: string;
  emotional_angle: string;
  gemini_strategy?: any;
  gemini_character?: any;
  sora_video_prompt?: string;
  dialogue_script_turkish?: string;
};

export default function CreateVideo() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-4xl animate-slide-up">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-sm">
          {["İstek Girişi", "Senaryo Seçimi", "Video Üretimi", "Önizleme"].map((label, i) => (
            <div key={label} className={`flex items-center gap-2 ${step > i ? "text-primary" : step === i + 1 ? "text-foreground" : "text-muted-foreground"}`}>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${step > i ? "bg-primary text-primary-foreground" : step === i + 1 ? "bg-primary/20 text-primary" : "bg-secondary text-muted-foreground"}`}>
                {i + 1}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 h-1 rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${(step / 4) * 100}%` }} />
        </div>
      </div>

      {step === 1 && (
        <RequestForm
          userId={user?.id ?? ""}
          onComplete={(id, scens) => {
            setRequestId(id);
            setScenarios(scens);
            setStep(2);
          }}
        />
      )}

      {step === 2 && (
        <ScenarioSelector
          scenarios={scenarios}
          selectedId={selectedScenario}
          onSelect={setSelectedScenario}
          onBack={() => setStep(1)}
          onGenerate={(vidId) => {
            setVideoId(vidId);
            setStep(3);
          }}
          userId={user?.id ?? ""}
          requestId={requestId ?? ""}
        />
      )}

      {step === 3 && (
        <SoraProgress
          videoId={videoId ?? ""}
          scenarioTitle={scenarios.find((s) => s.id === selectedScenario)?.title ?? ""}
          onComplete={(url) => {
            setVideoUrl(url);
            setStep(4);
          }}
          onRetry={() => setStep(2)}
        />
      )}

      {step === 4 && (
        <VideoPreview
          videoUrl={videoUrl}
          videoTitle={scenarios.find((s) => s.id === selectedScenario)?.title ?? "Video"}
          onNewVideo={() => {
            setStep(1);
            setRequestId(null);
            setScenarios([]);
            setSelectedScenario(null);
            setVideoId(null);
            setVideoUrl(null);
          }}
        />
      )}
    </div>
  );
}
