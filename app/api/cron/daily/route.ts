import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendBonusReminder, sendNewRecipes, sendReviewRequest, sendTrialReminder } from "@/lib/email";
import { bonusMonthsFor } from "@/lib/launch";
import { isPublished } from "@/lib/published";

export const maxDuration = 300;

const DAY = 86_400_000;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs once a day (vercel.json → crons). Vercel calls it with
 * "Authorization: Bearer $CRON_SECRET"; anyone else gets 401.
 *  1) 7 days after a purchase: „Какво сготви?“ (for real testimonials).
 *  2) Mondays: last week's new recipes to people with an active bonus/subscription.
 *  3) 7 days before the free bonus months end: the 5,99 € reminder.
 *  4) 3+ days with the book and the bonus not claimed: one nudge (once each).
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const admin = createAdminClient();
  const admins = new Set(
    (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean)
  );
  const now = Date.now();
  let reviews = 0;
  let news = 0;
  let trials = 0;

  // 1) Bought between 8 and 7 days ago (the cron runs daily, so once each).
  const { data: buyers } = await admin
    .from("subscribers")
    .select("email, book_purchased_at")
    .eq("purchased_book", true)
    .gte("book_purchased_at", new Date(now - 8 * DAY).toISOString())
    .lt("book_purchased_at", new Date(now - 7 * DAY).toISOString());
  for (const b of buyers ?? []) {
    const email = String(b.email).toLowerCase();
    if (admins.has(email)) continue;
    if (await sendReviewRequest(email)) reviews++;
    await pause(600);
  }

  // 2) Monday (Sofia time): new recipes from the last 7 days.
  const sofiaDay = new Date().toLocaleDateString("en-US", { weekday: "short", timeZone: "Europe/Sofia" });
  if (sofiaDay === "Mon") {
    const { data: recent } = await admin
      .from("recipes")
      .select("id, title, kcal, protein_g")
      .gte("created_at", new Date(now - 7 * DAY).toISOString())
      .lte("created_at", new Date(now).toISOString())
      .order("created_at", { ascending: true });
    if (recent && recent.length) {
      const list = recent.map((r) => ({
        id: r.id as number,
        title: r.title as string,
        kcal: (r.kcal as number | null) ?? null,
        proteinG: (r.protein_g as number | null) ?? null,
      }));
      const { data: subs } = await admin.from("subscribers").select("email").eq("subscription_status", "active");
      const weekKey = new Date(now).toISOString().slice(0, 10);
      for (const s of subs ?? []) {
        const email = String(s.email).toLowerCase();
        if (admins.has(email)) continue;
        if (await sendNewRecipes(email, list, weekKey)) news++;
        await pause(600);
      }
    }
  }

  // 3) Free months end in 6–7 days (the cron runs daily, so once each).
  const { data: ending } = await admin
    .from("subscribers")
    .select("email, trial_end")
    .gte("trial_end", new Date(now + 6 * DAY).toISOString())
    .lt("trial_end", new Date(now + 7 * DAY).toISOString());
  for (const t of ending ?? []) {
    const email = String(t.email).toLowerCase();
    if (admins.has(email) || !t.trial_end) continue;
    if (await sendTrialReminder(email, String(t.trial_end))) trials++;
    await pause(600);
  }

  // 4) Book for 3+ days, bonus never claimed, not nudged yet. At most 30 a
  // day (Resend's free plan sends 100/day), so older owners catch up over days.
  let bonus = 0;
  const { data: idle } = await admin
    .from("subscribers")
    .select("email, book_purchased_at")
    .eq("purchased_book", true)
    .eq("subscription_status", "inactive")
    .lt("book_purchased_at", new Date(now - 3 * DAY).toISOString())
    .order("book_purchased_at", { ascending: false })
    .limit(200);
  if (idle?.length) {
    const { data: sent, error: logErr } = await admin.from("email_log").select("to_email").eq("kind", "bonus");
    // Without the log we can't tell who already got it: send nothing.
    if (logErr) return NextResponse.json({ ok: true, reviews, news, trials, bonus: "no email_log" });
    const done = new Set((sent ?? []).map((r) => String(r.to_email).toLowerCase()));
    // What each of them can't open yet: recipes added after they bought, or subscriber-only.
    const { data: all } = await admin.from("recipes").select("created_at, is_locked");
    for (const s of idle) {
      const email = String(s.email).toLowerCase();
      if (admins.has(email) || done.has(email)) continue;
      if (bonus >= 30) break;
      const bought = s.book_purchased_at ? new Date(String(s.book_purchased_at)).getTime() : 0;
      const locked = (all ?? []).filter(
        (r) =>
          isPublished(r.created_at as string | null, now) &&
          (r.is_locked || (bought && r.created_at && new Date(String(r.created_at)).getTime() > bought))
      ).length;
      if (await sendBonusReminder(email, await bonusMonthsFor(email), locked)) bonus++;
      await pause(600);
    }
  }

  return NextResponse.json({ ok: true, reviews, news, trials, bonus });
}
