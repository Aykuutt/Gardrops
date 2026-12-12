# CLAUDE.md

Gardrops (çalışma adı): dijital dolap ve günlük kombin öneri uygulaması. Ürün kararları ve MVP kapsamı için `README.md`'ye bak; bu dosya kodla çalışırken uyulacak kuralları toplar.

## Çalışma akışı

- Her iş için `main`'den yeni bir branch aç (`git switch main && git pull`, sonra `git switch -c <alan>/<kısa-ad>`).
- `main`'e doğrudan push etme. İş bitince PR aç; Aykut (`Aykuutt`) gözden geçirir.
- Repo herkese açık: anahtar ve şifreler yalnızca `.env` dosyalarında durur, commit edilmez. Paylaşılması gereken değişken adları `.env.example`'a yazılır.

## Repo yapısı

| Klasör | İçerik |
|---|---|
| `mobile/` | React Native + Expo (TypeScript) uygulaması |
| `worker/` | (ileride) Python görsel işleme worker'ı: arka plan silme, etiketleme |
| `supabase/` | (ileride) veritabanı migration'ları ve politikalar |

## Mobil uygulama (`mobile/`)

- Expo SDK 58, Expo Router. Ekranlar `mobile/src/app/` altında; her dosya bir rota. Ekran olmayan kod (bileşen, hook, yardımcı) `src/app/` dışında durur.
- Alt sekmeler `src/app/(tabs)/`: Bugün (`index`), Dolabım (`dolabim`), Stilist (`stilist`), Ekle (`ekle`).
- Renk, font ve boşluklar yalnızca `src/theme.ts`'ten gelir; ekranlarda sabit renk kodu yazma.
- Başlıklar `fonts.heading` (DM Serif Display), metinler Inter (`fonts.body`, `bodyMedium`, `bodySemiBold`).
- Arayüz metinleri Türkçe.
- Expo'ya özgü kurallar için `mobile/AGENTS.md`'ye bak (paketleri `npx expo install` ile ekle, Expo sürümüne uygun dokümana bak).

### Komutlar (`mobile/` içinde)

```bash
npm install
npx expo start --web   # geliştirme web modunda
npm run typecheck      # tsc --noEmit
npx expo-doctor        # bağımlılık uyumu
```

Bir işi bitmiş saymadan önce `npm run typecheck` geçmeli ve uygulama web modunda açılmalı.

## Teknoloji kararları

Mobil: Expo (önce Android, sonra iOS) · Backend: Supabase (Postgres, Auth, Storage) · Görsel işleme: kuyruklu ayrı Python worker · Hava durumu: Open-Meteo. Bunları değiştirmeden önce Aykut'la konuş.
