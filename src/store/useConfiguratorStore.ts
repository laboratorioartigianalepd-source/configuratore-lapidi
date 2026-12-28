import { create } from 'zustand';

export type Step = 'tombType' | 'dimensions' | 'material' | 'editor';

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
  fontSizeCm?: number;
  dateSizeCm?: number;
  fontFamily?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  imageUrl?: string;
  fixedHeightPx?: number;
  fixedWidthPx?: number;
  lockedSize?: boolean;
  accessoryName?: string;
  sizeLabel?: string;
  scaleX?: number;
  scaleXPercent?: number;
  rotation?: number;
}

export interface Material {
  id: string;
  name: string;
  color: string;
  pricePerM2: number;
}

interface Store {
  step: Step;
  dimensions: { width: number; height: number } | null;
  material: Material | null;
  objects: CanvasObject[];
  totalPrice: number;
  projectInfo: ProjectInfo | null;
  tombType: 'lastra' | 'terra' | null;
  tombModel: string | null;
  setProjectInfo: (info: ProjectInfo) => void;
  setDimensions: (dimensions: { width: number; height: number }) => void;
  setMaterial: (material: Material) => void;
  setStep: (step: Step) => void;
  setTombType: (type: 'lastra' | 'terra' | null) => void;
  setTombModel: (model: string | null) => void;
  addObject: (obj: CanvasObject) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  removeObject: (id: string) => void;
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

  setStep: (step) => set({ step }),

  setTombType: (type) => set({ tombType: type }),

  setTombModel: (model) => set({ tombModel: model }),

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

  recalculatePrice: () => {
    const { objects } = get();
    let total = 0;
    objects.forEach((obj) => {
      if (obj.type === 'text' && obj.nome) {
        const letters = obj.nome.replace(/\s/g, '').length;
        const height = obj.fontSizeCm || 2.5;
        const pricePerLetter = height < 2 ? 2.5 : 4;
        total += letters * pricePerLetter;
      }
      if (obj.type === 'image' && obj.accessoryName) {
        if (obj.accessoryName.startsWith('INCA')) total += 45;
        else if (obj.accessoryName.startsWith('CRO')) total += 35;
        else if (obj.accessoryName.startsWith('MAD') || obj.accessoryName.startsWith('CRI') || obj.accessoryName.startsWith('ANG') || obj.accessoryName.startsWith('SAN')) total += 55;
        else if (obj.accessoryName.startsWith('FLOR')) total += 25;
        else if (obj.accessoryName.startsWith('FREG')) total += 20;
        else if (obj.accessoryName.startsWith('IMM')) total += 30;
        else if (obj.accessoryName === 'Fotoceramica') total += 80;
        else if (obj.accessoryName.toLowerCase().includes('vaso')) total += 40;
        else if (obj.accessoryName.toLowerCase().includes('lumino')) total += 35;
        else if (obj.accessoryName === 'Borchia') total += 5;
        else total += 30;
      }
    });
    set({ totalPrice: total });
  },

  reset: () => set({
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