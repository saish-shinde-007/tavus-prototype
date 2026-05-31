import { NextResponse } from 'next/server';

export const runtime = 'nodejs';

type Msg = { role: 'user' | 'assistant' | 'system'; content: string };

const SYSTEM_PROMPT =
  'You are Mirra, a friendly AI video avatar. Reply in 1–2 short sentences so the lip-sync video stays concise. Never use markdown, lists, or emojis — your words will be spoken aloud.';

export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: Msg[] };

  const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
  const useGroq = !!process.env.GROQ_API_KEY;

  if (!apiKey) {
    const last = messages[messages.length - 1]?.content || '';
    return NextResponse.json({
      reply: `You said: ${last}. I'm running in demo mode without an LLM key — set GROQ_API_KEY in .env.local for real replies.`,
    });
  }

  const url = useGroq
    ? 'https://api.groq.com/openai/v1/chat/completions'
    : 'https://api.openai.com/v1/chat/completions';
  const model = useGroq ? (process.env.GROQ_MODEL || 'llama-3.1-8b-instant') : 'gpt-4o-mini';

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.7,
      max_tokens: 120,
      messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return new NextResponse(`LLM upstream error: ${err}`, { status: 502 });
  }
  const data = await res.json();
  const reply: string = data.choices?.[0]?.message?.content?.trim() || '...';
  return NextResponse.json({ reply });
}
