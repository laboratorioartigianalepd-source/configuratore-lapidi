export interface Dimensions {
  width: number;
  height: number;
}

export interface Material {
  id: string;
  name: string;
  color: string;
}

export interface CanvasObject {
  id: string;
  type: 'text' | 'image';
  x: number;
  y: number;
  text?: string;
  fontSizeCm?: number;
  fontFamily?: string;
  color?: string;
  align?: 'left' | 'center' | 'right';
  imageUrl?: string;
  fixedHeightPx?: number;
  lockedSize?: boolean;
  accessoryName?: string;
  scaleX?: number;
  rotation?: number;
  frameStyle?: string;
}

export interface ConfiguratorState {
  step: 'dimensions' | 'material' | 'editor';
  dimensions: Dimensions | null;
  material: Material | null;
  objects: CanvasObject[];
  totalPrice: number;
}