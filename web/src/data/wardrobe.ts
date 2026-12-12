export type GarmentKind =
  | 'top'
  | 'sweater'
  | 'shirt'
  | 'jacket'
  | 'pants'
  | 'skirt'
  | 'dress'
  | 'shoes'
  | 'boots'
  | 'bag';

export type Category = 'ust' | 'alt' | 'elbise' | 'dis' | 'ayakkabi' | 'canta';

export type Occasion = 'gunluk' | 'is' | 'aksam';

export type Garment = {
  id: string;
  kind: GarmentKind;
  color: string;
  name: string;
  category: Category;
  imageDataUrl?: string;
};

export type Outfit = {
  id: string;
  occasion: Occasion;
  title: string;
  why: string;
  itemIds: string[];
};

export const categoryLabels: Record<Category | 'all', string> = {
  all: 'Tümü',
  ust: 'Üst',
  alt: 'Alt',
  elbise: 'Elbise',
  dis: 'Dış giyim',
  ayakkabi: 'Ayakkabı',
  canta: 'Çanta',
};

export const occasionLabels: Record<Occasion | 'all', string> = {
  all: 'Hepsi',
  gunluk: 'Günlük',
  is: 'İş',
  aksam: 'Akşam',
};

export const initialGarments: Garment[] = [
  { id: 'g1', kind: 'sweater', color: '#EFE6D8', name: 'Krem triko', category: 'ust' },
  { id: 'g2', kind: 'top', color: '#FFFFFF', name: 'Beyaz tişört', category: 'ust' },
  { id: 'g3', kind: 'shirt', color: '#BFD7F0', name: 'Mavi gömlek', category: 'ust' },
  { id: 'g4', kind: 'pants', color: '#4A6A8F', name: 'Denim pantolon', category: 'alt' },
  { id: 'g5', kind: 'pants', color: '#D8C3A5', name: 'Bej pantolon', category: 'alt' },
  { id: 'g6', kind: 'dress', color: '#7A2E3A', name: 'Bordo elbise', category: 'elbise' },
  { id: 'g7', kind: 'jacket', color: '#2F3E5C', name: 'Lacivert blazer', category: 'dis' },
  { id: 'g8', kind: 'jacket', color: '#7A7F5A', name: 'Haki ceket', category: 'dis' },
  { id: 'g9', kind: 'jacket', color: '#2B2B2B', name: 'Siyah deri ceket', category: 'dis' },
  { id: 'g10', kind: 'shoes', color: '#FFFFFF', name: 'Beyaz sneaker', category: 'ayakkabi' },
  { id: 'g11', kind: 'boots', color: '#2B2B2B', name: 'Siyah bot', category: 'ayakkabi' },
  { id: 'g12', kind: 'bag', color: '#B98A5A', name: 'Taba çanta', category: 'canta' },
];

export const outfits: Outfit[] = [
  {
    id: 'o1',
    occasion: 'gunluk',
    title: 'Rahat ama özenli',
    why: 'Triko serin sabaha uygun; beyaz sneaker ve taba çanta kombini ferahlatıyor.',
    itemIds: ['g1', 'g4', 'g10', 'g12'],
  },
  {
    id: 'o2',
    occasion: 'is',
    title: 'Ofis günü',
    why: 'Lacivert blazer ve bej pantolon resmi ama yumuşak. Akşam serinliği için bot.',
    itemIds: ['g7', 'g3', 'g5', 'g11'],
  },
  {
    id: 'o3',
    occasion: 'aksam',
    title: 'Akşam buluşması',
    why: 'Bordo elbiseyi bir süredir giymedin. Deri ceket ve botla akşama hazır.',
    itemIds: ['g6', 'g9', 'g11', 'g12'],
  },
  {
    id: 'o4',
    occasion: 'gunluk',
    title: 'Hafta sonu',
    why: 'Haki ceket ve denim rahat, beyaz tişört her şeyle uyumlu.',
    itemIds: ['g8', 'g2', 'g4', 'g10'],
  },
  {
    id: 'o5',
    occasion: 'is',
    title: 'Sade ofis',
    why: 'Krem triko ve bej pantolon; toplantı yoksa blazer gerekmez.',
    itemIds: ['g1', 'g5', 'g11', 'g12'],
  },
  {
    id: 'o6',
    occasion: 'aksam',
    title: 'Şık ama rahat',
    why: 'Deri ceket, beyaz tişört ve denim. Botla akşam için yeterince şık.',
    itemIds: ['g9', 'g2', 'g4', 'g11'],
  },
];

export function outfitItems(outfit: Outfit, garments: Garment[]): Garment[] {
  const byId = new Map(garments.map((g) => [g.id, g]));
  return outfit.itemIds.map((id) => byId.get(id)).filter((g): g is Garment => g !== undefined);
}
