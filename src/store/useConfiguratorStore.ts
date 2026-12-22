import { create } from 'zustand';
import type { ConfiguratorState, CanvasObject } from '../types';

export interface ProjectInfo {
  nomeDefunto: string;
  numeroDefunti: number;
  borchie: boolean;
}

type Step = 'dimensions' | 'material' | 'editor';

interface Store extends ConfiguratorState {
  projectInfo: ProjectInfo | null;
  setProjectInfo: (info: ProjectInfo) => void;
  setDimensions: (dimensions: { width: number; height: number }) => void;
  setMaterial: (material: any) => void;
  setStep: (step: Step) => void;
  addObject: (obj: CanvasObject) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  removeObject: (id: string) => void;
  reset: () => void;
  recalculatePrice: () => void;
}

const PRICE_LETTER_SMALL = 4.5;
const PRICE_LETTER_LARGE = 6.5;

const calculatePrice = (objects: CanvasObject[]): number => {
  return objects.reduce((total, obj) => {
    if (obj.type === 'text' && obj.text) {
      const letters = obj.text.replace(/\s/g, '').length;
      const size = obj.fontSizeCm || 2.5;
      const pricePerLetter = size < 2 ? PRICE_LETTER_SMALL : PRICE_LETTER_LARGE;
      return total + letters * pricePerLetter;
    }
    return total;
  }, 0);
};

export const useConfiguratorStore = create<Store>((set, get) => ({
  step: 'dimensions' as Step,
  dimensions: null,
  material: null,
  objects: [],
  totalPrice: 0,
  projectInfo: null,

  setProjectInfo: (info) => set({ projectInfo: info }),

  setDimensions: (dimensions) => set({ dimensions }),

  setMaterial: (material) => set({ material }),

  setStep: (step) => set({ step }),

  addObject: (obj) => {
    const objects = [...get().objects, obj];
    set({
      objects,
      totalPrice: calculatePrice(objects),
    });
  },

  updateObject: (id, updates) => {
    const objects = get().objects.map((obj) =>
      obj.id === id ? { ...obj, ...updates } : obj
    );
    set({
      objects,
      totalPrice: calculatePrice(objects),
    });
  },

  removeObject: (id) => {
    const objects = get().objects.filter((obj) => obj.id !== id);
    set({
      objects,
      totalPrice: calculatePrice(objects),
    });
  },

  recalculatePrice: () => {
    const objects = get().objects;
    set({ totalPrice: calculatePrice(objects) });
  },

  reset: () =>
    set({
      step: 'dimensions' as Step,
      dimensions: null,
      material: null,
      objects: [],
      totalPrice: 0,
      projectInfo: null,
    }),
}));