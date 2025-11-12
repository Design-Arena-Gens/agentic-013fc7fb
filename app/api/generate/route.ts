import { NextRequest } from 'next/server';
import { generateText, extractJsonFiles } from '@/lib/llm';

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, model, messages, mode } = body as {
      provider: 'openai' | 'gemini' | 'openrouter' | 'deepseek' | 'anthropic';
      model: string;
      messages: { role: 'system' | 'user'; content: string }[];
      mode?: 'text' | 'files-json';
    };

    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => { headers[key] = value; });
    const apiKeys = {
      openai: headers['x-openai-key'] || process.env.OPENAI_API_KEY || '',
      gemini: headers['x-gemini-key'] || process.env.GOOGLE_GENERATIVE_AI_API_KEY || '',
      openrouter: headers['x-openrouter-key'] || process.env.OPENROUTER_API_KEY || '',
      deepseek: headers['x-deepseek-key'] || process.env.DEEPSEEK_API_KEY || '',
      anthropic: headers['x-anthropic-key'] || process.env.ANTHROPIC_API_KEY || '',
    };

    const text = await generateText({ provider, model, messages, apiKeys });

    if (mode === 'files-json') {
      const files = extractJsonFiles(text);
      return Response.json({ ok: true, text, files });
    }

    return Response.json({ ok: true, text });
  } catch (e: any) {
    return Response.json({ ok: false, error: e.message || String(e) }, { status: 500 });
  }
}
