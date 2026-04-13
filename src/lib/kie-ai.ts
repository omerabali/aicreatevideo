// src/lib/kie-ai.ts

export interface SoraGenerationRequest {
    prompt: string;
    aspect_ratio?: "9:16" | "16:9" | "1:1";
    duration?: number;
}

export interface SoraGenerationResponse {
    generation_id: string;
    status: "processing" | "completed" | "failed";
    video_url?: string;
    progress?: number;
    error?: string;
}

export class KieAISoraClient {
    private apiKey: string;
    private baseUrl: string;
    private model: string;

    constructor() {
        this.apiKey = import.meta.env.VITE_KIE_AI_API_KEY || "";
        this.baseUrl = import.meta.env.VITE_KIE_AI_BASE_URL || "https://api.kie.ai/api/v1";
        this.model = import.meta.env.VITE_KIE_AI_MODEL || "sora-2-text-to-video";
    }

    async generateVideo(request: SoraGenerationRequest): Promise<SoraGenerationResponse> {
        const response = await fetch(`${this.baseUrl}/jobs/createTask`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: this.model,
                input: {
                    prompt: request.prompt,
                    aspect_ratio: request.aspect_ratio === "16:9" ? "landscape" : "portrait",
                    n_frames: request.duration || 10,
                }
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(`Kie AI API error: ${response.statusText}. ${JSON.stringify(errorData)}`);
        }

        const data = await response.json();
        const generation_id = data.data?.taskId || data.data?.jobId || data.taskId || data.jobId;

        return {
            generation_id: String(generation_id || ""),
            status: "processing",
        };
    }

    async getStatus(generationId: string): Promise<SoraGenerationResponse> {
        const response = await fetch(`${this.baseUrl}/jobs/recordInfo?taskId=${generationId}`, {
            headers: {
                "Authorization": `Bearer ${this.apiKey}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Kie AI Status error: ${response.statusText}`);
        }

        const data = await response.json();
        const taskData = data.data || data;

        let status: "processing" | "completed" | "failed" = "processing";
        const apiState = String(taskData.state || "").toLowerCase();

        if (["success", "completed", "succeeded"].includes(apiState)) status = "completed";
        if (["fail", "failed", "error"].includes(apiState)) status = "failed";

        let resultUrls: string[] = [];
        if (taskData.resultJson) {
            try {
                const resultObj = typeof taskData.resultJson === 'string' ? JSON.parse(taskData.resultJson) : taskData.resultJson;
                resultUrls = resultObj.resultUrls || [];
            } catch (e) {
                console.warn("Failed to parse resultJson", e);
            }
        }

        const video_url = resultUrls.length > 0 ? resultUrls[0] : (taskData.video_url || taskData.result?.url);

        return {
            generation_id: generationId,
            status,
            video_url,
            error: taskData.failMsg || taskData.errorMessage,
        };
    }
}

export const soraClient = new KieAISoraClient();
