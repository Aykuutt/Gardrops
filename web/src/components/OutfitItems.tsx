import { useState } from 'react';
import { RefreshCw, RotateCcw, X } from 'lucide-react';
import { categoryLabels, type Garment, type Outfit } from '../data/wardrobe';
import { useAppState } from '../state/AppStateContext';
import { GarmentIcon } from './GarmentIcon';

type Slot = { slotId: string; item: Garment; swapped: boolean };

// Kombin kartındaki parçalar. Her parçanın üstündeki düğmeyle yalnızca o parça,
// dolaptaki aynı kategoriden başka bir parçayla değiştirilebilir.
export function OutfitItems({ outfit }: { outfit: Outfit }) {
  const { garments, outfitSwaps, swapOutfitItem, resetOutfitSwaps } = useAppState();
  const [editingSlot, setEditingSlot] = useState<string | null>(null);

  const byId = new Map(garments.map((g) => [g.id, g]));
  const swaps = outfitSwaps[outfit.id] ?? {};

  const slots: Slot[] = outfit.itemIds.flatMap((slotId) => {
    const swappedId = swaps[slotId];
    const item = (swappedId && byId.get(swappedId)) || byId.get(slotId);
    return item ? [{ slotId, item, swapped: item.id !== slotId }] : [];
  });

  const editing = slots.find((s) => s.slotId === editingSlot) ?? null;
  const inOutfit = new Set(slots.map((s) => s.item.id));
  const alternatives = editing
    ? garments.filter((g) => g.category === editing.item.category && !inOutfit.has(g.id))
    : [];
  // Asıl parça başka bir yuvaya seçilmişse onu tekrar önerme.
  const original =
    editing?.swapped && !inOutfit.has(editing.slotId) ? byId.get(editing.slotId) : undefined;
  const hasSwaps = slots.some((s) => s.swapped);

  const choose = (garmentId: string) => {
    if (!editing) return;
    swapOutfitItem(outfit.id, editing.slotId, garmentId);
    setEditingSlot(null);
  };

  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {slots.map(({ slotId, item, swapped }) => {
          const active = slotId === editingSlot;
          return (
            <div
              key={slotId}
              style={{
                position: 'relative',
                background: active ? 'var(--surface-tint)' : 'var(--bg)',
                border: `1px solid ${active || swapped ? 'var(--accent)' : 'transparent'}`,
                borderRadius: 14,
                padding: '10px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                textAlign: 'center',
              }}
            >
              <button
                onClick={() => setEditingSlot(active ? null : slotId)}
                aria-label={`${item.name} parçasını değiştir`}
                aria-expanded={active}
                title="Bu parçayı değiştir"
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 4,
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  border: '1px solid var(--border)',
                  background: active ? 'var(--primary)' : 'var(--surface)',
                  color: active ? 'var(--on-primary)' : 'var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <RefreshCw size={12} />
              </button>
              <GarmentIcon kind={item.kind} color={item.color} size={38} />
              <span style={{ fontSize: 11, color: 'var(--ink)', fontWeight: 500 }}>{item.name}</span>
            </div>
          );
        })}
      </div>

      {editing && (
        <div
          style={{
            marginTop: 10,
            padding: 12,
            borderRadius: 14,
            background: 'var(--surface-tint)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>
              {editing.item.name} yerine
            </span>
            <button
              onClick={() => setEditingSlot(null)}
              aria-label="Vazgeç"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--subtle)', padding: 2 }}
            >
              <X size={16} />
            </button>
          </div>

          {alternatives.length === 0 && !original ? (
            <p style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.45 }}>
              Dolabında başka {categoryLabels[editing.item.category].toLocaleLowerCase('tr')} parçası yok. Ekle
              sekmesinden yeni parça ekleyebilirsin.
            </p>
          ) : (
            <div className="chip-row" style={{ gap: 8 }}>
              {original && (
                <AlternativeButton garment={original} label="Asıl parça" onClick={() => choose(original.id)} />
              )}
              {alternatives
                .filter((g) => g.id !== original?.id)
                .map((g) => (
                  <AlternativeButton key={g.id} garment={g} onClick={() => choose(g.id)} />
                ))}
            </div>
          )}
        </div>
      )}

      {hasSwaps && !editing && (
        <button
          onClick={() => resetOutfitSwaps(outfit.id)}
          style={{
            marginTop: 8,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--primary)',
            fontSize: 12,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            padding: 0,
          }}
        >
          <RotateCcw size={12} />
          Önerilen kombine dön
        </button>
      )}
    </div>
  );
}

function AlternativeButton({ garment, label, onClick }: { garment: Garment; label?: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={`${garment.name} ile değiştir`}
      style={{
        flex: '0 0 auto',
        width: 84,
        background: 'var(--surface)',
        border: '1px solid var(--hairline)',
        borderRadius: 12,
        padding: '8px 6px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      <GarmentIcon kind={garment.kind} color={garment.color} size={30} />
      <span style={{ fontSize: 11, color: 'var(--ink)', fontWeight: 500, lineHeight: 1.2 }}>{garment.name}</span>
      {label && <span style={{ fontSize: 10, color: 'var(--primary)', fontWeight: 600 }}>{label}</span>}
    </button>
  );
}
