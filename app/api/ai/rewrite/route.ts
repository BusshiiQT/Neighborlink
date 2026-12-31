import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { cookies } from 'next/headers';
import { getSupabaseRoute } from '@/lib/supabaseRoute';

const DEMO = String(process.env.DEMO_MODE).toLowerCase() === 'true';
const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export async function POST(req: Request) {
  try {
    const supabase = await getSupabaseRoute(await cookies());

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

    const body = await req.json();
    const text = String(body?.text ?? '').slice(0, 4000);
    const tone = String(body?.tone ?? 'clear and friendly').slice(0, 60);
    if (!text.trim()) return NextResponse.json({ error: 'Missing `text`' }, { status: 400 });

    if (DEMO || !openai) {
      // No model in demo mode: only tidy spacing and capitalization.
      const tidy = text.replace(/[ \t]+/g, ' ').trim();
      return NextResponse.json({
        rewritten: tidy.charAt(0).toUpperCase() + tidy.slice(1),
        demo: true,
      });
    }

    const prompt = [
      `Rewrite the following message in a ${tone} tone.`,
      `Keep it concise, safe, and suitable for a buyer-seller marketplace chat.`,
      `Avoid sharing personal contact info or links.`,
      ``,
      `Message: """${text}"""`,
    ].join('\n');

    const resp = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      max_tokens: 1200,
    });

    const rewritten = resp.choices[0]?.message?.content?.trim() || text;
    return NextResponse.json({ rewritten });
  } catch (e) {
    console.error('[AI rewrite]', e);
    return NextResponse.json({ error: 'The AI helper is unavailable right now.' }, { status: 500 });
  }
}
