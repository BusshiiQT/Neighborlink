import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { cookies } from 'next/headers';
import { getSupabaseRoute } from '@/lib/supabaseRoute';

export async function POST(req: Request) {
  try {
    const supabase = await getSupabaseRoute(await cookies());

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

    const body = await req.json();
    const title = String(body?.title ?? '').slice(0, 200);
    const description = String(body?.description ?? '').slice(0, 4000);
    if (!title.trim() && !description.trim()) {
      return NextResponse.json({ error: 'Add a title or description first.' }, { status: 400 });
    }

    const DEMO = String(process.env.DEMO_MODE).toLowerCase() === 'true';
    const openai = process.env.OPENAI_API_KEY
      ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
      : null;

    if (DEMO || !openai) {
      return NextResponse.json({
        suggestedPrice: 300,
        reasoning: 'Example demo response (AI disabled or DEMO_MODE=true).',
        demo: true,
      });
    }

    const prompt = [
      `Estimate a fair local resale price for the following marketplace listing.`,
      `Respond with JSON: { "suggestedPrice": number, "reasoning": string }`,
      ``,
      `Title: ${title}`,
      `Description: ${description}`,
    ].join('\n');

    const resp = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    });

    const content = resp.choices[0]?.message?.content ?? '{}';
    const parsed = JSON.parse(content);
    const suggestedPrice = Number(parsed?.suggestedPrice);
    if (!Number.isFinite(suggestedPrice) || suggestedPrice <= 0) {
      return NextResponse.json({ error: 'No price suggestion for this item.' }, { status: 502 });
    }

    return NextResponse.json({ suggestedPrice, reasoning: String(parsed?.reasoning ?? '') });
  } catch (e) {
    console.error('[AI price]', e);
    return NextResponse.json({ error: 'The AI helper is unavailable right now.' }, { status: 500 });
  }
}
