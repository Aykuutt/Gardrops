# Gardrops (çalışma adı)

Dolabındaki kıyafetleri yükle, hava durumuna, gideceğin yere ve tarzına göre her gün kombin önerisi al.

> "Gardrops" sadece çalışma adı. Mağazaya çıkmadan önce özgün bir isim seçilecek.

## Kararlaştırılan teknoloji

| Katman | Seçim |
|---|---|
| Mobil | React Native + Expo (TypeScript). Geliştirme web modunda (`npx expo start --web`) |
| İlk platform | Android, iOS daha sonra (aynı kod tabanı) |
| Backend / veritabanı | Supabase (PostgreSQL, Auth, Storage) |
| Görsel işleme | Ayrı Python worker: arka plan silme ve yapay zekâ ile etiketleme (kuyrukla) |
| Hava durumu | Open-Meteo |

## Tasarım yönü

"Karma" konsepti: açık mavi ve beyaz, ferah bir palet. Başlıklarda serif (DM Serif Display), metinlerde Inter.
Alt sekmeler: **Bugün · Dolabım · Stilist · Ekle**

## MVP kapsamı

- Kayıt / giriş
- Parça ekleme (toplu yükleme, otomatik arka plan silme ve etiketleme)
- Dolap görünümü ve kategori filtresi
- Hava durumu ve gün tipine göre günlük kombin
- Beğen / geç / giydim geri bildirimi
- Stilist: "Nereye gidiyorsun?" sorusuyla hızlı öneri

## Para kazanma

Önce ücretsiz beta. Kullanıcılar düzenli kullanmaya başlayınca freemium. Plan ve limit altyapısı baştan kurulacak.
