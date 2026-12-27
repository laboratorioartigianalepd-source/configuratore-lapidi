import { create } from 'zustand';

export type Step = 'type' | 'dimensions' | 'material' | 'editor';

export interface ProjectInfo {
  nomeDefunto: string;
  numeroDefunti?: number;
  borchie?: boolean;
}

export interface Material {
  id: string;
  name: string;
  color: string;
  pricePerM2?: number;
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
  scaleXPercent?: number;
}

interface Store {
  step: Step;
  dimensions: { width: number; height: number } | null;
  material: Material | null;
  objects: CanvasObject[];
  totalPrice: number;
  projectInfo: ProjectInfo | null;
  tombType: 'parete' | 'terra' | null;
  tombModel: string | null;
  tombSize: { ground: string; headstone: { w: number; h: number } } | null;

  setStep: (step: Step) => void;
  setProjectInfo: (info: ProjectInfo) => void;
  setDimensions: (dimensions: { width: number; height: number }) => void;
  setMaterial: (material: Material) => void;
  addObject: (obj: CanvasObject) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  removeObject: (id: string) => void;
  setTombType: (type: 'parete' | 'terra' | null) => void;
  setTombModel: (model: string | null) => void;
  setTombSize: (size: any) => void;
  recalculatePrice: () => void;
  reset: () => void;
}

export const useConfiguratorStore = create<Store>((set, get) => ({
  step: 'type',
  dimensions: null,
  material: null,
  objects: [],
  totalPrice: 0,
  projectInfo: null,
  tombType: null,
  tombModel: null,
  tombSize: null,

  setStep: (step) => set({ step }),
  setProjectInfo: (info) => set({ projectInfo: info }),
  setDimensions: (dimensions) => set({ dimensions }),
  setMaterial: (material) => set({ material }),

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

  setTombType: (type) => set({ tombType: type }),
  setTombModel: (model) => set({ tombModel: model }),
  setTombSize: (size) => set({ tombSize: size }),

  recalculatePrice: () => {
    const { objects } = get();
    let total = 0;
    objects.forEach((obj) => {
      if (obj.type === 'text' && obj.nome) {
        const letters = obj.nome.replace(/\s/g, '').length;
        const height = obj.fontSizeCm || 2.5;
        total += letters * (height < 2 ? 8 : 12);
      }
      if (obj.type === 'image' && obj.accessoryName) {
        total += 15;
      }
    });
    set({ totalPrice: total });
  },

  reset: () =>
    set({
      step: 'type',
      dimensions: null,
      material: null,
      objects: [],
      totalPrice: 0,
      projectInfo: null,
      tombType: null,
      tombModel: null,
      tombSize: null,
    }),
}));