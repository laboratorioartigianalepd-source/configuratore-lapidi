// src/types/index.ts

export interface Dimensions {
  width: number;  // in cm
  height: number; // in cm
}

export interface Material {
  id: string;
  name: string;
  textureUrl: string;
}

export interface FontStyle {
  id: string;
  name: string;
  previewUrl: string;
  fontFamily: string;
}

export interface TextFinish {
  id: string;
  name: string;
  color: string;
}

export interface CanvasObject {
  id: string;
  type: 'text' | 'image';
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  rotation: number;

  // Solo per type === 'text'
  text?: string;
  fontId?: string;
  finishId?: string;
  fontSizeCm?: number;

  // Solo per type === 'image'
  imageUrl?: string;
  price?: number;
  name?: string;
}

export interface ConfiguratorState {
  step: 'dimensions' | 'material' | 'editor';

  dimensions: Dimensions | null;
  material: Material | null;
  objects: CanvasObject[];

  totalPrice: number;

  setStep: (step: ConfiguratorState['step']) => void;
  setDimensions: (dimensions: Dimensions) => void;
  setMaterial: (material: Material) => void;
  addObject: (object: CanvasObject) => void;
  updateObject: (id: string, updates: Partial<CanvasObject>) => void;
  removeObject: (id: string) => void;
  recalculatePrice: () => void;
  reset: () => void;
}