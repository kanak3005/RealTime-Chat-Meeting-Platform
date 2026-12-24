//Purpose: Room layout ka pure logic (React ke bina): page size, list ko pages mein todna, aur stage par kaun dikhega.
export const GRID_PAGE_SIZE = 12;
export const STRIP_PAGE_SIZE = 4;

export function pageCountFor(total, size) {
  return Math.max(1, Math.ceil(total / size));
}

export function pageSlice(items, page, size) {
  const pageCount = pageCountFor(items.length, size);
  const safePage = Math.min(Math.max(page, 0), pageCount - 1);
  const start = safePage * size;
  return {
    items: items.slice(start, start + size),
    page: safePage,
    pageCount,
  };
}

export function pickStage(participants, pinnedId, lastSpeakerId) {
  const byId = (id) => participants.find((participant) => participant.identity === id);
  return (
    byId(pinnedId) ||
    byId(lastSpeakerId) ||
    participants.find((participant) => !participant.isLocal) ||
    participants[0] ||
    null
  );
}