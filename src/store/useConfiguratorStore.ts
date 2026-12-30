import { create } from 'zustand';

export type Step = 'tombType' | 'dimensions' | 'tombModel' | 'material' | 'editor';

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
  nome?: string;
  date?: string;
  fontSizeCm?: number;
  dateSizeCm?: number;
  color?: string;
  fontFamily?: string;
  align?: 'left' | 'center' | 'right';
  imageUrl?: string;
  fixedHeightPx?: number;
  fixedWidthPx?: number;
  lockedSize?: boolean;
  accessoryName?: string;
  sizeLabel?: string;
  scaleX?: number;
  rotation?: number;
  scaleXPercent?: number;
  separated?: boolean;
  [key: string]: any;
}

export interface Material {
  id: string;
  name: string;
  color: string;
  pricePerM2: number;
  texture?: string;
  pricePerLetter?: number;
  pricePerLetterSmall?: number;
  [key: string]: any;
}

interface Store {
  step: Step;
  dimensions: { width: number; height: number } | null;
  material: Material | null;
  objects: CanvasObject[];
  totalPrice: number;
  projectInfo: ProjectInfo | null;
  tombType: 'parete' | 'terra' | 'lastra' | null;
  tombModel: string | null;
  setProjectInfo: (info: ProjectInfo) => void;
  setDimensions: (dimensions: { width: number; height: number }) => void;
  setMaterial: (material: Material) => void;
  setTombType: (type: 'parete' | 'terra' | 'lastra') => void;
  setTombModel: (model: string) => void;
  addObject: (obj: CanvasObject) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  removeObject: (id: string) => void;
  setStep: (step: Step) => void;
  recalculatePrice: () => void;
  reset: () => void;
}

export const useConfiguratorStore = create<Store>((set, get) => ({
  step: 'tombType',
  dimensions: null,
  material: null,
  objects: [],
  totalPrice: 0,
  projectInfo: null,
  tombType: null,
  tombModel: null,

  setProjectInfo: (info) => set({ projectInfo: info }),

  setDimensions: (dimensions) => set({ dimensions }),

  setMaterial: (material) => set({ material }),

  setTombType: (type) => set({ tombType: type }),

  setTombModel: (model) => set({ tombModel: model }),

  addObject: (obj) => {
    set((state) => ({ objects: [...state.objects, obj] }));
    get().recalculatePrice();
  },

  updateObject: (id, updates) => {
    set((state) => ({
      objects: state.objects.map((obj) =>
        obj.id === id ? { ...obj, ...updates } : obj
      ),
    }));
    get().recalculatePrice();
  },

  removeObject: (id) => {
    set((state) => ({
      objects: state.objects.filter((obj) => obj.id !== id),
    }));
    get().recalculatePrice();
  },

  setStep: (step) => set({ step }),

  recalculatePrice: () => {
    const { objects, material } = get();
    if (!material) {
      set({ totalPrice: 0 });
      return;
    }
    let total = 0;
    objects.forEach((obj) => {
      if (obj.type === 'text' && obj.nome) {
        const letters = obj.nome.replace(/\s/g, '').length;
        const pricePerLetter = (obj.fontSizeCm || 2.5) < 2 ? (material.pricePerLetterSmall || 0) : (material.pricePerLetter || 0);
        total += letters * pricePerLetter;
      }
    });
    set({ totalPrice: total });
  },

  reset: () =>
    set({
      step: 'tombType',
      dimensions: null,
      material: null,
      objects: [],
      totalPrice: 0,
      projectInfo: null,
      tombType: null,
      tombModel: null,
    }),
}));