import Link from 'next/link';

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
      <div className="absolute inset-0 noise pointer-events-none" />

      <Nav />

      <section className="relative max-w-7xl mx-auto px-6 pt-28 pb-24">
        <div className="flex flex-col items-center text-center">
          <span className="glass px-4 py-1.5 rounded-full text-xs tracking-widest uppercase text-white/70">
            Conversational Video AI · Open Source
          </span>
          <h1 className="mt-8 text-5xl md:text-7xl font-semibold leading-[1.05] max-w-4xl gradient-text">
            Give your AI a face that talks back.
          </h1>
          <p className="mt-6 text-lg md:text-xl text-white/70 max-w-2xl">
            Mirra turns any photo into a real-time video avatar. Lip-synced, voice-cloned,
            and powered by your own LLM. Free, open-source, runs on a single GPU.
          </p>
          <div className="mt-10 flex gap-4">
            <Link href="/demo" className="btn-primary px-6 py-3 rounded-xl">
              Talk to an avatar →
            </Link>
            <a
              href="https://github.com/Rudrabha/Wav2Lip"
              target="_blank"
              rel="noreferrer"
              className="glass px-6 py-3 rounded-xl text-white/80 hover:text-white"
            >
              How it works
            </a>
          </div>

          <div className="mt-16 w-full max-w-5xl">
            <HeroPreview />
          </div>
        </div>
      </section>

      <section className="relative max-w-7xl mx-auto px-6 py-20">
        <h2 className="text-3xl md:text-4xl font-semibold gradient-text max-w-2xl">
          Everything you need to ship a video agent.
        </h2>
        <p className="mt-3 text-white/60 max-w-2xl">
          Mirra is a batteries-included stack: face detection, lip-sync, voice synthesis,
          and a conversational LLM — stitched together behind a single API.
        </p>

        <div className="mt-12 grid md:grid-cols-3 gap-5">
          <Feature
            title="Photo → Talking Avatar"
            body="Upload one image. We handle face detection, S3FD cropping, and Wav2Lip GAN generation."
          />
          <Feature
            title="Real voices, zero keys"
            body="Edge TTS gives you 300+ neural voices across 40 languages. No API key, no credit card."
          />
          <Feature
            title="Bring your own brain"
            body="Plug in Groq, OpenAI, or any local LLM. Mirra only handles the video layer."
          />
          <Feature
            title="Runs on Colab free"
            body="One T4 is enough. No deploy, no Docker — just open the notebook, hit Run All."
          />
          <Feature
            title="Stream or batch"
            body="Generate short clips in ~8s on T4, or queue long-form personalized videos."
          />
          <Feature
            title="100% open source"
            body="Wav2Lip + Edge TTS + Next.js. Fork it, self-host it, fine-tune it on your face."
          />
        </div>
      </section>

      <section className="relative max-w-7xl mx-auto px-6 py-20">
        <div className="glass rounded-3xl p-10 md:p-16 text-center">
          <h3 className="text-3xl md:text-5xl font-semibold gradient-text">Start the conversation.</h3>
          <p className="mt-4 text-white/60 max-w-xl mx-auto">
            Point your Colab URL at the app and talk to a lifelike avatar in minutes.
          </p>
          <Link href="/demo" className="btn-primary inline-block mt-8 px-7 py-3.5 rounded-xl">
            Launch demo
          </Link>
        </div>
      </section>

      <footer className="relative max-w-7xl mx-auto px-6 py-10 text-sm text-white/40 flex justify-between">
        <span>© {new Date().getFullYear()} Mirra · Prototype</span>
        <span>Built on Wav2Lip, Edge TTS, Next.js</span>
      </footer>
    </main>
  );
}

function Nav() {
  return (
    <nav className="relative max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
        <span className="inline-block w-7 h-7 rounded-md bg-gradient-to-br from-accent to-accent2 shadow-glow" />
        Mirra
      </Link>
      <div className="hidden md:flex items-center gap-8 text-white/70 text-sm">
        <a href="#features" className="hover:text-white">Product</a>
        <a href="#" className="hover:text-white">Pricing</a>
        <a href="#" className="hover:text-white">Docs</a>
        <a href="#" className="hover:text-white">Company</a>
      </div>
      <Link href="/demo" className="btn-primary px-4 py-2 rounded-lg text-sm">Try it free</Link>
    </nav>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass rounded-2xl p-6 hover:border-white/20 transition">
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 text-white/60 text-sm leading-relaxed">{body}</p>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="glass rounded-3xl p-3 shadow-glow">
      <div className="aspect-video rounded-2xl bg-gradient-to-br from-violet-900/40 via-black to-cyan-900/30 flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="relative text-center">
          <div className="mx-auto w-24 h-24 rounded-full bg-gradient-to-br from-accent to-accent2 animate-pulse shadow-glow flex items-center justify-center text-4xl">
            🗣️
          </div>
          <p className="mt-6 text-white/70 text-sm tracking-widest uppercase">
            Your avatar preview goes here
          </p>
        </div>
      </div>
    </div>
  );
}
