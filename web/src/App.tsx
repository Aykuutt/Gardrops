import { useState } from 'react';
import {
  Sun,
  Shirt,
  PlusCircle,
  Heart,
  User,
  CloudSun,
  Check,
  Sparkles,
  MessageCircle,
  Camera,
  X,
} from 'lucide-react';
import { resizeImageToDataUrl } from './utils/imageResize';
import {
  type Category,
  categoryLabels,
  type GarmentKind,
  type Occasion,
  occasionLabels,
  outfitItems,
  outfits,
} from './data/wardrobe';
import { useAppState } from './state/AppStateContext';
import { GarmentIcon } from './components/GarmentIcon';
import { StylistChat } from './components/StylistChat';

type Tab = 'bugun' | 'gardirop' | 'stilist' | 'ekle' | 'favoriler' | 'profil';

export function App() {
  const [tab, setTab] = useState<Tab>('bugun');
  const [occasion, setOccasion] = useState<Occasion | 'all'>('all');
  const [category, setCategory] = useState<Category | 'all'>('all');

  const { favorites, toggleFavorite, isFavorite, wornIds, markWorn, garments, addGarment } =
    useAppState();

  // Ekle formu state
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<Category>('ust');
  const [newKind, setNewKind] = useState<GarmentKind>('top');
  const [newColor, setNewColor] = useState('#1F5F96');
  const [newImage, setNewImage] = useState<string | undefined>(undefined);
  const [addedMsg, setAddedMsg] = useState(false);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      setNewImage(dataUrl);
    } catch {
      // Görsel okunamazsa sessizce yoksay
    }
  };

  const filteredOutfits =
    occasion === 'all' ? outfits : outfits.filter((o) => o.occasion === occasion);

  const filteredGarments =
    category === 'all' ? garments : garments.filter((g) => g.category === category);

  const favoriteOutfits = outfits.filter((o) => favorites.includes(o.id));

  const handleAddGarment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addGarment({
      name: newName.trim(),
      category: newCategory,
      kind: newKind,
      color: newColor,
      imageDataUrl: newImage,
    });
    setNewName('');
    setNewImage(undefined);
    setAddedMsg(true);
    setTimeout(() => setAddedMsg(false), 2000);
  };

  return (
    <div className="app-shell">
      <main className="screen-content">
        {tab === 'bugun' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 13, color: 'var(--muted)' }}>12 Aralık · İstanbul</p>
                <h1 className="serif-title" style={{ fontSize: 28 }}>
                  Bugün ne giysem?
                </h1>
              </div>
              <div
                style={{
                  background: 'var(--surface-tint)',
                  padding: '8px 12px',
                  borderRadius: 14,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  color: 'var(--primary)',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                <CloudSun size={18} />
                14°C
              </div>
            </header>

            <div className="chip-row">
              {(['all', 'gunluk', 'is', 'aksam'] as const).map((occ) => (
                <button
                  key={occ}
                  className={`chip ${occasion === occ ? 'active' : ''}`}
                  onClick={() => setOccasion(occ)}
                >
                  {occasionLabels[occ]}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {filteredOutfits.map((outfit) => {
                const items = outfitItems(outfit, garments);
                const fav = isFavorite(outfit.id);
                const worn = wornIds.includes(outfit.id);

                return (
                  <article key={outfit.id} className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: 8,
                      }}
                    >
                      <div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 600,
                            color: 'var(--primary)',
                            background: 'var(--surface-tint)',
                            padding: '3px 8px',
                            borderRadius: 999,
                          }}
                        >
                          {occasionLabels[outfit.occasion]}
                        </span>
                        <h2 className="serif-title" style={{ fontSize: 21, marginTop: 6 }}>
                          {outfit.title}
                        </h2>
                      </div>
                      <button
                        onClick={() => toggleFavorite(outfit.id)}
                        aria-label="Favorilere ekle"
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: fav ? '#D94B64' : 'var(--subtle)',
                          padding: 4,
                        }}
                      >
                        <Heart size={20} fill={fav ? '#D94B64' : 'none'} />
                      </button>
                    </div>

                    <p style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.45, marginBottom: 14 }}>
                      {outfit.why}
                    </p>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: 8,
                        marginBottom: 14,
                      }}
                    >
                      {items.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            background: 'var(--bg)',
                            borderRadius: 14,
                            padding: '10px 6px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 6,
                            textAlign: 'center',
                          }}
                        >
                          <GarmentIcon kind={item.kind} color={item.color} size={38} />
                          <span style={{ fontSize: 11, color: 'var(--ink)', fontWeight: 500 }}>
                            {item.name}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className={worn ? 'btn-secondary' : 'btn-primary'}
                        style={{ flex: 1 }}
                        onClick={() => markWorn(outfit.id)}
                      >
                        <Check size={16} />
                        {worn ? 'Bugün giyildi' : 'Bunu giyiyorum'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === 'gardirop' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <header>
              <h1 className="serif-title" style={{ fontSize: 28 }}>
                Dolabım
              </h1>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                Toplam {garments.length} parça kayıtlı
              </p>
            </header>

            <div className="chip-row">
              {(['all', 'ust', 'alt', 'elbise', 'dis', 'ayakkabi', 'canta'] as const).map((cat) => (
                <button
                  key={cat}
                  className={`chip ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {categoryLabels[cat]}
                </button>
              ))}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 12,
              }}
            >
              {filteredGarments.map((item) => (
                <div
                  key={item.id}
                  className="card"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 10,
                    padding: 14,
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 18,
                      background: 'var(--bg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {item.imageDataUrl ? (
                      <img
                        src={item.imageDataUrl}
                        alt={item.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 18 }}
                      />
                    ) : (
                      <GarmentIcon kind={item.kind} color={item.color} size={46} />
                    )}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--subtle)' }}>
                      {categoryLabels[item.category]}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'stilist' && <StylistChat />}

        {tab === 'ekle' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <header>
              <h1 className="serif-title" style={{ fontSize: 28 }}>
                Yeni Parça Ekle
              </h1>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                Dolabına yeni bir kıyafet veya aksesuar ekle.
              </p>
            </header>

            <form className="card" onSubmit={handleAddGarment} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  padding: 12,
                  background: 'var(--bg)',
                  borderRadius: 16,
                  position: 'relative',
                }}
              >
                {newImage ? (
                  <>
                    <img
                      src={newImage}
                      alt="Önizleme"
                      style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 14 }}
                    />
                    <button
                      type="button"
                      onClick={() => setNewImage(undefined)}
                      aria-label="Fotoğrafı kaldır"
                      style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderRadius: 999,
                        width: 28,
                        height: 28,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        color: 'var(--ink)',
                      }}
                    >
                      <X size={15} />
                    </button>
                  </>
                ) : (
                  <GarmentIcon kind={newKind} color={newColor} size={64} />
                )}

                <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                  <Camera size={16} />
                  {newImage ? 'Fotoğrafı değiştir' : 'Fotoğraf yükle / çek'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 500 }}>
                Parça adı
                <input
                  type="text"
                  placeholder="Örn: Lacivert kazak"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    fontSize: 14,
                    fontFamily: 'inherit',
                  }}
                />
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 500 }}>
                Kategori
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as Category)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    fontSize: 14,
                    fontFamily: 'inherit',
                    background: '#fff',
                  }}
                >
                  <option value="ust">Üst</option>
                  <option value="alt">Alt</option>
                  <option value="elbise">Elbise</option>
                  <option value="dis">Dış giyim</option>
                  <option value="ayakkabi">Ayakkabı</option>
                  <option value="canta">Çanta</option>
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, fontWeight: 500 }}>
                Tür
                <select
                  value={newKind}
                  onChange={(e) => setNewKind(e.target.value as GarmentKind)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    fontSize: 14,
                    fontFamily: 'inherit',
                    background: '#fff',
                  }}
                >
                  <option value="top">Tişört / Bluz</option>
                  <option value="sweater">Triko / Kazak</option>
                  <option value="shirt">Gömlek</option>
                  <option value="jacket">Ceket / Blazer</option>
                  <option value="pants">Pantolon</option>
                  <option value="skirt">Etek</option>
                  <option value="dress">Elbise</option>
                  <option value="shoes">Sneaker / Ayakkabı</option>
                  <option value="boots">Bot</option>
                  <option value="bag">Çanta</option>
                </select>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13, fontWeight: 500 }}>
                Renk seçimi
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  style={{ width: 44, height: 32, border: 'none', background: 'none', cursor: 'pointer' }}
                />
              </label>

              <button type="submit" className="btn-primary">
                <Sparkles size={16} />
                Dolaba Ekle
              </button>

              {addedMsg && (
                <p style={{ fontSize: 13, color: 'var(--primary)', textAlign: 'center', fontWeight: 600 }}>
                  Parça dolabına eklendi!
                </p>
              )}
            </form>
          </section>
        )}

        {tab === 'favoriler' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <header>
              <h1 className="serif-title" style={{ fontSize: 28 }}>
                Favori Kombinler
              </h1>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                Beğendiğin kombinler burada saklanır.
              </p>
            </header>

            {favoriteOutfits.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: 28, color: 'var(--muted)' }}>
                Henüz favori kombin eklemedin.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {favoriteOutfits.map((outfit) => (
                  <div key={outfit.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 className="serif-title" style={{ fontSize: 19 }}>
                        {outfit.title}
                      </h3>
                      <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                        {outfit.why}
                      </p>
                    </div>
                    <button
                      onClick={() => toggleFavorite(outfit.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#D94B64' }}
                    >
                      <Heart size={20} fill="#D94B64" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'profil' && (
          <section style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <header>
              <h1 className="serif-title" style={{ fontSize: 28 }}>
                Profil
              </h1>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>
                Gardrops PWA · Beta
              </p>
            </header>

            <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, textAlign: 'center' }}>
              <div>
                <div className="serif-title" style={{ fontSize: 26, color: 'var(--primary)' }}>
                  {garments.length}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Parça</div>
              </div>
              <div>
                <div className="serif-title" style={{ fontSize: 26, color: 'var(--primary)' }}>
                  {favorites.length}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Favori</div>
              </div>
              <div>
                <div className="serif-title" style={{ fontSize: 26, color: 'var(--primary)' }}>
                  {wornIds.length}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Giyilen</div>
              </div>
            </div>

            <div className="card" style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.5 }}>
              <strong>PWA Hazır:</strong> Bu uygulama React + Vite + PWA altyapısıyla çalışır.
              Tarayıcıdan &ldquo;Ana Ekrana Ekle&rdquo; diyerek mobil uygulama gibi kullanabilirsin.
            </div>
          </section>
        )}
      </main>

      <nav className="tab-bar">
        <button className={`tab-btn ${tab === 'bugun' ? 'active' : ''}`} onClick={() => setTab('bugun')}>
          <Sun size={20} />
          Bugün
        </button>
        <button className={`tab-btn ${tab === 'gardirop' ? 'active' : ''}`} onClick={() => setTab('gardirop')}>
          <Shirt size={20} />
          Dolabım
        </button>
        <button className={`tab-btn ${tab === 'stilist' ? 'active' : ''}`} onClick={() => setTab('stilist')}>
          <MessageCircle size={20} />
          Stilist
        </button>
        <button className={`tab-btn ${tab === 'ekle' ? 'active' : ''}`} onClick={() => setTab('ekle')}>
          <PlusCircle size={20} />
          Ekle
        </button>
        <button className={`tab-btn ${tab === 'favoriler' ? 'active' : ''}`} onClick={() => setTab('favoriler')}>
          <Heart size={20} />
          Favoriler
        </button>
        <button className={`tab-btn ${tab === 'profil' ? 'active' : ''}`} onClick={() => setTab('profil')}>
          <User size={20} />
          Profil
        </button>
      </nav>
    </div>
  );
}

export default App;
