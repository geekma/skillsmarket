import { create } from 'zustand';

// ============================================================
// 全局状态管理（语言由 i18next 管理，此处不再存储）
// ============================================================

export type ViewMode = 'geek' | 'noob';

interface AppState {
    // 极客/小白模式切换 (仅详情页使用)
    viewMode: ViewMode;
    setViewMode: (mode: ViewMode) => void;

    // 搜索
    searchQuery: string;
    setSearchQuery: (query: string) => void;

    // 当前选中的 Client Application
    selectedClientId: string | null;
    setSelectedClientId: (id: string | null) => void;

    // SmartClipboard 中动态填入的环境变量值
    envValues: Record<string, string>;
    setEnvValue: (key: string, value: string) => void;
    resetEnvValues: () => void;

    // 当前选中的分类
    selectedCategoryId: string | null;
    setSelectedCategoryId: (id: string | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
    viewMode: 'noob',
    setViewMode: (mode) => set({ viewMode: mode }),

    searchQuery: '',
    setSearchQuery: (query) => set({ searchQuery: query }),

    selectedClientId: null,
    setSelectedClientId: (id) => set({ selectedClientId: id }),

    envValues: {},
    setEnvValue: (key, value) =>
        set((state) => ({
            envValues: { ...state.envValues, [key]: value },
        })),
    resetEnvValues: () => set({ envValues: {} }),

    selectedCategoryId: null,
    setSelectedCategoryId: (id) => set({ selectedCategoryId: id }),
}));
