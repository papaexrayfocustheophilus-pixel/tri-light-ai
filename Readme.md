# Deploying Alta AI (Version 7) — cheap path

## What's in this folder
- `index.html` — your app (chat now calls your own backend, not Anthropic directly)
- `functions/api/chat.js` — the secure backend that holds your API key and talks to Anthropic

## Steps

1. **Get an Anthropic API key**
   Go to console.anthropic.com, create an account, add billing, generate an API key.
   This is separate from your regular Claude.ai login.

2. **Create a Cloudflare account** (free) at dash.cloudflare.com

3. **Create a Pages project**
   - In the Cloudflare dashboard: Workers & Pages > Create > Pages > Upload assets
   - Upload this whole folder (keep the `functions` folder structure intact)

4. **Add your secret key**
   - In your new Pages project: Settings > Environment variables
   - Add a secret: name = `ANTHROPIC_API_KEY`, value = your real key
   - Redeploy after saving (Cloudflare will prompt you)

5. **Test it**
   - Cloudflare gives you a free URL like `alta-ai.pages.dev`
   - Open it, try the chat — it should now work without any key in the browser

6. **(Later) Custom domain**
   - A real domain (e.g. altaai.org) costs roughly $10–15/year and is addable
     in the same Pages project under Custom domains. You'll want this before
     wrapping the app for the Play Store, since Trusted Web Activity requires
     a verified domain you control.

## Cost reminder
Chat usage is billed by Anthropic per message, based on tokens used. The
backend defaults to the cheapest current model (Haiku) to keep this
affordable — check console.anthropic.com for current rates before you scale
up usage or switch to a larger model.

