// src/store/useConfiguratorStore.ts

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { ConfiguratorState, CanvasObject } from '../types';

// === Prezzi (puoi modificarli quando vuoi) ===
const PRICE_LETTER_SMALL = 4.50; // altezza < 2 cm
const PRICE_LETTER_LARGE = 6.50; // altezza >= 2 cm

const calculatePrice = (objects: CanvasObject[]): number => {
  let total = 0;

  objects.forEach((obj) => {
    if (obj.type === 'text' && obj.text && obj.fontSizeCm) {
      const letterCount = obj.text.replace(/\s/g, '').length;
      const unitPrice = obj.fontSizeCm < 2 ? PRICE_LETTER_SMALL : PRICE_LETTER_LARGE;
      total += letterCount * unitPrice;
    }

    if (obj.type === 'image' && typeof obj.price === 'number') {
      total += obj.price;
    }
  });

  return Number(total.toFixed(2));
};

export const useConfiguratorStore = create<ConfiguratorState>((set, get) => ({
  step: 'dimensions',
  dimensions: null,
  material: null,
  objects: [],
  totalPrice: 0,

  setStep: (step) => set({ step }),

  setDimensions: (dimensions) => {
    set({ dimensions });
    set({ step: 'material' });
  },

  setMaterial: (material) => {
    set({ material });
    set({ step: 'editor' });
  },

  addObject: (object) => {
    const newObjects = [...get().objects, { ...object, id: object.id || uuidv4() }];
    set({
      objects: newObjects,
      totalPrice: calculatePrice(newObjects),
    });
  },

  updateObject: (id, updates) => {
    const newObjects = get().objects.map((obj) =>
      obj.id === id ? { ...obj, ...updates } : obj
    );
    set({
      objects: newObjects,
      totalPrice: calculatePrice(newObjects),
    });
  },

  removeObject: (id) => {
    const newObjects = get().objects.filter((obj) => obj.id !== id);
    set({
      objects: newObjects,
      totalPrice: calculatePrice(newObjects),
    });
  },

  recalculatePrice: () => {
    set({ totalPrice: calculatePrice(get().objects) });
  },

  reset: () =>
    set({
      step: 'dimensions',
      dimensions: null,
      material: null,
      objects: [],
      totalPrice: 0,
    }),
}));