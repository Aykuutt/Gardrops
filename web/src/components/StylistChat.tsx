import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Send, Sparkles, RotateCcw } from 'lucide-react';
import { categoryLabels } from '../data/wardrobe';
import { useAppState } from '../state/AppStateContext';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const QUICK_PROMPTS = [
  'Yarın iş görüşmem var',
  'Akşam yemeğe çıkıyorum',
  'Hafta sonu kahve buluşması',
  'Yağmurlu bir günde ne giyeyim?',
];

export function StylistChat() {
  const { garments } = useAppState();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;

    const history: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages([...history, { role: 'assistant', content: '' }]);
    setInput('');
    setError(null);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/stilist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history,
          garments: garments.map((g) => ({
            name: g.name,
            category: categoryLabels[g.category],
            kind: g.kind,
            color: g.color,
          })),
        }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? 'Stilist şu an kullanılamıyor.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: 'assistant', content: reply }]);
      }
      reply += decoder.decode();
      setMessages([...history, { role: 'assistant', content: reply.trim() || '…' }]);
    } catch (err) {
      if (controller.signal.aborted) return;
      // Cevap gelmediyse kullanıcının mesajını kutuya geri koy, sohbeti eski haline döndür.
      setMessages(messages);
      setInput(content);
      setError(err instanceof Error ? err.message : 'Stilist şu an kullanılamıyor.');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setBusy(false);
      }
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  const reset = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setMessages([]);
    setError(null);
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 className="serif-title" style={{ fontSize: 28 }}>
            Stilist
          </h1>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>
            Nereye gidiyorsun? Dolabındaki {garments.length} parçadan kombin önereyim.
          </p>
        </div>
        {messages.length > 0 && (
          <button className="btn-secondary" onClick={reset} aria-label="Yeni sohbet">
            <RotateCcw size={14} />
            Yeni
          </button>
        )}
      </header>

      {messages.length === 0 && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)', fontWeight: 600, fontSize: 14 }}>
            <Sparkles size={18} />
            Bugün nereye?
          </div>
          <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
            Gideceğin yeri, havayı ya da nasıl hissetmek istediğini yaz. Dolabındaki parçalarla sana kombin önereyim.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_PROMPTS.map((p) => (
              <button key={p} className="chip" onClick={() => void send(p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              background: m.role === 'user' ? 'var(--primary)' : 'var(--surface)',
              color: m.role === 'user' ? 'var(--on-primary)' : 'var(--ink)',
              border: m.role === 'user' ? 'none' : '1px solid var(--hairline)',
              borderRadius: 18,
              borderBottomRightRadius: m.role === 'user' ? 6 : 18,
              borderBottomLeftRadius: m.role === 'user' ? 18 : 6,
              padding: '10px 14px',
              fontSize: 14,
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
            }}
          >
            {m.content || <span style={{ color: 'var(--subtle)' }}>Düşünüyorum…</span>}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error && (
        <p role="alert" style={{ fontSize: 13, color: '#B3261E', background: '#FCEEEE', padding: '10px 12px', borderRadius: 12 }}>
          {error}
        </p>
      )}

      <form
        onSubmit={onSubmit}
        style={{
          position: 'sticky',
          bottom: 84,
          display: 'flex',
          gap: 8,
          background: 'var(--bg)',
          paddingTop: 4,
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Örn: Cuma akşamı konsere gidiyorum"
          maxLength={1000}
          aria-label="Stiliste mesaj"
          style={{
            flex: 1,
            padding: '12px 14px',
            borderRadius: 14,
            border: '1px solid var(--border)',
            fontSize: 14,
            fontFamily: 'inherit',
            background: 'var(--surface)',
          }}
        />
        <button type="submit" className="btn-primary" disabled={busy || !input.trim()} aria-label="Gönder" style={{ opacity: busy || !input.trim() ? 0.5 : 1 }}>
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
