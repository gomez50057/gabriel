export function boardSize(width) {
  if (width >= 1320) return { key: "lg", columns: 4 };
  if (width >= 870) return { key: "md", columns: 3 };
  if (width >= 540) return { key: "sm", columns: 2 };
  return { key: "xs", columns: 1 };
}

export function readingOrder(layout) {
  return [...layout].sort((a, b) => a.y - b.y || a.x - b.x);
}

// Cada tarjeta ocupa una o más columnas. Buscar primero el hueco más alto
// mantiene el mosaico compacto incluso cuando cambia el tamaño de una pieza.
export function packTiles(slots, columns) {
  const occupied = [];
  return slots.map(slot => {
    const w = Math.min(columns, Math.max(1, slot.w));
    const mask = (1 << w) - 1;
    for (let y = 0; ; y++) {
      for (let x = 0; x <= columns - w; x++) {
        const cells = mask << x;
        if (occupied.slice(y, y + slot.h).some(row => row & cells)) continue;
        for (let line = y; line < y + slot.h; line++) occupied[line] = (occupied[line] || 0) | cells;
        return { ...slot, x, y, w, moved: false };
      }
    }
  });
}

export function boardLayout(items, saved, columns) {
  const defaults = new Map(items.map(item => [item.id, {
    i: item.id, minW: 1, maxW: columns, minH: 3, maxH: 10,
    w: item.wide && columns >= 3 ? 2 : 1,
    h: item.wide && columns < 3 ? 4 : item.rows || 5,
  }]));
  const slots = [];
  for (const slot of Array.isArray(saved) ? saved : []) {
    const base = defaults.get(slot.i);
    if (!base) continue;
    if (Number.isInteger(slot.w) && Number.isInteger(slot.h)) {
      base.w = Math.min(columns, Math.max(1, slot.w));
      base.h = Math.min(10, Math.max(3, slot.h));
    }
    slots.push(base);
    defaults.delete(slot.i);
  }
  return packTiles([...slots, ...defaults.values()], columns);
}

export function mosaicCompactor(original) {
  const ordered = readingOrder(original);
  return {
    type: "vertical",
    allowOverlap: true,
    compact(layout, columns) {
      const dragging = layout.find(slot => slot.moved);
      if (!dragging) return packTiles(layout, columns);

      // Usar la posición de inicio como referencia para que el destino no salte
      // de una tarjeta a otra a medida que las demás se reacomodan.
      const origin = ordered.find(slot => slot.i === dragging.i);
      const x = dragging.x > origin.x ? dragging.x + dragging.w - 1 : dragging.x;
      const y = dragging.y > origin.y ? dragging.y + Math.floor(dragging.h / 2) : dragging.y;
      const target = ordered.findIndex(slot =>
        x >= slot.x && x < slot.x + slot.w && y >= slot.y && y < slot.y + slot.h
      );
      const next = ordered.filter(slot => slot.i !== dragging.i);
      next.splice(target < 0 ? next.length : target, 0, dragging);
      return packTiles(next, columns);
    },
  };
}
