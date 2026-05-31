'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Turn = { role: 'user' | 'assistant'; text: string; videoUrl?: string };

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=512&h=512&fit=crop&crop=face';

export default function Demo() {
  const [avatarUrl, setAvatarUrl] = useState(DEFAULT_AVATAR);
  const [input, setInput] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('Ready.');
  const [listening, setListening] = useState(false);
  const [voice, setVoice] = useState('en-US-JennyNeural');
  const videoRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!SR) return;
    const r = new SR();
    r.lang = 'en-US';
    r.interimResults = false;
    r.continuous = false;
    r.onresult = (e: any) => {
      const transcript = Array.from(e.results).map((x: any) => x[0].transcript).join('');
      setInput(transcript);
    };
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    recognitionRef.current = r;
  }, []);

  function toggleMic() {
    const r = recognitionRef.current;
    if (!r) { alert('Voice input needs Chrome/Edge.'); return; }
    if (listening) { r.stop(); setListening(false); }
    else { setInput(''); r.start(); setListening(true); }
  }

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    setInput('');
    setBusy(true);

    const history = turns.map(t => ({ role: t.role, content: t.text }));
    const userTurn: Turn = { role: 'user', text };
    setTurns(prev => [...prev, userTurn]);

    try {
      setStatus('Thinking…');
      const chatRes = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ messages: [...history, { role: 'user', content: text }] }),
      });
      if (!chatRes.ok) throw new Error(`LLM: ${await chatRes.text()}`);
      const { reply } = await chatRes.json();

      const asstPartial: Turn = { role: 'assistant', text: reply };
      setTurns(prev => [...prev, asstPartial]);

      setStatus('Generating video (lip-sync)…');
      const genRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: reply, voice, avatar_url: avatarUrl || undefined }),
      });
      if (!genRes.ok) throw new Error(`video: ${await genRes.text()}`);
      const blob = await genRes.blob();
      const url = URL.createObjectURL(blob);
      setTurns(prev => {
        const copy = [...prev];
        for (let i = copy.length - 1; i >= 0; i--) {
          if (copy[i].role === 'assistant' && !copy[i].videoUrl) { copy[i] = { ...copy[i], videoUrl: url }; break; }
        }
        return copy;
      });
      if (videoRef.current) {
        videoRef.current.src = url;
        videoRef.current.play().catch(() => {});
      }
      setStatus('Ready.');
    } catch (e: any) {
      setStatus(`Error: ${e.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen">
      <nav className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="inline-block w-7 h-7 rounded-md bg-gradient-to-br from-accent to-accent2 shadow-glow" />
          Mirra
        </Link>
        <span className="text-xs text-white/50">Live Demo</span>
      </nav>

      <section className="max-w-6xl mx-auto px-6 py-8 grid md:grid-cols-[1.1fr_1fr] gap-6">
        <div className="glass rounded-3xl p-4">
          <div className="aspect-[4/5] md:aspect-video rounded-2xl bg-black overflow-hidden relative flex items-center justify-center">
            <video ref={videoRef} className="w-full h-full object-cover" playsInline controls />
            {turns.every(t => !t.videoUrl) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 pointer-events-none">
                <img src={avatarUrl} alt="avatar" className="w-28 h-28 rounded-full object-cover opacity-70" />
                <p className="mt-4 text-sm">Your avatar will speak here</p>
              </div>
            )}
          </div>
          <div className="px-1 mt-3 flex items-center justify-between text-xs text-white/60">
            <span>{status}</span>
            {busy && <span className="animate-pulse">● generating</span>}
          </div>
        </div>

        <div className="glass rounded-3xl p-5 flex flex-col">
          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs text-white/60 flex flex-col gap-1">
              Avatar image URL
              <input
                value={avatarUrl}
                onChange={e => setAvatarUrl(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
                placeholder="https://…"
              />
            </label>
            <label className="text-xs text-white/60 flex flex-col gap-1">
              Voice
              <select
                value={voice}
                onChange={e => setVoice(e.target.value)}
                className="bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-sm text-white"
              >
                <option value="en-US-JennyNeural">Jenny (US, f)</option>
                <option value="en-US-GuyNeural">Guy (US, m)</option>
                <option value="en-US-AriaNeural">Aria (US, f)</option>
                <option value="en-GB-RyanNeural">Ryan (UK, m)</option>
                <option value="en-GB-SoniaNeural">Sonia (UK, f)</option>
                <option value="en-IN-NeerjaNeural">Neerja (IN, f)</option>
                <option value="en-IN-PrabhatNeural">Prabhat (IN, m)</option>
              </select>
            </label>
          </div>

          <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1 max-h-[380px]">
            {turns.length === 0 && (
              <p className="text-white/40 text-sm">Say hi to your avatar. Try: “Introduce yourself in one sentence.”</p>
            )}
            {turns.map((t, i) => (
              <div
                key={i}
                className={`rounded-xl px-4 py-2.5 text-sm max-w-[90%] ${
                  t.role === 'user'
                    ? 'ml-auto bg-accent/20 border border-accent/30'
                    : 'bg-white/5 border border-white/10'
                }`}
              >
                {t.text}
              </div>
            ))}
          </div>

          <div className="mt-4 flex items-end gap-2">
            <button
              onClick={toggleMic}
              className={`rounded-xl px-3 py-3 border border-white/10 ${
                listening ? 'bg-red-500/30' : 'bg-white/5 hover:bg-white/10'
              }`}
              aria-label="Voice input"
              title="Voice input (Chrome/Edge)"
            >
              {listening ? '●' : '🎙'}
            </button>
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
              rows={2}
              placeholder="Type or speak your message…"
              className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white resize-none"
            />
            <button
              disabled={busy || !input.trim()}
              onClick={send}
              className="btn-primary rounded-xl px-4 py-3 disabled:opacity-40"
            >
              Send
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-16 text-white/50 text-xs">
        First request boots the Wav2Lip model — expect ~15–25s. Subsequent generations are ~5–10s for short replies.
      </section>
    </main>
  );
}
