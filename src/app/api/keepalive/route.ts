import { createClient } from "@supabase/supabase-js";

// Free Supabase projects pause after a week without traffic, and a paused
// database makes every page hang. Vercel Cron calls this once a day (see
// vercel.json). CUmor Admin and the Chain Tool share this database, so this
// keeps all three apps awake.
export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
  const { error } = await supabase.from("generations").select("id").limit(1);
  const ms = Date.now() - started;
  if (error) {
    console.error("keepalive failed:", error.message, `${ms}ms`);
    return Response.json({ ok: false, ms }, { status: 503 });
  }
  return Response.json({ ok: true, ms, region: process.env.VERCEL_REGION ?? null });
}
