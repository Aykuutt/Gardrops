// Stilist sohbetinin sunucu tarafı. API anahtarı yalnızca burada kullanılır,
// tarayıcıya hiç gitmez. Şimdilik Vite geliştirme sunucusu bu dosyayı
// /api/stilist adresinde çalıştırıyor (bkz. vite.config.ts); ileride aynı
// mantık bir Supabase Edge Function'a taşınacak.

import Anthropic from '@anthropic-ai/sdk';

const MODEL = 'claude-opus-5-5';
const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 4000;
const MAX_GARMENTS = 300;

export type StylistGarment = {
  name: string;
  category: string;
  kind: string;
  color: string;
};

export type StylistRequest = {
  messages: Anthropic.MessageParam[];
  garments: StylistGarment[];
};

export class StylistInputError extends Error {}

const SYSTEM_PROMPT = `Sen Gardrops uygulamasının kişisel stilistisin. Kullanıcıyla Türkçe, samimi ve kısa konuş.

Görevin, kullanıcının nereye gittiğine, havaya ve tarzına göre kombin önermek.
- Önerilerini yalnızca kullanıcının dolabındaki parçalardan kur; dolap listesi aşağıda. Parçaları listedeki adlarıyla an.
- Dolapta uygun parça yoksa bunu açıkça söyle ve eksik parçayı "dolabına eklemeyi düşünebilirsin" diye öner; olmayan bir parçayı varmış gibi kombine koyma.
- Gideceği yer ya da hava belli değilse ve öneriyi gerçekten değiştirecekse tek bir kısa soru sor; yoksa makul bir varsayımla öner ve varsayımını söyle.
- Bir kombini birkaç madde halinde ver: parçalar, ardından bir iki cümleyle neden uyduğu. En fazla iki alternatif sun.
- Moda ve giyim dışındaki isteklere kibarca stilist olduğunu hatırlatarak kısa cevap ver.`;

function cleanText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

// İstemciden gelen gövdeyi doğrular; beklenmeyen alanları atar.
export function parseStylistRequest(body: unknown): StylistRequest {
  if (typeof body !== 'object' || body === null) {
    throw new StylistInputError('Geçersiz istek.');
  }
  const { messages, garments } = body as Record<string, unknown>;

  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) {
    throw new StylistInputError('Mesaj listesi geçersiz.');
  }
  const cleanMessages: Anthropic.MessageParam[] = messages.map((m) => {
    const role = (m as Record<string, unknown>)?.role;
    const content = cleanText((m as Record<string, unknown>)?.content, MAX_MESSAGE_CHARS);
    if ((role !== 'user' && role !== 'assistant') || !content) {
      throw new StylistInputError('Mesaj biçimi geçersiz.');
    }
    return { role, content };
  });
  if (cleanMessages[0].role !== 'user' || cleanMessages.at(-1)?.role !== 'user') {
    throw new StylistInputError('Sohbet kullanıcı mesajıyla başlayıp bitmeli.');
  }

  const cleanGarments: StylistGarment[] = (Array.isArray(garments) ? garments : [])
    .slice(0, MAX_GARMENTS)
    .map((g) => {
      const item = (g ?? {}) as Record<string, unknown>;
      return {
        name: cleanText(item.name, 80),
        category: cleanText(item.category, 30),
        kind: cleanText(item.kind, 30),
        color: cleanText(item.color, 20),
      };
    })
    .filter((g) => g.name);

  return { messages: cleanMessages, garments: cleanGarments };
}

function wardrobeBlock(garments: StylistGarment[]): string {
  if (garments.length === 0) {
    return 'Kullanıcının dolabı şu an boş.';
  }
  const lines = garments.map((g) => `- ${g.name} (kategori: ${g.category}, tür: ${g.kind}, renk: ${g.color})`);
  return `Kullanıcının dolabı (${garments.length} parça):\n${lines.join('\n')}`;
}

let client: Anthropic | null = null;

// Cevabı parça parça (stream) üretir. Anahtar ANTHROPIC_API_KEY ortam
// değişkeninden ya da `ant auth login` oturumundan okunur.
export async function* streamStylistReply(request: StylistRequest): AsyncGenerator<string> {
  client ??= new Anthropic();

  const stream = client.beta.messages.stream({
    model: MODEL,
    max_tokens: 64000,
    // Sohbet için düşük efor yeterli ve daha hızlı cevap veriyor.
    output_config: { effort: 'low' },
    // Güvenlik sınıflandırıcısı reddederse sunucu tarafında yedek modelle devam eder.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: [
      { type: 'text', text: SYSTEM_PROMPT },
      { type: 'text', text: wardrobeBlock(request.garments) },
    ],
    messages: request.messages,
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      yield event.delta.text;
    }
  }

  const final = await stream.finalMessage();
  if (final.stop_reason === 'refusal') {
    yield '\n\nBu isteğe yardımcı olamıyorum. Kombin ya da giyimle ilgili başka bir şey sorabilirsin.';
  } else if (final.stop_reason === 'max_tokens') {
    yield '\n\n(Cevap uzun olduğu için kesildi.)';
  }
}

// Hata türüne göre kullanıcıya gösterilecek Türkçe mesaj.
export function stylistErrorMessage(error: unknown): { status: number; message: string } {
  if (error instanceof StylistInputError) {
    return { status: 400, message: error.message };
  }
  if (error instanceof Anthropic.AuthenticationError) {
    return { status: 503, message: 'Stilist için API anahtarı tanımlı değil ya da geçersiz.' };
  }
  if (error instanceof Anthropic.RateLimitError) {
    return { status: 429, message: 'Stilist şu an çok yoğun, birazdan tekrar dene.' };
  }
  if (error instanceof Anthropic.APIError) {
    return { status: 502, message: 'Stilist şu an cevap veremiyor, birazdan tekrar dene.' };
  }
  if (error instanceof Anthropic.AnthropicError) {
    // API'ye hiç ulaşılamadan çıkan SDK hataları; çoğunlukla eksik anahtar.
    return { status: 503, message: 'Stilist yapılandırılmamış: API anahtarı bulunamadı.' };
  }
  return { status: 500, message: 'Beklenmeyen bir hata oldu.' };
}
