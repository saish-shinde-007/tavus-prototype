# Mirra — Tavus-style Conversational Video AI (Open-Source Prototype)

A working, production-shaped prototype of a Tavus-like product. You get:

- A polished Next.js 14 landing page + interactive demo
- A Colab-hosted lip-sync API (Wav2Lip GAN) exposed via ngrok
- Free text-to-speech (Microsoft Edge TTS, 300+ neural voices, no key)
- Pluggable LLM brain (Groq free tier by default; OpenAI optional)
- Voice **and** text input in the browser (Web Speech API)

```
┌──────────┐  text   ┌───────────┐  text   ┌─────────┐  text+voice  ┌──────────────┐
│ Browser  │────────▶│ /api/chat │────────▶│  Groq   │─────────────▶│  reply text  │
│ (Next.js)│         └───────────┘         │ LLM 70B │              └──────┬───────┘
└────▲─────┘                               └─────────┘                     │
     │ mp4                                                                  │
     │                                ┌──────────────────────────┐         ▼
     └────────────── /api/generate ───▶│  Colab (T4 GPU)          │  ◀─── text
                                       │  FastAPI + ngrok         │
                                       │  edge-tts → wav2lip_gan  │
                                       └──────────────────────────┘
```

## 1. Start the lip-sync backend (Colab — free)

1. Open [`colab/wav2lip_api.ipynb`](colab/wav2lip_api.ipynb) in Google Colab.
2. `Runtime → Change runtime type → T4 GPU`.
3. Get a free ngrok authtoken: https://dashboard.ngrok.com/get-started/your-authtoken
4. Paste it into the last cell (`NGROK_AUTHTOKEN = '...'`).
5. `Runtime → Run all`. Wait ~2 min while models download.
6. The last cell prints a public URL like `https://abcd-1234.ngrok-free.app`. Copy it.

> Colab free disconnects after ~90 min idle. When that happens, just re-run the
> last cell — models are cached, so it comes back up in seconds with a new URL.

## 2. Start the web app

```bash
cd web
cp .env.local.example .env.local
# edit .env.local:
#   WAV2LIP_API_URL=<paste ngrok URL from step 1>
#   GROQ_API_KEY=<free key from https://console.groq.com/keys>
npm install
npm run dev
```

Open http://localhost:3000 → click **Talk to an avatar**.

Type a message (or click 🎙 for voice). In ~8–15 s you'll see a lip-synced
video of the avatar speaking the LLM's reply.

## Customizing the avatar

On the demo page, paste any portrait URL in **Avatar image URL**. For best
results use a front-facing photo with the mouth visible, 512×512 or larger.

Upload your own face and the clone is _you_. (Fine-tuning on a few minutes of
video of one person makes it even sharper — see "Next steps".)

## Why Wav2Lip?

Wav2Lip runs at ~30 fps on a T4, has ~8 GB VRAM footprint, and is the best
open-source lip-sync model that fits the Colab free tier. Quality tiers:

| Model       | VRAM  | Real-time? | Fidelity | Colab free? |
|-------------|-------|------------|----------|-------------|
| Wav2Lip     | 4 GB  | yes        | medium   | ✅          |
| MuseTalk    | 8 GB  | yes        | high     | ✅          |
| Hallo2      | 16 GB | no         | very hi  | tight       |
| LatentSync  | 24 GB | no         | SOTA     | ❌          |

You can swap Wav2Lip for MuseTalk by replacing the `run_wav2lip` subprocess
call in the notebook — everything else stays the same.

## Next steps

- **Fine-tune on one person** — train Wav2Lip/MuseTalk on ~2 min of target
  video for sharper identity preservation.
- **Streaming mode** — switch from batch (generate full mp4) to chunked
  (generate 1-sec segments, stream to the browser) for sub-second latency.
- **Voice cloning** — replace Edge TTS with [XTTS-v2](https://github.com/coqui-ai/TTS)
  to clone a target voice from 6 s of reference audio.
- **Auth + dashboard** — add Clerk/Supabase and a "my replicas" page to move
  from prototype to product.

## Stack

- **Frontend:** Next.js 14 (App Router), Tailwind, Web Speech API
- **Backend:** FastAPI on Colab, Wav2Lip GAN, Edge TTS, pyngrok
- **LLM:** Groq (llama-3.1-8b-instant by default; override via `GROQ_MODEL`) or OpenAI
- **License:** prototype code MIT; Wav2Lip is research-license (non-commercial)

## Repo layout

```
tavus-prototype/
├── colab/
│   └── wav2lip_api.ipynb       # GPU backend — run this first
└── web/                         # Next.js app
    ├── app/
    │   ├── page.tsx            # Landing
    │   ├── demo/page.tsx       # Interactive avatar chat
    │   └── api/
    │       ├── chat/route.ts   # LLM
    │       └── generate/route.ts  # proxies to Colab
    ├── .env.local.example
    └── package.json
```
