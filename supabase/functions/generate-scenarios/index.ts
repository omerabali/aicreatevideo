import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SCENARIO_TYPES = [
  { type: "Enerjik Açılış", tone: "Enerjik", style: "Hızlı tempolu", approach: "Hook odaklı" },
  { type: "Güven Verici Profesyonel", tone: "Profesyonel", style: "Sakin ve güvenilir", approach: "Bilgi odaklı" },
  { type: "Samimi Arkadaş", tone: "Samimi", style: "Doğal konuşma", approach: "Hikaye anlatımı" },
  { type: "Duygusal Bağ", tone: "Duygusal", style: "Empatik", approach: "Problem-çözüm" },
  { type: "Eğlenceli & Yaratıcı", tone: "Eğlenceli", style: "Yaratıcı", approach: "Sürpriz öğe" },
];

async function callAI(messages: any[], apiKey: string) {
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("AI error:", response.status, text);
    if (response.status === 429) throw new Error("Rate limit aşıldı, lütfen biraz bekleyin.");
    if (response.status === 402) throw new Error("AI kredisi yetersiz.");
    throw new Error("AI servisi hatası");
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "";
}

function parseJSON(text: string) {
  // Try to extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) return JSON.parse(jsonMatch[0]);
  throw new Error("JSON parse edilemedi");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get user from JWT
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const token = authHeader?.replace("Bearer ", "");
    const { data: { user }, error: authError } = await anonClient.auth.getUser(token);
    if (authError || !user) throw new Error("Yetkilendirme hatası");

    const { userPrompt } = await req.json();
    if (!userPrompt || userPrompt.length < 10 || userPrompt.length > 500) {
      throw new Error("İstek 10-500 karakter arasında olmalı");
    }

    // Create video request
    const { data: videoRequest, error: reqError } = await supabase
      .from("video_requests")
      .insert({ user_id: user.id, user_prompt: userPrompt, status: "processing" })
      .select()
      .single();

    if (reqError) throw reqError;

    const scenarios = [];

    for (let i = 0; i < SCENARIO_TYPES.length; i++) {
      const st = SCENARIO_TYPES[i];

      // Strategy
      const strategyResponse = await callAI([{
        role: "user",
        content: `Sen bir dijital pazarlama uzmanısın.

KULLANICI İSTEĞİ: ${userPrompt}
SENARYO TİPİ: ${st.type}
TON: ${st.tone}
STİL: ${st.style}
YAKLAŞIM: ${st.approach}

Bu istek için ${st.type} tarzında bir reklam stratejisi oluştur.

ÇIKTI FORMATI (sadece JSON):
{
  "hook": "İlk 2 saniyedeki açılış (kısa ve çarpıcı)",
  "main_message": "Ana satış mesajı (30-40 kelime, doğal Türkçe)",
  "cta": "Harekete geçirici final mesajı",
  "emotional_angle": "Duygusal yaklaşım",
  "pain_point": "Hedef kitlenin sorunu",
  "solution": "Sunulan çözüm"
}

Türkçe, doğal günlük dil. ${st.tone} tonunda. SADECE JSON döndür.`
      }], LOVABLE_API_KEY);

      const strategy = parseJSON(strategyResponse);

      // Character
      const characterResponse = await callAI([{
        role: "user",
        content: `Sen bir casting direktörüsün.

KULLANICI İSTEĞİ: ${userPrompt}
SENARYO TİPİ: ${st.type}
STRATEJİ: ${JSON.stringify(strategy)}

Bu senaryo için ideal influencer karakterini tasarla.

ÇIKTI FORMATI (sadece JSON):
{
  "gender": "male veya female",
  "age_range": "25-30",
  "appearance": "Fiziksel özelliklerin detaylı açıklaması İNGİLİZCE",
  "outfit": "Kıyafet stili İNGİLİZCE",
  "energy_level": "calm, moderate veya energetic",
  "speaking_style": "Konuşma tarzı İNGİLİZCE",
  "personality_traits": ["özellik1", "özellik2"],
  "background_setting": "Çekim ortamı İNGİLİZCE"
}

SADECE JSON döndür.`
      }], LOVABLE_API_KEY);

      const character = parseJSON(characterResponse);

      // Final prompt with template
      const finalResponse = await callAI([{
        role: "user",
        content: `Sen bir video production AI'sısın.

GÖREV: Aşağıdaki ŞABLON formatında video prompt oluştur. Şablonu BİREBİR koru, sadece değişkenleri doldur.

GİRDİLER:
- Kullanıcı isteği: ${userPrompt}
- Senaryo tipi: ${st.type}
- Strateji: ${JSON.stringify(strategy)}
- Karakter: ${JSON.stringify(character)}

ÇIKTI FORMATI (sadece JSON):
{
  "remove_watermark": true,
  "aspect_ratio": "portrait",
  "n_frames": "10",
  "prompt": "A casual, selfie-style IPHONE 15 PRO front-camera vertical video (9:16). Character: @{gender} {appearance} holding phone at arm's length. Subject Action & Performance: {speaking_style} expression. Uses confident hand gestures, pointing at the camera for emphasis. Body language is {energy_level}. At the end, gives a reassuring, genuine smile. Dialogue: {dialogue_turkish_45_60_words} Cinematography: Camera Shot: Medium close-up, centered framing. Lens & DOF: iPhone front camera (~23mm), deep depth of field but background slightly soft. Lighting: {lighting} (Rembrandt style) creating crisp exposure on face. UGC Authenticity Keywords: smartphone selfie, handheld realism, raw unfiltered TikTok aesthetic, real voice, micro hand jitters, trust builder.",
  "dialogue_script_turkish": "TAM Türkçe diyalog metni (45-60 kelime)"
}

KURALLAR:
1. prompt İNGİLİZCE (Türkçe diyalog gömülü)
2. dialogue_script_turkish ayrıca Türkçe
3. Hook ile başla, CTA ile bitir
4. SADECE JSON döndür`
      }], LOVABLE_API_KEY);

      const finalPrompt = parseJSON(finalResponse);

      const scenarioData = {
        video_request_id: videoRequest.id,
        user_id: user.id,
        scenario_number: i + 1,
        title: st.type,
        description: strategy.hook + " - " + strategy.emotional_angle,
        gemini_strategy: strategy,
        gemini_character: character,
        gemini_final_prompt: finalPrompt,
        sora_video_prompt: finalPrompt.prompt || "",
        dialogue_script_turkish: finalPrompt.dialogue_script_turkish || strategy.main_message || "",
        is_selected: false,
      };

      const { data: inserted, error: insertErr } = await supabase
        .from("scenarios")
        .insert(scenarioData)
        .select()
        .single();

      if (insertErr) {
        console.error("Scenario insert error:", insertErr);
        continue;
      }

      scenarios.push({
        id: inserted.id,
        scenario_number: i + 1,
        title: st.type,
        description: scenarioData.description,
        character_summary: `${character.gender === "female" ? "Kadın" : "Erkek"}, ${character.age_range} yaş, ${character.energy_level}`,
        dialogue_preview: (finalPrompt.dialogue_script_turkish || "").substring(0, 100),
        emotional_angle: strategy.emotional_angle,
        dialogue_script_turkish: finalPrompt.dialogue_script_turkish || "",
      });
    }

    // Update request status
    await supabase
      .from("video_requests")
      .update({ status: "completed" })
      .eq("id", videoRequest.id);

    return new Response(JSON.stringify({
      success: true,
      request_id: videoRequest.id,
      scenarios,
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("Error:", e);
    return new Response(JSON.stringify({
      success: false,
      error: e instanceof Error ? e.message : "Bilinmeyen hata",
    }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
