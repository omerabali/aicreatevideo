// src/lib/gemini.ts

export interface GeminiResponse {
    success: boolean;
    scenarios?: any[];
    request_id?: string;
    error?: string;
    is_fallback?: boolean;
}

export class GeminiScenarioClient {
    private apiKey: string;
    private baseUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

    constructor() {
        this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
    }

    private async callAI(prompt: string): Promise<string> {
        const response = await fetch(`${this.baseUrl}?key=${this.apiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature: 0.8,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 4096,
                    responseMimeType: "application/json"
                }
            }),
        });

        if (!response.ok) {
            if (response.status === 429) {
                throw new Error("QUOTA_EXCEEDED");
            }
            const err = await response.json().catch(() => ({}));
            throw new Error(`Gemini API error: ${response.statusText}. ${JSON.stringify(err)}`);
        }

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    }

    private getFallbackScenarios(userPrompt: string) {
        return [
            {
                scenario_number: 1,
                title: "Enerjik Giriş (Önerilen)",
                description: `Hızlı kurgu ve yüksek enerjiyle "${userPrompt}" temasını işleyen etkileyici bir başlangıç.`,
                character_summary: "25-30 yaşlarında, enerjik ve güler yüzlü bir influencer.",
                dialogue_script_turkish: `Selam arkadaşlar! Bugün size hayatınızı kolaylaştıracak inanılmaz bir araçtan bahsedeceğim: ${userPrompt.substring(0, 30)}... Video üretmek hiç bu kadar kolay olmamıştı. Sadece ne istediğinizi yazın ve gerisini yapay zekaya bırakın. Hemen denemek için aşağıdaki linke tıklayın!`,
                sora_video_prompt: "A young energetic influencer speaking directly to camera, handheld smartphone selfie style, home office background with soft lighting, high quality, 4k, realistic skin texture, vlog aesthetics.",
                emotional_angle: "Heyecan"
            },
            {
                scenario_number: 2,
                title: "Profesyonel İnceleme",
                description: `Sakin ve güven verici bir tonla "${userPrompt}" konusuna çözüm odaklı yaklaşım sunan kurumsal stil.`,
                character_summary: "30-35 yaşlarında, şık giyimli, profesyonel görünümlü bir kadın.",
                dialogue_script_turkish: `Dijital marketing dünyasında zaman paradır. "${userPrompt}" konusunda en büyük yardımcınız artık burada. Hem maliyetlerinizi düşürün hem de hız kazanın. Modern çağın video üretim standartlarını bizimle keşfedin. Detaylı bilgi için profilimize göz atın.`,
                sora_video_prompt: "Professional woman walking and talking to camera in a modern minimalist office, cinematic lighting, 8k resolution, documentary style, professional attire.",
                emotional_angle: "Güven"
            },
            {
                scenario_number: 3,
                title: "Samimi Arkadaş Tavsiyesi",
                description: `Kullanıcıya doğrudan hitap eden ve "${userPrompt}" ihtiyacını samimiyetle karşılayan doğal akış.`,
                character_summary: "20-25 yaşlarında, doğal ve samimi, günlük kıyafetli bir genç.",
                dialogue_script_turkish: `Siz de benim gibi "${userPrompt}" konusunda kararsız kaldıysanız bu video tam size göre. Gerçekten işe yarayan bir çözüm buldum ve sizinle paylaşmak istedim. Çok basit, çok hızlı ve sonuçlar harika! Mutlaka denemelisiniz.`,
                sora_video_prompt: "Young person in casual clothes talking to phone camera outdoors, natural daylight, blurry street background, authentic UGC style, high resolution.",
                emotional_angle: "Samimiyet"
            }
        ];
    }

    async generateScenarios(userPrompt: string): Promise<GeminiResponse> {
        try {
            const requestId = `req-${Date.now()}`;

            const megaPrompt = `Sen bir dijital pazarlama ve video prodüksiyon uzmanısın. 
Kullanıcının şu isteği için 5 farklı reklam senaryosu oluştur: "${userPrompt}"

Her senaryo şu tiplerde olmalı ve her biri benzersiz bir yaklaşım sunmalı:
1. Enerjik Açılış (Hızlı tempolu, dikkat çekici)
2. Güven Verici Profesyonel (Sakin, otoriter, bilgi odaklı)
3. Samimi Arkadaş (Doğal, samimi, hikaye anlatımı)
4. Duygusal Bağ (Empatik, problem-çözüm odaklı)
5. Eğlenceli & Yaratıcı (Sürpriz öğeler içeren, akılda kalıcı)

Çıkı formatı SADECE geçerli bir JSON array olmalıdır. Her obje şu alanları içermelidir:
- scenario_number: (1-5 arası rakam)
- title: (Senaryo tipi ismi)
- description: (Senaryonun kısa özeti, hook ve ana mesajı içermeli)
- character_summary: (İdeal influencer karakteri tarifi: Yaş, cinsiyet, enerji seviyesi. TÜRKÇE)
- dialogue_script_turkish: (60-80 kelimelik TAM Türkçe diyalog metni. Doğal ve akıcı.)
- sora_video_prompt: (AI video üretimi için İNGİLİZCE detaylı prompt. Işık, kamera açısı, karakter görünümü, ortam detaylarını içermeli. Örn: "iPhone selfie style, natural lighting, high quality detail...")
- emotional_angle: (Kullanılan temel duygu veya yaklaşım. Örn: "Güven", "Heyecan", "Merak")

Önemli: Cevabında SADECE JSON array olsun, başka açıklama ekleme.`;

            try {
                const resultText = await this.callAI(megaPrompt);
                const scenariosRaw = JSON.parse(resultText);

                const scenarios = scenariosRaw.map((s: any, i: number) => ({
                    ...s,
                    id: `scen-${requestId}-${i}`,
                    dialogue_preview: (s.dialogue_script_turkish || "").substring(0, 100)
                }));

                return { success: true, request_id: requestId, scenarios };
            } catch (innerError: any) {
                if (innerError.message === "QUOTA_EXCEEDED") {
                    console.warn("Gemini Quota Exceeded. Using Fallback scenarios.");
                    const fallbacks = this.getFallbackScenarios(userPrompt);
                    return {
                        success: true,
                        is_fallback: true,
                        request_id: requestId,
                        scenarios: fallbacks.map((s, i) => ({
                            ...s,
                            id: `fallback-${requestId}-${i}`,
                            dialogue_preview: s.dialogue_script_turkish.substring(0, 100)
                        }))
                    };
                }
                throw innerError;
            }
        } catch (e: any) {
            console.error("Gemini Error:", e);
            return { success: false, error: e.message };
        }
    }
}

export const geminiClient = new GeminiScenarioClient();
