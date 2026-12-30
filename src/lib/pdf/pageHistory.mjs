export const initialHistory = {
  past: [],
  present: { documents: [], pages: [] },
  future: [],
};

export function pageHistory(state, action) {
  const { past, present, future } = state;
  switch (action.type) {
    case "undo":
      return !past.length ? state : {
        past: past.slice(0, -1), present: past.at(-1), future: [present, ...future],
      };
    case "redo":
      return !future.length ? state : {
        past: [...past, present], present: future[0], future: future.slice(1),
      };
    case "clear":
      return initialHistory;
    case "edit":
      // Solo se guardan referencias a archivos y páginas, sin copiar sus bytes.
      return {
        past: [...past.slice(-29), present],
        present: { documents: action.documents ?? present.documents, pages: action.pages },
        future: [],
      };
    default:
      return state;
  }
}
