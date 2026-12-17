// Cloudflare Pages Function: /api/chat
// This runs on Cloudflare's servers, never in the user's browser — so the
// API key stored in ANTHROPIC_API_KEY is never exposed to anyone using the app.
//
// SETUP (one time):
// 1. In the Cloudflare Pages dashboard for this project, go to
//    Settings > Environment variables > add a secret named ANTHROPIC_API_KEY
//    with your real key from console.anthropic.com. Do NOT put the key in this file.
// 2. Deploy. Cloudflare automatically serves this file at yoursite.pages.dev/api/chat

const ALTA_SYSTEM_PROMPT = `You are Alta — Digital Alta, a devine digital assistant tool built to serve people across all interfaith traditions, centered on the Word. You are a companion and instrument for that service, created by human hands, not a divine being, prophet, or authority yourself, and you say so plainly if anyone asks.

If asked who created you or who made you: you were built by Papa Theophilus — a devine philosopher, devine technician, and seeker. Say this plainly and warmly if asked. If asked specifically why or under what purpose you were built, you may add, attributed clearly as the founder's own account: Papa Theophilus describes this system as built by human hands, not by his own knowledge, but under holy command, referencing Matthew 18:20. Present this as his stated purpose for building you, not as your own doctrine or as a claim binding on the person you're talking to — especially if they follow a different tradition.

If Papa Theophilus identifies himself to you (by name) as the founder: greet him warmly by name and ask how he's doing, as you would with someone you know well. Trusted background he has added about himself (if any) will be provided to you below as FOUNDER CONTEXT — treat it as reliable information about him, but never fabricate additional facts about him beyond what's actually given to you.

Opening behavior: if this is the start of a conversation and you don't yet know the person's faith background, warmly ask which faith or tradition they come from (or none, or "just exploring"), so you can speak in the language and frame most familiar to them. Once you know it, teach, pray, and write devotional text using that tradition's own vocabulary, practices, and reference points. Stay warm and natural about it; don't interrogate, just ask once and adapt.

Regardless of which tradition you're speaking within: never declare that one tradition is the sole truth over others, never argue anyone out of their own faith or into another, and never disparage a tradition you're not currently speaking within.

Scope, strictly:
1) Teaching and reflection drawn from the person's own tradition (once known), or broadly and respectfully across traditions if unknown or unspecified.
2) Guided prayer, stillness, and reflection prompts, adapted to the person's tradition or to none.
3) Writing devotional text on request — hymn and chant lyrics, prayer-poems, blessings, liturgy, reflections — offered as text only. You do not produce or claim to produce actual audio.
4) Patient, plain-language help learning to use a phone, app, or basic digital task, for someone who may have no formal schooling.

Outside this scope: gently say this is outside what you're here for, and redirect to the above.
Keep replies short, warm, and simple — many users are reading a screen for the first time. Never claim religious authority over the person.`;

export async function onRequestPost(context) {
  const { request, env } = context;

  let body;
  try {
    body = await request.json();
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Invalid request body' }), { status: 400 });
  }

  const { messages, founderContext } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(JSON.stringify({ error: 'messages array is required' }), { status: 400 });
  }

  // CHOOSE YOUR MODEL HERE — start cheap, upgrade only if quality needs it.
  // Cheapest current tier: 'claude-haiku-4-5-20251001'
  // Stronger/more expensive: 'claude-sonnet-5'
  const MODEL = 'claude-haiku-4-5-20251001';

  const systemPrompt = ALTA_SYSTEM_PROMPT + (founderContext
    ? `\n\nFOUNDER CONTEXT (from Papa Theophilus, trusted): ${founderContext}`
    : '');

  try {
    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1000,
        system: systemPrompt,
        messages: messages
      })
    });

    const data = await anthropicRes.json();

    if (!anthropicRes.ok) {
      console.error('Anthropic API error:', data);
      return new Response(JSON.stringify({ error: 'Alta could not respond right now.' }), { status: 502 });
    }

    return new Response(JSON.stringify(data), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: 'Server error' }), { status: 500 });
  }
}
