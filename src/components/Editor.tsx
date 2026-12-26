import { create } from 'zustand';

export type Step = 'dimensions' | 'material' | 'editor';

export interface ProjectInfo {
  nomeDefunto: string;
  numeroDefunti: number;
  borchie: boolean;
}

export interface CanvasObject {
  id: string;
  type: 'text' | 'image';
  x: number;
  y: number;
  text?: string;
  nome?: string;
  date?: string;
  fontFamily?: string;
  fontSizeCm?: number;
  dateSizeCm?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
  imageUrl?: string;
  fixedHeightPx?: number;
  lockedSize?: boolean;
  accessoryName?: string;
  scaleX?: number;
  rotation?: number;
  sizeLabel?: string;
}

export interface Material {
  id: string;
  name: string;
  color: string;
}

export interface Store {
  step: Step;
  dimensions: { width: number; height: number } | null;
  material: Material | null;
  objects: CanvasObject[];
  totalPrice: number;
  projectInfo: ProjectInfo | null;
  selectedId: string | null;
  setProjectInfo: (info: ProjectInfo) => void;
  setDimensions: (dimensions: { width: number; height: number }) => void;
  setMaterial: (material: Material) => void;
  setStep: (step: Step) => void;
  addObject: (obj: CanvasObject) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  removeObject: (id: string) => void;
  setSelectedId: (id: string | null) => void;
  recalculatePrice: () => void;
  reset: () => void;
}

export const useConfiguratorStore = create<Store>((set, get) => ({
  step: 'dimensions',
  dimensions: null,
  material: null,
  objects: [],
  totalPrice: 0,
  projectInfo: null,
  selectedId: null,

  setProjectInfo: (info) => set({ projectInfo: info }),
  setDimensions: (dimensions) => set({ dimensions }),
  setMaterial: (material) => set({ material }),
  setStep: (step) => set({ step }),

  addObject: (obj) => {
    set((state) => ({ objects: [...state.objects, obj] }));
    get().recalculatePrice();
  },

  updateObject: (id, updates) => {
    set((state) => ({
      objects: state.objects.map((o) => (o.id === id ? { ...o, ...updates } : o)),
    }));
    get().recalculatePrice();
  },

  removeObject: (id) => {
    set((state) => ({ objects: state.objects.filter((o) => o.id !== id) }));
    get().recalculatePrice();
  },

  setSelectedId: (id) => set({ selectedId: id }),

  recalculatePrice: () => {
    const { objects } = get();
    let total = 0;
    objects.forEach((obj) => {
      if (obj.type === 'text' && obj.nome) {
        const chars = obj.nome.length + (obj.date?.length || 0);
        const size = obj.fontSizeCm || 2.5;
        total += chars * (size < 2 ? 0.5 : 0.8);
      }
      if (obj.type === 'image') {
        total += 15;
      }
    });
    set({ totalPrice: total });
  },

  reset: () => set({
    step: 'dimensions',
    dimensions: null,
    material: null,
    objects: [],
    totalPrice: 0,
    projectInfo: null,
    selectedId: null,
  }),
}));