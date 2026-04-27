import { create } from 'zustand';

type UIState = {
  selectedFileId: string | null;
  sidebarOpen: boolean;        // 모바일 드로어
  expandedFolderIds: Set<string>;
  setSelectedFileId: (id: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  toggleFolderExpanded: (id: string) => void;
  setExpandedFolderIds: (ids: Iterable<string>) => void;
};

const STORAGE_KEY = 'my-notes:ui';

function loadInitial(): { selectedFileId: string | null; expanded: string[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { selectedFileId: null, expanded: [] };
    const parsed = JSON.parse(raw) as { selectedFileId?: string | null; expanded?: string[] };
    return {
      selectedFileId: parsed.selectedFileId ?? null,
      expanded: parsed.expanded ?? [],
    };
  } catch {
    return { selectedFileId: null, expanded: [] };
  }
}

function persist(state: Pick<UIState, 'selectedFileId' | 'expandedFolderIds'>) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        selectedFileId: state.selectedFileId,
        expanded: Array.from(state.expandedFolderIds),
      }),
    );
  } catch {
    // ignore
  }
}

const initial = loadInitial();

export const useUIStore = create<UIState>((set, get) => ({
  selectedFileId: initial.selectedFileId,
  sidebarOpen: false,
  expandedFolderIds: new Set(initial.expanded),

  setSelectedFileId: (id) => {
    set({ selectedFileId: id });
    persist({ selectedFileId: id, expandedFolderIds: get().expandedFolderIds });
  },

  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  toggleFolderExpanded: (id) => {
    const next = new Set(get().expandedFolderIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    set({ expandedFolderIds: next });
    persist({ selectedFileId: get().selectedFileId, expandedFolderIds: next });
  },

  setExpandedFolderIds: (ids) => {
    const next = new Set(ids);
    set({ expandedFolderIds: next });
    persist({ selectedFileId: get().selectedFileId, expandedFolderIds: next });
  },
}));
