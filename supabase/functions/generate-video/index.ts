import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auth
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const token = req.headers.get("Authorization")?.replace("Bearer ", "");
    const { data: { user }, error: authError } = await anonClient.auth.getUser(token);
    if (authError || !user) throw new Error("Yetkilendirme hatası");

    const { scenarioId } = await req.json();
    if (!scenarioId) throw new Error("Senaryo ID gerekli");

    // Get scenario
    const { data: scenario, error: scenErr } = await supabase
      .from("scenarios")
      .select("*, video_requests(user_prompt)")
      .eq("id", scenarioId)
      .single();

    if (scenErr || !scenario) throw new Error("Senaryo bulunamadı");
    if (scenario.user_id !== user.id) throw new Error("Yetkisiz erişim");

    // Mark selected
    await supabase.from("scenarios").update({ is_selected: true }).eq("id", scenarioId);

    // Create video record
    const title = `${scenario.title} - ${scenario.video_requests?.user_prompt || "Video"}`;
    const { data: video, error: vidErr } = await supabase
      .from("videos")
      .insert({
        user_id: user.id,
        video_request_id: scenario.video_request_id,
        scenario_id: scenarioId,
        title,
        status: "processing",
      })
      .select()
      .single();

    if (vidErr) throw vidErr;

    // NOTE: Kie AI Sora integration placeholder
    // In production, you would call the Sora API here:
    // POST https://api.kieai.com/v1/video/generate
    // with scenario.sora_video_prompt
    // For now, we mark it as processing and the frontend will poll.

    // Simulate: mark as completed after a delay (placeholder)
    // In production, this would be replaced with actual Sora API polling
    console.log("Video generation started for:", video.id);
    console.log("Sora prompt:", scenario.sora_video_prompt?.substring(0, 200));

    return new Response(JSON.stringify({
      success: true,
      video_id: video.id,
      status: "processing",
      estimated_time: 60,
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
