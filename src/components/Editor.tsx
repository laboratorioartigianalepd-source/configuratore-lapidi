import { useState, useRef, useEffect } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import AddTextPanel from './AddTextPanel';
import { collection, addDoc, serverTimestamp, getDocs, query, where, deleteDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';

interface Subtype {
  id: string;
  name: string;
  image?: string;
  imageUrl?: string;
  heightCm?: number;
  items?: { id: string; name: string; imageUrl: string; heightCm?: number }[];
}

interface Category {
  id: string;
  name: string;
  image?: string;
  noColor?: boolean;
  largeSizes?: boolean;
  advancedControls?: boolean;
  subtypes: Subtype[];
}

interface Proposta {
  id: string;
  name: string;
  image?: string;
  width: number;
  height: number;
  objects: any[];
  isUserSaved?: boolean;
}

const cleanObject = (obj: any) => {
  const cleaned: any = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined) {
      cleaned[key] = value;
    }
  });
  return cleaned;
};

// ===== REGOLA QUESTO VALORE PER GLI INCA =====
// 1.0 = dimensione normale
// 1.1 = +10% più grande
// 0.9 = -10% più piccolo
// ===== REGOLA OGNI INCA SINGOLARMENTE =====
const INCA_MULTIPLIERS: Record<string, number> = {
  'INCA1': 1.0,
  'INCA2': 1.0,
  'INCA3': 1.05,
  'INCA4': 1.0,
  'INCA5': 0.95,
  'INCA6': 1.0,
  'INCA7': 1.0,
  'INCA8': 1.15,
  'INCA9': 1.1,
  'INCA10': 1.0,
  'INCA11': 1.0,
  'INCA12': 1.0,
  'INCA13': 1.0,
  'INCA14': 1.0,
  'INCA15': 1.0,
  'INCA16': 1.0,
  'INCA17': 1.0,
  'INCA18': 1.0,
  'INCA19': 1.0,
  'INCA20': 1.0,
  'INCA21': 1.0,
  'INCA22': 1.0,
  'INCA23': 1.0,
  'INCA24': 3.2,
  'INCA25': 2.0,
  'INCA26': 1.0,
  'INCA27': 1.0,
  'INCA28': 1.0,
  'INCA29': 1.0,
  'INCA30': 1.0,
};
const getIncaMultiplier = (name: string) => INCA_MULTIPLIERS[name] || 1.0;
// ==========================================
// =============================================

const PROPOSTE_PREDEFINITE: Proposta[] = [
  {
    id: 'prop1',
    name: 'Classica semplice',
    image: '/proposte/prop1.jpg',
    width: 75,
    height: 65,
    objects: [
      { type: 'text', nome: 'MARIO ROSSI', fontSizeCm: 3.5, x: 15, y: 25, color: '#333', fontFamily: 'serif', align: 'center' },
      { type: 'text', nome: '1940 - 2024', fontSizeCm: 2, x: 25, y: 32, color: '#555', fontFamily: 'serif', align: 'center' },
    ],
  },
  {
    id: 'prop2',
    name: 'Con croce',
    image: '/proposte/prop2.jpg',
    width: 75,
    height: 65,
    objects: [
      { type: 'image', imageUrl: '/accessori/croci/CRO.01.png', accessoryName: 'CRO.01', x: 30, y: 5, fixedHeightPx: 0, fixedWidthPx: 0, scaleX: 1, rotation: 0 },
      { type: 'text', nome: 'FAMIGLIA BIANCHI', fontSizeCm: 3, x: 15, y: 35, color: '#333', fontFamily: 'serif', align: 'center' },
    ],
  },
  {
    id: 'prop3',
    name: 'Con foto',
    image: '/proposte/prop3.jpg',
    width: 75,
    height: 65,
    objects: [
      { type: 'image', imageUrl: '/accessori/inca/INCA1.png', accessoryName: 'INCA1', sizeLabel: '9×12', x: 28, y: 5, fixedHeightPx: 0, fixedWidthPx: 0, scaleX: 1, rotation: 0 },
      { type: 'text', nome: 'GIUSEPPE VERDI', fontSizeCm: 3, x: 15, y: 40, color: '#333', fontFamily: 'serif', align: 'center' },
      { type: 'text', nome: '15.03.1935 - 22.11.2023', fontSizeCm: 1.8, x: 18, y: 46, color: '#555', fontFamily: 'serif', align: 'center' },
    ],
  },
];

const PREDEFINED_SIZES = [
  { label: '6×8', w: 6, h: 8, shape: 'rect' },
  { label: '7×9', w: 7, h: 9, shape: 'rect' },
  { label: '8×10', w: 8, h: 10, shape: 'rect' },
  { label: '9×12', w: 9, h: 12, shape: 'rect' },
  { label: '10×15', w: 10, h: 15, shape: 'rect' },
  { label: '11×15', w: 11, h: 15, shape: 'rect' },
  { label: '13×18', w: 13, h: 18, shape: 'rect' },
  { label: '18×24', w: 18, h: 24, shape: 'rect' },
  { label: '6×8 ovale', w: 6, h: 8, shape: 'oval' },
  { label: '7×9 ovale', w: 7, h: 9, shape: 'oval' },
  { label: '8×10 ovale', w: 8, h: 10, shape: 'oval' },
  { label: '9×12 ovale', w: 9, h: 12, shape: 'oval' },
  { label: '11×15 ovale', w: 11, h: 15, shape: 'oval' },
  { label: '13×18 ovale', w: 13, h: 18, shape: 'oval' },
  { label: '18×24 ovale', w: 18, h: 24, shape: 'oval' },
];

const HEIGHT_SIZES_STANDARD = [
  { label: 'H8', h: 8 },
  { label: 'H10', h: 10 },
  { label: 'H12', h: 12 },
  { label: 'H14', h: 14 },
  { label: 'H16', h: 16 },
  { label: 'H18', h: 18 },
  { label: 'H20', h: 20 },
  { label: 'H22', h: 22 },
  { label: 'H24', h: 24 },
];

const HEIGHT_SIZES_LARGE = [
  { label: 'H10', h: 10 },
  { label: 'H12', h: 12 },
  { label: 'H14', h: 14 },
  { label: 'H16', h: 16 },
  { label: 'H18', h: 18 },
  { label: 'H20', h: 20 },
  { label: 'H22', h: 22 },
  { label: 'H24', h: 24 },
  { label: 'H26', h: 26 },
  { label: 'H28', h: 28 },
  { label: 'H30', h: 30 },
  { label: 'H32', h: 32 },
  { label: 'H35', h: 35 },
  { label: 'H40', h: 40 },
  { label: 'H45', h: 45 },
  { label: 'H50', h: 50 },
  { label: 'H55', h: 55 },
  { label: 'H60', h: 60 },
  { label: 'H65', h: 65 },
];

const IMAGE_COLORS = [
  { name: 'Naturale', color: 'natural' },
  { name: 'Oro', color: '#D4AF37' },
  { name: 'Argento', color: '#C0C0C0' },
  { name: 'Bronzo', color: '#8B6914' },
  { name: 'Rame', color: '#B87333' },
  { name: 'Marrone', color: '#5D4037' },
  { name: 'Marrone scuro', color: '#3E2723' },
  { name: 'Rosso scuro', color: '#7B241C' },
  { name: 'Rosso', color: '#C62828' },
  { name: 'Arancio', color: '#E65100' },
  { name: 'Giallo', color: '#F9A825' },
  { name: 'Verde', color: '#2E7D32' },
  { name: 'Verde scuro', color: '#1B5E20' },
  { name: 'Grigio', color: '#616161' },
  { name: 'Nero', color: '#222222' },
  { name: 'Bianco', color: '#FFFFFF' },
  { name: 'Rosa', color: '#F48FB1' },
  { name: 'Rosa chiaro', color: '#FCE4EC' },
  { name: 'Magenta', color: '#C2185B' },
  { name: 'Viola', color: '#7B1FA2' },
  { name: 'Blu', color: '#1565C0' },
  { name: 'Blu scuro', color: '#0D47A1' },
  { name: 'Azzurro', color: '#29B6F6' },
];

const florInciso = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,23,24,25,27,];
const florBasso = [15,16,17,18,19,20,21,22,26,28,29,30,31,32,33,34,35,36,37];

const generateFlorItems = (numbers: number[]) => {
  const items: { id: string; name: string; imageUrl: string }[] = [];
  numbers.forEach(n => {
    const base = `FLOR.${String(n).padStart(2,'0')}`;
    if (n === 1) {
      items.push({ id: `${base}-rosso`, name: 'FLOR.01 Rosso', imageUrl: `/accessori/flor/${base}-rosso.png` });
      items.push({ id: `${base}-rosa`, name: 'FLOR.01 Rosa', imageUrl: `/accessori/flor/${base}-rosa.png` });
      items.push({ id: `${base}-bianco`, name: 'FLOR.01 Bianco', imageUrl: `/accessori/flor/${base}-bianco.png` });
      items.push({ id: `${base}-blu-brillante`, name: 'FLOR.01 Blu brillante', imageUrl: `/accessori/flor/${base}-blu-brillante.png` });
      items.push({ id: `${base}-blu-scuro`, name: 'FLOR.01 Blu scuro', imageUrl: `/accessori/flor/${base}-blu-scuro.png` });
      items.push({ id: `${base}-giallo`, name: 'FLOR.01 Giallo', imageUrl: `/accessori/flor/${base}-giallo.png` });
    } else {
      items.push({ id: base, name: base, imageUrl: `/accessori/flor/${base}.png` });
    }
  });
  return items;
};

const INCISIONI_CATEGORIES: Category[] = [
  {
    id: 'fotoscavo',
    name: 'Foto scavo',
    image: '/accessori/cat-fotoscavo.jpg',
    subtypes: Array.from({ length: 30 }, (_, i) => ({
      id: `INCA${i + 1}`,
      name: `INCA${i + 1}`,
      imageUrl: `/accessori/inca/INCA${i + 1}.png`,
    })),
  },
  {
    id: 'croci',
    name: 'Croci',
    image: '/accessori/cat-croci.jpg',
    subtypes: Array.from({ length: 18 }, (_, i) => ({
      id: `CRO.${String(i + 1).padStart(2, '0')}`,
      name: `CRO.${String(i + 1).padStart(2, '0')}`,
      imageUrl: `/accessori/croci/CRO.${String(i + 1).padStart(2, '0')}.png`,
    })),
  },
  {
    id: 'sacre',
    name: 'Immagini sacre',
    image: '/accessori/cat-sacre.jpg',
    subtypes: [
      { id: 'madonne', name: 'Madonne', image: '/accessori/sub-madonne.jpg', items: Array.from({ length: 20 }, (_, i) => ({ id: `MAD.${String(i + 1).padStart(2, '0')}`, name: `MAD.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/sacre/madonne/MAD.${String(i + 1).padStart(2, '0')}.png` })) },
      { id: 'cristi', name: 'Cristi', image: '/accessori/sub-cristi.jpg', items: Array.from({ length: 20 }, (_, i) => ({ id: `CRI.${String(i + 1).padStart(2, '0')}`, name: `CRI.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/sacre/cristi/CRI.${String(i + 1).padStart(2, '0')}.png` })) },
      { id: 'angeli', name: 'Angeli', image: '/accessori/sub-angeli.jpg', items: Array.from({ length: 6 }, (_, i) => ({ id: `ANG.${String(i + 1).padStart(2, '0')}`, name: `ANG.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/sacre/angeli/ANG.${String(i + 1).padStart(2, '0')}.png` })) },
      { id: 'santi', name: 'Santi', image: '/accessori/sub-santi.jpg', items: Array.from({ length: 20 }, (_, i) => ({ id: `SAN.${String(i + 1).padStart(2, '0')}`, name: `SAN.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/sacre/santi/SAN.${String(i + 1).padStart(2, '0')}.png` })) },
    ],
  },
  {
    id: 'floreale-inciso',
    name: 'Decoro floreale inciso',
    image: '/accessori/cat-floreale-inciso.jpg',
    noColor: true,
    largeSizes: true,
    advancedControls: true,
    subtypes: [
      { id: 'flor-inciso', name: 'Floreale inciso', image: '/accessori/sub-flor-inciso.jpg', items: generateFlorItems(florInciso) },
    ],
  },
  {
    id: 'floreale-bassorilievo',
    name: 'Decoro floreale bassorilievo',
    image: '/accessori/cat-floreale-basso.jpg',
    noColor: true,
    largeSizes: true,
    advancedControls: true,
    subtypes: [
      { id: 'flor-basso', name: 'Floreale bassorilievo', image: '/accessori/sub-flor-basso.jpg', items: generateFlorItems(florBasso) },
    ],
  },
  {
    id: 'bassorilievo',
    name: 'Bassorilievo scultura',
    image: '/accessori/cat-bassorilievo.jpg',
    subtypes: [
      { id: 'madonne-b', name: 'Madonne', image: '/accessori/sub-madonne-b.jpg' },
      { id: 'cristi-b', name: 'Cristi', image: '/accessori/sub-cristi-b.jpg' },
      { id: 'angeli-b', name: 'Angeli', image: '/accessori/sub-angeli-b.jpg' },
      { id: 'santi-b', name: 'Santi', image: '/accessori/sub-santi-b.jpg' },
    ],
  },
  {
    id: 'varie',
    name: 'Immagini varie',
    image: '/accessori/cat-varie.jpg',
    subtypes: [
      { id: 'imm', name: 'Immagini', image: '/accessori/sub-immagini.jpg', items: Array.from({ length: 20 }, (_, i) => ({ id: `IMM.${String(i + 1).padStart(2, '0')}`, name: `IMM.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/varie/IMM.${String(i + 1).padStart(2, '0')}.png` })) },
    ],
  },
  {
    id: 'fregi',
    name: 'Fregi',
    image: '/accessori/cat-fregi.jpg',
    largeSizes: true,
    subtypes: [
      { id: 'freg', name: 'Fregi', image: '/accessori/sub-fregi.jpg', items: Array.from({ length: 20 }, (_, i) => ({ id: `FREG.${String(i + 1).padStart(2, '0')}`, name: `FREG.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/fregi/FREG.${String(i + 1).padStart(2, '0')}.png` })) },
    ],
  },
];

const ACCESSORI_CATEGORIES: Category[] = [
  { id: 'vaso', name: 'Vaso', image: '/accessori/cat-vaso.jpg', subtypes: [
    { id: 'vaso-ossario', name: 'Ossario', image: '/accessori/sub-vaso-ossario.png', heightCm: 16, items: Array.from({ length: 10 }, (_, i) => ({ id: `VASO-OSS-${String(i + 1).padStart(2, '0')}`, name: `VASO.OSS.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/vasi/ossario/VASO.${String(i + 1).padStart(2, '0')}.png`, heightCm: 16 })) },
    { id: 'vaso-loculo', name: 'Loculo', image: '/accessori/sub-vaso-loculo.png', heightCm: 20, items: Array.from({ length: 10 }, (_, i) => ({ id: `VASO-LOC-${String(i + 1).padStart(2, '0')}`, name: `VASO.LOC.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/vasi/loculo/VASO.${String(i + 1).padStart(2, '0')}.png`, heightCm: 20 })) },
  ]},
  { id: 'lumino', name: 'Lumino', image: '/accessori/cat-lumino.jpg', subtypes: [
    { id: 'lumino-ossario', name: 'Ossario', image: '/accessori/sub-lumino-ossario.png', heightCm: 16, items: Array.from({ length: 10 }, (_, i) => ({ id: `LUM-OSS-${String(i + 1).padStart(2, '0')}`, name: `LUM.OSS.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/lumini/ossario/LUM.${String(i + 1).padStart(2, '0')}.png`, heightCm: 16 })) },
    { id: 'lumino-loculo', name: 'Loculo', image: '/accessori/sub-lumino-loculo.png', heightCm: 20, items: Array.from({ length: 10 }, (_, i) => ({ id: `LUM-LOC-${String(i + 1).padStart(2, '0')}`, name: `LUM.LOC.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/lumini/loculo/LUM.${String(i + 1).padStart(2, '0')}.png`, heightCm: 20 })) },
  ]},
  { id: 'libri', name: 'Libri / Pergamene', image: '/accessori/cat-libri.jpg', subtypes: [
    { id: 'libri-items', name: 'Libri', image: '/accessori/sub-libri.jpg', items: Array.from({ length: 5 }, (_, i) => ({ id: `LIBRO-${String(i + 1).padStart(2, '0')}`, name: `LIBRO.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/libri/LIBRO.${String(i + 1).padStart(2, '0')}.png`, heightCm: 18 })) },
  ]},
  { id: 'illuminazione', name: 'Illuminazione', image: '/accessori/cat-illuminazione.jpg', subtypes: [
    { id: 'illuminazione-items', name: 'Luci', image: '/accessori/sub-illuminazione.jpg', items: Array.from({ length: 5 }, (_, i) => ({ id: `LUCE-${String(i + 1).padStart(2, '0')}`, name: `LUCE.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/illuminazione/LUCE.${String(i + 1).padStart(2, '0')}.png`, heightCm: 12 })) },
  ]},
  { id: 'cornici', name: 'Cornici / Crocifissi', image: '/accessori/cat-cornici.jpg', subtypes: [
    { id: 'cornici-items', name: 'Cornici', image: '/accessori/sub-cornici.jpg', items: Array.from({ length: 5 }, (_, i) => ({ id: `CORNICE-${String(i + 1).padStart(2, '0')}`, name: `CORNICE.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/cornici/CORNICE.${String(i + 1).padStart(2, '0')}.png`, heightCm: 25 })) },
  ]},
  { id: 'targa', name: 'Targa applicata', image: '/accessori/cat-targa.jpg', subtypes: [
    { id: 'targa-items', name: 'Targhe', image: '/accessori/sub-targa.jpg', items: Array.from({ length: 5 }, (_, i) => ({ id: `TARGA-${String(i + 1).padStart(2, '0')}`, name: `TARGA.${String(i + 1).padStart(2, '0')}`, imageUrl: `/accessori/targhe/TARGA.${String(i + 1).padStart(2, '0')}.png`, heightCm: 10 })) },
  ]},
];

function ColoredImage({ src, color, style, onPointerDown, onDoubleClick }: any) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;
    if (!color || color === 'natural') {
      setDataUrl(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] > 0 && data[i] < 200) {
          data[i] = r;
          data[i + 1] = g;
          data[i + 2] = b;
        }
      }
      ctx.putImageData(imageData, 0, 0);
      setDataUrl(canvas.toDataURL('image/png'));
    };
    img.src = src;
  }, [src, color]);

  return <img src={dataUrl || src} alt="" style={style} onPointerDown={onPointerDown} onDoubleClick={onDoubleClick} />;
}

const shouldShowCrosshair = (name?: string, separated?: boolean) => {
  if (separated) return true;
  if (!name) return false;
  return name.startsWith('INCA') || name.startsWith('CRO') || 
         name.startsWith('MAD') || name.startsWith('CRI') || 
         name.startsWith('ANG') || name.startsWith('SAN') ||
         name.toLowerCase().includes('vaso') || name.toLowerCase().includes('lum') ||
         name === 'Fotoceramica';
};

const isIncasso = (name?: string) => name?.startsWith('INCA');

const engravedShadow = '0.5px 0.5px 0 rgba(255,255,255,0.3), -0.5px -0.5px 0 rgba(0,0,0,0.2)';

function applyMask(imageSrc: string, shape: 'rect' | 'oval', w: number, h: number, offsetX = 0, offsetY = 0, zoom = 1): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const aspect = w / h;
      const baseSize = 400;
      if (aspect >= 1) {
        canvas.width = baseSize;
        canvas.height = baseSize / aspect;
      } else {
        canvas.height = baseSize;
        canvas.width = baseSize * aspect;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(imageSrc);

      ctx.beginPath();
      if (shape === 'oval') {
        ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width / 2 - 2, canvas.height / 2 - 2, 0, 0, Math.PI * 2);
      } else {
        ctx.roundRect(2, 2, canvas.width - 4, canvas.height - 4, 8);
      }
      ctx.closePath();
      ctx.clip();

      const imgAspect = img.width / img.height;
      const canvasAspect = canvas.width / canvas.height;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgAspect > canvasAspect) {
        sw = img.height * canvasAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / canvasAspect;
        sy = (img.height - sh) / 2;
      }
      sw = sw / zoom;
      sh = sh / zoom;
      sx = sx - offsetX * img.width * 0.01 + (img.width - sw) / 2 * (zoom - 1);
      sy = sy - offsetY * img.height * 0.01 + (img.height - sh) / 2 * (zoom - 1);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = imageSrc;
  });
}

export default function Editor() {
  const {
    dimensions,
    material,
    objects,
    totalPrice,
    projectInfo,
    tombType,
    tombModel,
    addObject,
    updateObject,
    removeObject,
    setDimensions,
    setStep,
  } = useConfiguratorStore();

  const [showAddText, setShowAddText] = useState(false);
  const [editingText, setEditingText] = useState<any>(null);
  const [showAccessories, setShowAccessories] = useState(false);
  const [accessoriStep, setAccessoriStep] = useState<'category' | 'subtype' | 'items'>('category');
  const [selectedAccessoriCat, setSelectedAccessoriCat] = useState<Category | null>(null);
  const [selectedAccessoriSub, setSelectedAccessoriSub] = useState<Subtype | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showIncisioni, setShowIncisioni] = useState(false);
  const [showBorchie, setShowBorchie] = useState(false);
  const [showFotoceramica, setShowFotoceramica] = useState(false);
  const [fotoFile, setFotoFile] = useState<string | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [selectedFotoSize, setSelectedFotoSize] = useState<typeof PREDEFINED_SIZES[0] | null>(null);
  const [editingFoto, setEditingFoto] = useState<any>(null);
  const [fotoOffsetX, setFotoOffsetX] = useState(0);
  const [fotoOffsetY, setFotoOffsetY] = useState(0);
  const [fotoZoom, setFotoZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [incisioniStep, setIncisioniStep] = useState<'category' | 'subtype' | 'items' | 'size'>('category');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [selectedSubtype, setSelectedSubtype] = useState<Subtype | null>(null);
  const [selectedItem, setSelectedItem] = useState<{ id: string; name: string; imageUrl: string } | null>(null);
  const [selectedColor, setSelectedColor] = useState('natural');
  const [flipX, setFlipX] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [scaleXPercent, setScaleXPercent] = useState(100);
  const [editingImage, setEditingImage] = useState<any>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [userProposte, setUserProposte] = useState<Proposta[]>([]);
  const [showSaveProposta, setShowSaveProposta] = useState(false);
  const [propostaName, setPropostaName] = useState('');
  const [showLegend, setShowLegend] = useState(true);
  const [showModel3D, setShowModel3D] = useState(true);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; objId: string } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const legendWidth = showLegend ? 100 : 0;
  const model3DWidth = (tombType === 'terra' && showModel3D) ? 280 : 0;
  const availableWidth = window.innerWidth - 60 - legendWidth - model3DWidth;
  const availableHeight = window.innerHeight - 160;
  const scale = Math.min(
    availableWidth / (dimensions?.width || 80),
    availableHeight / (dimensions?.height || 70)
  );

  useEffect(() => {
    const preventContextMenu = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-text-obj]')) {
        e.preventDefault();
      }
    };
    document.addEventListener('contextmenu', preventContextMenu);
    return () => document.removeEventListener('contextmenu', preventContextMenu);
  }, []);

  useEffect(() => {
    if (fotoFile && selectedFotoSize) {
      applyMask(fotoFile, selectedFotoSize.shape as 'rect' | 'oval', selectedFotoSize.w, selectedFotoSize.h, fotoOffsetX, fotoOffsetY, fotoZoom).then(setFotoPreview);
    }
  }, [fotoFile, selectedFotoSize, fotoOffsetX, fotoOffsetY, fotoZoom]);

  useEffect(() => {
    loadUserProposte();
  }, []);

  const loadUserProposte = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const q = query(collection(db, 'proposte'), where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const proposte = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        isUserSaved: true,
      })) as Proposta[];
      setUserProposte(proposte);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteProposta = async (propostaId: string) => {
    try {
      await deleteDoc(doc(db, 'proposte', propostaId));
      setUserProposte(prev => prev.filter(p => p.id !== propostaId));
    } catch (error) {
      console.error(error);
      alert('Errore nell\'eliminazione');
    }
  };

  const saveToFirebase = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      const cleanedObjects = objects.map(({ id, ...rest }) => cleanObject(rest));
      await addDoc(collection(db, 'composizioni'), {
        userId: user.uid,
        userEmail: user.email,
        nomeDefunto: projectInfo?.nomeDefunto || 'Senza nome',
        dimensions: cleanObject(dimensions || {}),
        material: material ? cleanObject(material) : null,
        objects: cleanedObjects,
        totalPrice,
        tombType: tombType || null,
        tombModel: tombModel || null,
        createdAt: serverTimestamp(),
      });
      alert('Salvato');
    } catch (error) {
      console.error(error);
      alert('Errore nel salvataggio');
    }
  };

  const saveAsProposta = async () => {
    const user = auth.currentUser;
    if (!user || !propostaName.trim()) return;
    try {
      const cleanedObjects = objects.map(({ id, ...rest }) => cleanObject(rest));
      await addDoc(collection(db, 'proposte'), {
        userId: user.uid,
        name: propostaName.trim(),
        width: dimensions?.width || 75,
        height: dimensions?.height || 65,
        objects: cleanedObjects,
        createdAt: serverTimestamp(),
      });
      alert('Proposta salvata');
      setShowSaveProposta(false);
      setPropostaName('');
      loadUserProposte();
    } catch (error) {
      console.error(error);
      alert('Errore nel salvataggio');
    }
  };

  const loadProposta = (proposta: Proposta) => {
    setDimensions({ width: proposta.width, height: proposta.height });
    objects.forEach(obj => removeObject(obj.id));
    setTimeout(() => {
      proposta.objects.forEach((obj) => {
        const newObj = { ...obj, id: crypto.randomUUID() };
        if (obj.type === 'image' && obj.fixedHeightPx === 0) {
          newObj.fixedHeightPx = 15 * scale;
        }
        addObject(newObj);
      });
    }, 100);
    setShowTemplates(false);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFotoFile(reader.result as string);
      setFotoPreview(reader.result as string);
      setFotoOffsetX(0);
      setFotoOffsetY(0);
      setFotoZoom(1);
      setShowFotoceramica(true);
    };
    reader.readAsDataURL(file);
  };

  const addFotoceramica = async (size: typeof PREDEFINED_SIZES[0]) => {
    if (!fotoFile) return;
    const masked = await applyMask(fotoFile, size.shape as 'rect' | 'oval', size.w, size.h, fotoOffsetX, fotoOffsetY, fotoZoom);
    const heightPx = size.h * scale;
    const widthPx = size.w * scale;
    if (editingFoto) {
      updateObject(editingFoto.id, {
        imageUrl: masked,
        fixedHeightPx: heightPx,
        fixedWidthPx: widthPx,
        sizeLabel: size.label,
      });
      setEditingFoto(null);
    } else {
      addObject({
        id: crypto.randomUUID(),
        type: 'image',
        imageUrl: masked,
        x: 5,
        y: 5,
        fixedHeightPx: heightPx,
        fixedWidthPx: widthPx,
        lockedSize: true,
        accessoryName: 'Fotoceramica',
        sizeLabel: size.label,
        scaleX: 1,
        rotation: 0,
      });
    }
    setShowFotoceramica(false);
    setFotoFile(null);
    setFotoPreview(null);
    setSelectedFotoSize(null);
    setFotoOffsetX(0);
    setFotoOffsetY(0);
    setFotoZoom(1);
  };

  const handleResize = (e: React.PointerEvent, id: string, direction: 'right' | 'bottom') => {
    e.stopPropagation();
    e.preventDefault();
    const obj = objects.find((o) => o.id === id);
    if (!obj) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = obj.fixedWidthPx || 100;
    const startHeight = obj.fixedHeightPx || 100;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (direction === 'right') {
        const newWidth = Math.max(20, startWidth + dx);
        updateObject(id, { fixedWidthPx: newWidth });
      } else if (direction === 'bottom') {
        const newHeight = Math.max(20, startHeight + dy);
        updateObject(id, { fixedHeightPx: newHeight });
      }
    };

    const onPointerUp = () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
  };

  const handlePointerDown = (e: React.PointerEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    const obj = objects.find((o) => o.id === id);
    if (!obj) return;
    const startX = e.clientX;
    const startY = e.clientY;
    const startObjX = obj.x;
    const startObjY = obj.y;
    let isDragging = false;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      if (!isDragging && (Math.abs(dx) > 5 || Math.abs(dy) > 5)) {
        isDragging = true;
        setSelectedId(null);
        if (shouldShowCrosshair(obj.accessoryName, obj.separated)) {
          setDraggingId(id);
        }
      }
      if (isDragging) {
        updateObject(id, { x: startObjX + dx / scale, y: startObjY + dy / scale });
      }
    };

    const onPointerUp = () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      setDraggingId(null);
      if (!isDragging) setSelectedId((prev) => (prev === id ? null : id));
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
  };

  const handleDoubleClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const obj = objects.find((o) => o.id === id);
    if (obj?.type === 'text') {
      setEditingText(obj);
      setShowAddText(true);
    } else if (obj?.type === 'image' && obj.accessoryName === 'Fotoceramica') {
      setEditingFoto(obj);
      setFotoFile(obj.imageUrl || null);
      setFotoPreview(obj.imageUrl || null);
      setShowFotoceramica(true);
    } else if (obj?.type === 'image' && obj.accessoryName) {
      setEditingImage(obj);
      setSelectedColor(obj.color || 'natural');
      setFlipX(obj.scaleX || 1);
      setRotation(obj.rotation || 0);
      setScaleXPercent(obj.scaleXPercent || 100);
      const name = obj.accessoryName;
      let catId = '';
      if (name.startsWith('INCA')) catId = 'fotoscavo';
      else if (name.startsWith('CRO')) catId = 'croci';
      else if (name.startsWith('MAD') || name.startsWith('CRI') || name.startsWith('ANG') || name.startsWith('SAN')) catId = 'sacre';
      else if (name.startsWith('IMM')) catId = 'varie';
      else if (name.startsWith('FREG')) catId = 'fregi';
      else if (name.startsWith('FLOR')) {
        const num = parseInt(name.replace(/[RG]$/, '').split('.')[1]);
        catId = florInciso.includes(num) ? 'floreale-inciso' : 'floreale-bassorilievo';
      }
      if (catId) {
        const cat = INCISIONI_CATEGORIES.find((c) => c.id === catId);
        if (cat) {
          setSelectedCategory(cat);
          const sub = cat.subtypes.find((s) => s.items?.some((i) => i.name === name) || s.name === name);
          if (sub) {
            if (sub.items) {
              const item = sub.items.find((i) => i.name === name);
              if (item) {
                setSelectedSubtype(sub);
                setSelectedItem(item);
                setIncisioniStep('size');
                setShowIncisioni(true);
              }
            } else {
              setSelectedSubtype(sub);
              setIncisioniStep('size');
              setShowIncisioni(true);
            }
          }
        }
      }
    }
  };

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    const obj = objects.find((o) => o.id === id);
    if (obj?.type === 'text' && !obj.separated) {
      setContextMenu({ x: e.clientX, y: e.clientY, objId: id });
    }
  };

  const separateText = (objId: string) => {
    const obj = objects.find((o) => o.id === objId);
    if (!obj || obj.type !== 'text') return;
    
    const lines: { text: string; fontSizeCm: number }[] = [];
    
    if (obj.nome) {
      obj.nome.split('\n').forEach((line: string) => {
        if (line.trim()) lines.push({ text: line.trim(), fontSizeCm: obj.fontSizeCm || 2.5 });
      });
    }
    if (obj.date) {
      const dateSize = obj.dateSizeCm || (obj.fontSizeCm || 2.5) * 0.6;
      obj.date.split('\n').forEach((line: string) => {
        if (line.trim()) lines.push({ text: line.trim(), fontSizeCm: dateSize });
      });
    }
    
    removeObject(objId);
    
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    let currentY = obj.y;
    lines.forEach((line) => {
      let offsetX = 0;
      if (ctx && obj.align === 'center') {
        ctx.font = `${line.fontSizeCm * scale}px ${obj.fontFamily || 'serif'}`;
        const lineWidth = ctx.measureText(line.text).width / scale;
        const maxWidth = Math.max(...lines.map(l => {
          ctx.font = `${l.fontSizeCm * scale}px ${obj.fontFamily || 'serif'}`;
          return ctx.measureText(l.text).width / scale;
        }));
        offsetX = (maxWidth - lineWidth) / 2;
      }
      
      addObject({
        id: crypto.randomUUID(),
        type: 'text',
        nome: line.text,
        date: '',
        fontSizeCm: line.fontSizeCm,
        dateSizeCm: 0,
        x: obj.x + offsetX,
        y: currentY,
        color: obj.color || '#333',
        fontFamily: obj.fontFamily || 'serif',
        align: 'left',
        separated: true,
      });
      currentY += line.fontSizeCm * 1.15;
    });
    
    setContextMenu(null);
  };

  const duplicateSelected = () => {
    if (!selectedId) return;
    const obj = objects.find((o) => o.id === selectedId);
    if (!obj) return;
    addObject({ ...obj, id: crypto.randomUUID(), x: obj.x + 2, y: obj.y + 2 });
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    removeObject(selectedId);
    setSelectedId(null);
  };

  const addIncisione = (size?: { w?: number; h: number; label: string }) => {
    const item = selectedItem || selectedSubtype;
    if (!item) return;
    const heightCm = size ? size.h : 15;
    const imageUrl = (item as any).imageUrl || (item as any).image;
    const sizeLabel = size ? size.label : '';
    const finalScaleX = selectedCategory?.advancedControls ? (flipX * scaleXPercent / 100) : flipX;
    const isInca = item.name.startsWith('INCA');
    const heightMultiplier = isInca ? getIncaMultiplier(item.name) : 1

    if (editingImage) {
      updateObject(editingImage.id, {
        color: selectedCategory?.noColor ? undefined : (selectedColor === 'natural' ? undefined : selectedColor),
        scaleX: finalScaleX,
        rotation,
        fixedHeightPx: heightCm * scale * heightMultiplier,
        fixedWidthPx: isInca ? undefined : (size?.w ? size.w * scale : undefined),
        sizeLabel,
        scaleXPercent: selectedCategory?.advancedControls ? scaleXPercent : undefined,
      });
      setEditingImage(null);
    } else {
      addObject({
        id: crypto.randomUUID(),
        type: 'image',
        imageUrl,
        x: 5,
        y: 5,
        fixedHeightPx: heightCm * scale * heightMultiplier,
        fixedWidthPx: isInca ? undefined : (size?.w ? size.w * scale : undefined),
        lockedSize: !!size,
        accessoryName: item.name,
        scaleX: finalScaleX,
        rotation,
        color: selectedCategory?.noColor ? undefined : (selectedColor === 'natural' ? undefined : selectedColor),
        sizeLabel,
        scaleXPercent: selectedCategory?.advancedControls ? scaleXPercent : undefined,
      });
    }
    closeIncisioni();
    setFlipX(1);
    setRotation(0);
    setScaleXPercent(100);
    setSelectedColor('natural');
  };

  const closeIncisioni = () => {
    setShowIncisioni(false);
    setIncisioniStep('category');
    setSelectedCategory(null);
    setSelectedSubtype(null);
    setSelectedItem(null);
    setEditingImage(null);
  };

  const closeAccessories = () => {
    setShowAccessories(false);
    setAccessoriStep('category');
    setSelectedAccessoriCat(null);
    setSelectedAccessoriSub(null);
  };

  const addBorchia = () => {
    addObject({
      id: crypto.randomUUID(),
      type: 'image',
      imageUrl: '/accessori/borchia.png',
      x: 2,
      y: 2,
      fixedHeightPx: 3 * scale,
      lockedSize: true,
      accessoryName: 'Borchia',
    });
    setShowBorchie(false);
  };

  if (!dimensions) return null;

  const widthPx = dimensions.width * scale;
  const heightPx = dimensions.height * scale;

  const draggingObj = draggingId ? objects.find(o => o.id === draggingId) : null;
  const crosshairX = draggingObj ? (draggingObj.x * scale + (draggingObj.fixedWidthPx || draggingObj.fixedHeightPx || 100) / 2) : 0;
  const crosshairY = draggingObj ? (draggingObj.y * scale + (draggingObj.fixedHeightPx || 100) / 2) : 0;

  const legendItems = objects.filter(o => o.type === 'image' && o.accessoryName && o.sizeLabel);

  const btnStyle: React.CSSProperties = {
    padding: '8px 14px',
    border: '1px solid #e0e0e0',
    borderRadius: 8,
    background: 'white',
    cursor: 'pointer',
    fontSize: 13,
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
  };

  const btnSmall: React.CSSProperties = {
    padding: '6px 14px',
    border: '1px solid #ddd',
    borderRadius: 6,
    background: 'white',
    cursor: 'pointer',
    fontSize: 16,
  };

  const usesLargeSizes = selectedCategory?.largeSizes;
  const sizesToShow = selectedCategory?.id === 'fotoscavo' ? PREDEFINED_SIZES : (usesLargeSizes ? HEIGHT_SIZES_LARGE : HEIGHT_SIZES_STANDARD);
  const currentItem = selectedItem || selectedSubtype;
  const showColorPicker = !selectedCategory?.noColor;
  const showAdvancedControls = selectedCategory?.advancedControls;
  const isFlorale = selectedCategory?.id?.startsWith('floreale');

  const modelKey = tombModel ? tombModel.toLowerCase().replace('.', '') : '';
  const modelImage = modelKey ? `/modelli/${modelKey}-3d.jpg` : '';
  const profiloImage = modelKey ? `/modelli/${modelKey}-profilo.png` : '';

  const canvasContent = (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', top: -22, left: 0, width: widthPx, height: 18 }}>
        {Array.from({ length: Math.ceil(dimensions.width / 5) + 1 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: i * 5 * scale, width: 1, height: i % 2 === 0 ? 12 : 6, background: '#bbb' }} />
        ))}
        <div style={{ position: 'absolute', right: 0, fontSize: 11, color: '#888', top: 0 }}>{dimensions.width} cm</div>
      </div>
      <div style={{ position: 'absolute', bottom: -22, left: 0, width: widthPx, height: 18 }}>
        {Array.from({ length: Math.ceil(dimensions.width / 5) + 1 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: i * 5 * scale, width: 1, height: i % 2 === 0 ? 12 : 6, background: '#bbb', bottom: 0 }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: -22, top: 0, width: 18, height: heightPx }}>
        {Array.from({ length: Math.ceil(dimensions.height / 5) + 1 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', top: i * 5 * scale, height: 1, width: i % 2 === 0 ? 12 : 6, background: '#bbb' }} />
        ))}
        <div style={{ position: 'absolute', bottom: 0, left: -30, fontSize: 11, color: '#888', transform: 'rotate(-90deg)', transformOrigin: 'left bottom', whiteSpace: 'nowrap' }}>{dimensions.height} cm</div>
      </div>
      <div style={{ position: 'absolute', right: -22, top: 0, width: 18, height: heightPx }}>
        {Array.from({ length: Math.ceil(dimensions.height / 5) + 1 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', top: i * 5 * scale, height: 1, width: i % 2 === 0 ? 12 : 6, background: '#bbb', right: 0 }} />
        ))}
      </div>
      <div
        ref={canvasRef}
        style={{
          position: 'relative',
          width: widthPx,
          height: heightPx,
          background: tombType === 'terra' ? 'transparent' : (material?.color || '#f0ece7'),
          border: tombType === 'terra' ? 'none' : '1px solid #ddd',
          boxShadow: tombType === 'terra' ? 'none' : '0 8px 30px rgba(0,0,0,0.12)',
          touchAction: 'none',
          zIndex: 1,
        }}
        onClick={() => { setSelectedId(null); setContextMenu(null); }}
      >
        {draggingId && draggingObj && (
          <>
            <div style={{ position: 'absolute', left: crosshairX, top: 0, width: 1, height: heightPx, background: 'rgba(220, 50, 50, 0.7)', pointerEvents: 'none', zIndex: 50 }} />
            <div style={{ position: 'absolute', left: 0, top: crosshairY, width: widthPx, height: 1, background: 'rgba(220, 50, 50, 0.7)', pointerEvents: 'none', zIndex: 50 }} />
          </>
        )}
        {objects.map((obj) => {
          const isSelected = selectedId === obj.id;
          if (obj.type === 'text') {
            const dateScale = obj.dateSizeCm && obj.fontSizeCm ? obj.dateSizeCm / obj.fontSizeCm : 0.6;
            return (
              <div
                key={obj.id}
                data-text-obj="true"
                style={{
                  position: 'absolute',
                  left: obj.x * scale,
                  top: obj.y * scale,
                  cursor: 'move',
                  userSelect: 'none',
                  outline: isSelected ? '2px solid #2196f3' : 'none',
                  fontFamily: obj.fontFamily || 'serif',
                  color: obj.color || '#333',
                  textAlign: obj.align || 'left',
                  lineHeight: 1.15,
                  touchAction: 'none',
                }}
                onPointerDown={(e) => handlePointerDown(e, obj.id)}
                onDoubleClick={(e) => handleDoubleClick(e, obj.id)}
                onContextMenu={(e) => handleContextMenu(e, obj.id)}
              >
                {obj.nome && (
                  <div style={{ 
                    fontSize: (obj.fontSizeCm || 2.5) * scale, 
                    whiteSpace: 'pre-line',
                    textShadow: engravedShadow,
                  }}>{obj.nome}</div>
                )}
                {obj.date && !obj.separated && (
                  <div style={{ 
                    fontSize: (obj.dateSizeCm || (obj.fontSizeCm || 2.5) * dateScale) * scale, 
                    whiteSpace: 'pre-line',
                    textShadow: engravedShadow,
                  }}>{obj.date}</div>
                )}
                {isSelected && (
                  <div style={{ position: 'absolute', top: -42, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, background: 'white', padding: '6px 8px', borderRadius: 8, boxShadow: '0 3px 12px rgba(0,0,0,0.2)', zIndex: 100 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                    <button style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#f8f8f8', cursor: 'pointer', fontSize: 18 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); duplicateSelected(); }} title="Duplica">⧉</button>
                    <button style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#fff5f5', cursor: 'pointer', fontSize: 18 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); deleteSelected(); }} title="Elimina">🗑</button>
                  </div>
                )}
              </div>
            );
          }
          if (obj.type === 'image' && obj.imageUrl) {
            const imgHeight = obj.fixedHeightPx || 100;
            const imgWidth = obj.fixedWidthPx;
            const isInca = obj.accessoryName?.startsWith('INCA');
            return (
              <div key={obj.id} style={{ position: 'absolute', left: obj.x * scale, top: obj.y * scale, height: imgHeight, width: imgWidth || 'auto' }}>
                <ColoredImage
                  src={obj.imageUrl}
                  color={obj.color}
                  style={{
                    height: '100%',
                    width: imgWidth ? '100%' : 'auto',
                    objectFit: isInca ? 'contain' : 'fill',
                    cursor: 'move',
                    userSelect: 'none',
                    outline: isSelected ? '2px solid #2196f3' : 'none',
                    transform: `scaleX(${obj.scaleX || 1}) rotate(${obj.rotation || 0}deg)`,
                    touchAction: 'none',
                    background: 'transparent',
                  }}
                  onPointerDown={(e: any) => handlePointerDown(e, obj.id)}
                  onDoubleClick={(e: any) => handleDoubleClick(e, obj.id)}
                />
                {obj.sizeLabel && isIncasso(obj.accessoryName) && (
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: 10, color: '#555', background: 'rgba(255,255,255,0.9)', padding: '3px 6px', borderRadius: 4, fontWeight: 500, pointerEvents: 'none', textAlign: 'center', lineHeight: 1.2 }}>
                    {obj.accessoryName}<br/>{obj.sizeLabel}
                  </div>
                )}
                {isSelected && (
                  <>
                    <div style={{ position: 'absolute', top: -42, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6, background: 'white', padding: '6px 8px', borderRadius: 8, boxShadow: '0 3px 12px rgba(0,0,0,0.2)', zIndex: 100 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
                      {obj.accessoryName === 'Fotoceramica' && (
                        <button style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#e3f2fd', cursor: 'pointer', fontSize: 18 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); handleDoubleClick(e as any, obj.id); }} title="Regola">⚙</button>
                      )}
                      <button style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#f8f8f8', cursor: 'pointer', fontSize: 18 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); duplicateSelected(); }} title="Duplica">⧉</button>
                      <button style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#fff5f5', cursor: 'pointer', fontSize: 18 }} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); deleteSelected(); }} title="Elimina">🗑</button>
                    </div>
                    <div
                      style={{
                        position: 'absolute',
                        right: -10,
                        top: '50%',
                        transform: 'translateY(-50%)',
                        width: 16,
                        height: 16,
                        background: '#2196f3',
                        border: '2px solid white',
                        borderRadius: 4,
                        cursor: 'ew-resize',
                        zIndex: 101,
                      }}
                      onPointerDown={(e) => handleResize(e, obj.id, 'right')}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        bottom: -10,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 16,
                        height: 16,
                        background: '#2196f3',
                        border: '2px solid white',
                        borderRadius: 4,
                        cursor: 'ns-resize',
                        zIndex: 101,
                      }}
                      onPointerDown={(e) => handleResize(e, obj.id, 'bottom')}
                    />
                  </>
                )}
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5', touchAction: 'none' }}>
      <div style={{ padding: '10px 16px', background: 'white', borderBottom: '1px solid #eee', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button style={btnStyle} onClick={() => setStep('dimensions')}>← Indietro</button>
        <button style={btnStyle} onClick={() => { setEditingText(null); setShowAddText(true); }}>+ Testo</button>
        <button style={btnStyle} onClick={() => setShowAccessories(true)}>Accessori</button>
        <button style={btnStyle} onClick={() => fileInputRef.current?.click()}>Fotoceramica</button>
        <button style={btnStyle} onClick={() => setShowTemplates(true)}>Proposte</button>
        <button style={btnStyle} onClick={() => setShowIncisioni(true)}>Incisioni</button>
        <button style={btnStyle} onClick={() => setShowBorchie(true)}>Borchie</button>
        <button style={{ ...btnStyle, background: '#1565c0', color: 'white', border: 'none' }} onClick={() => setShowSaveProposta(true)}>Salva come proposta</button>
        <button style={{ ...btnStyle, background: '#2e7d32', color: 'white', border: 'none' }} onClick={saveToFirebase}>Salva</button>
        <div style={{ marginLeft: 'auto', fontWeight: 600 }}>€ {totalPrice.toFixed(2)}</div>
      </div>
      <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileSelect} />

      {projectInfo && (
        <div style={{ padding: '6px 16px', fontSize: 13, color: '#666', background: 'white', borderBottom: '1px solid #eee' }}>
          <strong>{projectInfo.nomeDefunto}</strong>
          {projectInfo.borchie && ' · Borchie'}
          {tombType === 'terra' && tombModel && ` · ${tombModel}`}
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {showLegend && (
          <div style={{ width: 100, background: 'white', borderRight: '1px solid #eee', padding: 6, overflowY: 'auto', flexShrink: 0, fontSize: 9 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <span style={{ fontWeight: 600, color: '#666' }}>Legenda</span>
              <button style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 12 }} onClick={() => setShowLegend(false)}>✕</button>
            </div>
            {legendItems.length === 0 ? (
              <div style={{ color: '#999' }}>Nessuno</div>
            ) : (
              legendItems.map((item) => (
                <div key={item.id} style={{ padding: '2px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <strong>{item.accessoryName}</strong>
                  <div style={{ color: '#888' }}>{item.sizeLabel}</div>
                </div>
              ))
            )}
          </div>
        )}
        {!showLegend && (
          <button style={{ position: 'absolute', left: 4, top: 100, zIndex: 10, padding: '4px 8px', fontSize: 10, border: '1px solid #ddd', borderRadius: 4, background: 'white', cursor: 'pointer' }} onClick={() => setShowLegend(true)}>☰</button>
        )}

        <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
          {tombType === 'terra' && modelImage ? (
            <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
              {showModel3D && (
                <div style={{ position: 'relative' }}>
                  <button 
                    style={{ position: 'absolute', top: -8, right: -8, zIndex: 10, width: 24, height: 24, borderRadius: '50%', border: '1px solid #ddd', background: 'white', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }} 
                    onClick={() => setShowModel3D(false)}
                  >✕</button>
                  <img src={modelImage} alt="Modello" style={{ height: heightPx * 0.85, objectFit: 'contain' }} />
                </div>
              )}
              {!showModel3D && (
                <button 
                  style={{ position: 'absolute', left: showLegend ? 110 : 10, top: 100, zIndex: 10, padding: '6px 10px', fontSize: 11, border: '1px solid #ddd', borderRadius: 4, background: 'white', cursor: 'pointer' }} 
                  onClick={() => setShowModel3D(true)}
                >3D</button>
              )}
              <div style={{ position: 'relative' }}>
                {profiloImage && (
                  <img 
                    src={profiloImage} 
                    alt="Profilo" 
                    style={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      width: widthPx, 
                      height: heightPx, 
                      objectFit: 'contain', 
                      zIndex: 0, 
                      pointerEvents: 'none',
                      background: 'transparent',
                    }} 
                  />
                )}
                {canvasContent}
              </div>
            </div>
          ) : (
            canvasContent
          )}
        </div>
      </div>

      {showAddText && (
        <AddTextPanel onClose={() => { setShowAddText(false); setEditingText(null); }} editObject={editingText} />
      )}

      {showSaveProposta && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: 400 }}>
            <h3 style={{ margin: '0 0 16px' }}>Salva come proposta</h3>
            <input
              type="text"
              placeholder="Nome della proposta"
              value={propostaName}
              onChange={(e) => setPropostaName(e.target.value)}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14, marginBottom: 16 }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button style={{ ...btnStyle, flex: 1 }} onClick={() => setShowSaveProposta(false)}>Annulla</button>
              <button style={{ ...btnStyle, flex: 1, background: '#1565c0', color: 'white', border: 'none' }} onClick={saveAsProposta}>Salva</button>
            </div>
          </div>
        </div>
      )}

      {showFotoceramica && fotoFile && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: 1100, backgroundImage: 'url(/accessori/carrara.jpg)', backgroundSize: 'cover' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>{editingFoto ? 'Modifica fotoceramica' : 'Fotoceramica'}</h3>
              <button style={btnSmall} onClick={() => { setShowFotoceramica(false); setFotoFile(null); setFotoPreview(null); setSelectedFotoSize(null); setEditingFoto(null); setFotoOffsetX(0); setFotoOffsetY(0); setFotoZoom(1); }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: 24 }}>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.9)', borderRadius: 12, padding: 20, textAlign: 'center', minHeight: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 16 }}>Anteprima</div>
                {fotoPreview && (
                  <img 
                    src={fotoPreview} 
                    alt="Preview" 
                    style={{ 
                      maxHeight: 280, 
                      maxWidth: '100%', 
                      objectFit: 'contain',
                      borderRadius: selectedFotoSize?.shape === 'oval' ? '50%' : 8,
                      background: 'transparent',
                    }} 
                  />
                )}
              </div>
              <div style={{ flex: 1, background: 'rgba(255,255,255,0.9)', borderRadius: 12, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Scegli misura</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
                  {PREDEFINED_SIZES.map((s) => (
                    <button 
                      key={s.label} 
                      style={{ 
                        ...btnStyle, 
                        padding: '10px 6px',
                        fontSize: 12,
                        background: selectedFotoSize?.label === s.label ? '#e3f2fd' : 'white',
                        border: selectedFotoSize?.label === s.label ? '2px solid #2196f3' : '1px solid #e0e0e0',
                      }} 
                      onClick={() => setSelectedFotoSize(s)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                {selectedFotoSize && (
                  <>
                    <div style={{ borderTop: '1px solid #eee', paddingTop: 12 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Regola posizione</div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 11, width: 50 }}>Sposta X</span>
                        <button style={{ ...btnSmall, padding: '4px 10px' }} onClick={() => setFotoOffsetX(fotoOffsetX - 2)}>←</button>
                        <span style={{ fontSize: 11, width: 30, textAlign: 'center' }}>{fotoOffsetX}</span>
                        <button style={{ ...btnSmall, padding: '4px 10px' }} onClick={() => setFotoOffsetX(fotoOffsetX + 2)}>→</button>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 11, width: 50 }}>Sposta Y</span>
                        <button style={{ ...btnSmall, padding: '4px 10px' }} onClick={() => setFotoOffsetY(fotoOffsetY - 2)}>↑</button>
                        <span style={{ fontSize: 11, width: 30, textAlign: 'center' }}>{fotoOffsetY}</span>
                        <button style={{ ...btnSmall, padding: '4px 10px' }} onClick={() => setFotoOffsetY(fotoOffsetY + 2)}>↓</button>
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 11, width: 50 }}>Zoom</span>
                        <button style={{ ...btnSmall, padding: '4px 10px' }} onClick={() => setFotoZoom(Math.max(0.5, fotoZoom - 0.1))}>-</button>
                        <span style={{ fontSize: 11, width: 30, textAlign: 'center' }}>{Math.round(fotoZoom * 100)}%</span>
                        <button style={{ ...btnSmall, padding: '4px 10px' }} onClick={() => setFotoZoom(Math.min(2, fotoZoom + 0.1))}>+</button>
                      </div>
                    </div>
                    <button 
                      style={{ ...btnStyle, background: '#333', color: 'white', border: 'none', width: '100%', marginTop: 8, padding: '14px' }}
                      onClick={() => addFotoceramica(selectedFotoSize)}
                    >
                      {editingFoto ? 'Aggiorna' : 'Inserisci'}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showAccessories && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: 900 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              {accessoriStep !== 'category' && <button style={btnSmall} onClick={() => { if (accessoriStep === 'items') setAccessoriStep('subtype'); else setAccessoriStep('category'); }}>←</button>}
              <h3 style={{ margin: 0, flex: 1, textAlign: 'center' }}>{accessoriStep === 'category' ? 'Accessori' : (accessoriStep === 'items' ? selectedAccessoriSub?.name : selectedAccessoriCat?.name)}</h3>
              <button style={btnSmall} onClick={closeAccessories}>✕</button>
            </div>
            {accessoriStep === 'category' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {ACCESSORI_CATEGORIES.map((cat) => (
                  <div key={cat.id} style={{ border: '1px solid #eee', borderRadius: 12, textAlign: 'center', cursor: 'pointer', backgroundImage: `url(${cat.image})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: 140, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 12 }} onClick={() => { setSelectedAccessoriCat(cat); setAccessoriStep(cat.subtypes.length > 0 ? 'subtype' : 'items'); }}>
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: 6, fontWeight: 600, fontSize: 14 }}>{cat.name}</div>
                  </div>
                ))}
              </div>
            )}
            {accessoriStep === 'subtype' && selectedAccessoriCat && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                {selectedAccessoriCat.subtypes.map((sub) => (
                  <div key={sub.id} style={{ border: '1px solid #eee', borderRadius: 12, textAlign: 'center', cursor: 'pointer', backgroundImage: sub.image ? `url(${sub.image})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: 140, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 12 }} onClick={() => { setSelectedAccessoriSub(sub); setAccessoriStep('items'); }}>
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: 6, fontWeight: 600, fontSize: 14 }}>{sub.name}</div>
                  </div>
                ))}
              </div>
            )}
            {accessoriStep === 'items' && selectedAccessoriSub && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                {selectedAccessoriSub.items ? (
                  selectedAccessoriSub.items.map((item) => (
                    <div key={item.id} style={{ border: '1px solid #eee', borderRadius: 12, textAlign: 'center', cursor: 'pointer', background: 'white', minHeight: 130, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: 8 }} onClick={() => { addObject({ id: crypto.randomUUID(), type: 'image', imageUrl: item.imageUrl, x: 5, y: 5, fixedHeightPx: (item.heightCm || 16) * scale, lockedSize: true, accessoryName: item.name, scaleX: 1, rotation: 0 }); closeAccessories(); }}>
                      <img src={item.imageUrl} alt={item.name} style={{ height: 70, objectFit: 'contain', marginBottom: 4, background: 'transparent' }} />
                      <div style={{ fontWeight: 600, fontSize: 11 }}>{item.name}</div>
                      <div style={{ fontSize: 10, color: '#888' }}>{item.heightCm} cm</div>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', gridColumn: 'span 5' }}>
                    <img src={selectedAccessoriSub.image} alt={selectedAccessoriSub.name} style={{ height: 150, objectFit: 'contain', marginBottom: 16, background: 'transparent' }} />
                    <p style={{ fontWeight: 600 }}>{selectedAccessoriSub.name}</p>
                    <p style={{ fontSize: 13, color: '#888' }}>Altezza: {selectedAccessoriSub.heightCm} cm</p>
                    <button style={{ ...btnStyle, background: '#333', color: 'white', border: 'none', marginTop: 12 }} onClick={() => { addObject({ id: crypto.randomUUID(), type: 'image', imageUrl: selectedAccessoriSub.image || '', x: 5, y: 5, fixedHeightPx: (selectedAccessoriSub.heightCm || 16) * scale, lockedSize: true, accessoryName: selectedAccessoriSub.name, scaleX: 1, rotation: 0 }); closeAccessories(); }}>Aggiungi alla lastra</button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {showIncisioni && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: incisioniStep === 'subtype' || incisioniStep === 'items' ? 1400 : (incisioniStep === 'size' ? 1100 : 1200), maxHeight: '95vh', width: '98%', backgroundImage: incisioniStep === 'size' ? 'url(/accessori/carrara.jpg)' : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              {incisioniStep !== 'category' && <button style={btnSmall} onClick={() => { if (incisioniStep === 'size') setIncisioniStep(selectedItem ? 'items' : 'subtype'); else if (incisioniStep === 'items') setIncisioniStep('subtype'); else setIncisioniStep('category'); }}>←</button>}
              <h3 style={{ margin: 0, flex: 1, textAlign: 'center' }}>{incisioniStep === 'category' ? 'Incisioni' : (incisioniStep === 'items' ? selectedSubtype?.name : selectedCategory?.name)}</h3>
              <button style={btnSmall} onClick={closeIncisioni}>✕</button>
            </div>
            {incisioniStep === 'category' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {INCISIONI_CATEGORIES.map((cat) => (
                  <div key={cat.id} style={{ border: '1px solid #eee', borderRadius: 12, textAlign: 'center', cursor: 'pointer', backgroundImage: cat.image ? `url(${cat.image})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: 140, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 12 }} onClick={() => { setSelectedCategory(cat); setIncisioniStep(cat.subtypes.length > 0 ? 'subtype' : 'size'); }}>
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '8px 14px', borderRadius: 6, fontWeight: 600, fontSize: 14 }}>{cat.name}</div>
                  </div>
                ))}
              </div>
            )}
            {incisioniStep === 'subtype' && selectedCategory && (
              <div style={{ display: 'grid', gridTemplateColumns: selectedCategory.id === 'sacre' ? 'repeat(4, 1fr)' : 'repeat(5, 1fr)', gap: 16 }}>
                {selectedCategory.subtypes.map((sub) => (
                  <div key={sub.id} style={{ border: '1px solid #eee', borderRadius: 12, textAlign: 'center', cursor: 'pointer', backgroundImage: sub.image ? `url(${sub.image})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: 10 }} onClick={() => { setSelectedSubtype(sub); setIncisioniStep(sub.items ? 'items' : 'size'); }}>
                    {sub.imageUrl && <img src={sub.imageUrl} alt={sub.name} style={{ height: 80, objectFit: 'contain', marginBottom: 6, background: 'transparent' }} />}
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 10px', borderRadius: 4, fontWeight: 600, fontSize: 13 }}>{sub.name}</div>
                  </div>
                ))}
              </div>
            )}
            {incisioniStep === 'items' && selectedSubtype?.items && (
              <div style={{ display: 'grid', gridTemplateColumns: isFlorale ? 'repeat(2, 1fr)' : 'repeat(5, 1fr)', gap: isFlorale ? 32 : 16 }}>
                {selectedSubtype.items.map((item) => (
                  <div key={item.id} style={{ border: '1px solid #eee', borderRadius: 12, textAlign: 'center', cursor: 'pointer', background: 'white', minHeight: isFlorale ? 380 : 140, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', padding: isFlorale ? 20 : 10 }} onClick={() => { setSelectedItem(item); setIncisioniStep('size'); }}>
                    <img src={item.imageUrl} alt={item.name} style={{ height: isFlorale ? 300 : 80, objectFit: 'contain', marginBottom: 12, background: 'transparent' }} />
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '8px 14px', borderRadius: 4, fontWeight: 600, fontSize: 14 }}>{item.name}</div>
                  </div>
                ))}
              </div>
            )}
            {incisioniStep === 'size' && currentItem && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: 'rgba(255,255,255,0.85)', borderRadius: 12, padding: 24, textAlign: 'center', minHeight: 320, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ColoredImage src={(currentItem as any).imageUrl || (currentItem as any).image} color={showColorPicker ? selectedColor : 'natural'} style={{ maxHeight: 300, maxWidth: '100%', objectFit: 'contain', transform: `scaleX(${flipX * (showAdvancedControls ? scaleXPercent / 100 : 1)}) rotate(${rotation}deg)`, background: 'transparent' }} />
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <button style={{ ...btnStyle, padding: '10px 20px', background: 'rgba(255,255,255,0.9)' }} onClick={() => setFlipX(flipX === 1 ? -1 : 1)}>⇄ Specchia</button>
                  {showAdvancedControls ? (
                    <>
                      <button style={{ ...btnStyle, padding: '10px 16px', background: 'rgba(255,255,255,0.9)' }} onClick={() => setRotation((rotation - 5 + 360) % 360)}>↺ -5°</button>
                      <span style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.9)', borderRadius: 8, fontWeight: 600 }}>{rotation}°</span>
                      <button style={{ ...btnStyle, padding: '10px 16px', background: 'rgba(255,255,255,0.9)' }} onClick={() => setRotation((rotation + 5) % 360)}>+5° ↻</button>
                    </>
                  ) : (
                    <button style={{ ...btnStyle, padding: '10px 20px', background: 'rgba(255,255,255,0.9)' }} onClick={() => setRotation((rotation + 90) % 360)}>↻ Ruota</button>
                  )}
                </div>
                {showAdvancedControls && (
                  <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Larghezza: {scaleXPercent}%</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
                      <button style={btnStyle} onClick={() => setScaleXPercent(Math.max(50, scaleXPercent - 5))}>-5%</button>
                      <input type="range" min="50" max="150" value={scaleXPercent} onChange={(e) => setScaleXPercent(Number(e.target.value))} style={{ width: 200 }} />
                      <button style={btnStyle} onClick={() => setScaleXPercent(Math.min(150, scaleXPercent + 5))}>+5%</button>
                    </div>
                  </div>
                )}
                {showColorPicker && (
                  <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 14 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Colore</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {IMAGE_COLORS.map((c) => (
                        <button key={c.name} style={{ width: 30, height: 30, borderRadius: '50%', background: c.color === 'natural' ? 'linear-gradient(45deg, #ccc 25%, #fff 25%, #fff 50%, #ccc 50%, #ccc 75%, #fff 75%)' : c.color, backgroundSize: c.color === 'natural' ? '8px 8px' : undefined, border: selectedColor === c.color ? '3px solid #333' : '2px solid #ddd', cursor: 'pointer' }} onClick={() => setSelectedColor(c.color)} title={c.name} />
                      ))}
                    </div>
                  </div>
                )}
                <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Misura {editingImage ? '(aggiorna)' : ''}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: usesLargeSizes ? 'repeat(6, 1fr)' : 'repeat(5, 1fr)', gap: 8 }}>
                    {sizesToShow.map((s) => (
                      <button key={s.label} style={{ ...btnStyle, padding: '14px 10px', fontSize: 15 }} onClick={() => addIncisione(s)}>{s.label}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showBorchie && (
        <div style={modalOverlay}>
          <div style={modalContent}>
            <h3>Borchie</h3>
            <button style={btnStyle} onClick={addBorchia}>Aggiungi borchia</button>
            <button style={{ ...btnStyle, marginTop: 16 }} onClick={() => setShowBorchie(false)}>Chiudi</button>
          </div>
        </div>
      )}

      {showTemplates && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: 900 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>Proposte</h3>
              <button style={btnSmall} onClick={() => setShowTemplates(false)}>✕</button>
            </div>
            <p style={{ fontSize: 13, color: '#666', marginBottom: 16 }}>Seleziona una proposta. Potrai modificarla dopo il caricamento.</p>
            {userProposte.length > 0 && (
              <>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#1565c0', marginBottom: 8 }}>Le tue proposte</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                  {userProposte.map((prop) => (
                    <div key={prop.id} style={{ border: '2px solid #1565c0', borderRadius: 12, overflow: 'hidden', background: 'white', position: 'relative' }}>
                      <button 
                        style={{ position: 'absolute', top: 6, right: 6, width: 24, height: 24, borderRadius: '50%', border: 'none', background: '#ff5252', color: 'white', cursor: 'pointer', fontSize: 14, zIndex: 10 }}
                        onClick={(e) => { e.stopPropagation(); deleteProposta(prop.id); }}
                      >✕</button>
                      <div style={{ cursor: 'pointer' }} onClick={() => loadProposta(prop)}>
                        <div style={{ height: 100, background: '#e3f2fd', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <span style={{ fontSize: 24, color: '#1565c0' }}>★</span>
                        </div>
                        <div style={{ padding: 12, textAlign: 'center' }}>
                          <div style={{ fontWeight: 600, marginBottom: 4 }}>{prop.name}</div>
                          <div style={{ fontSize: 12, color: '#888' }}>{prop.width}×{prop.height} cm</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            <div style={{ fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 8 }}>Proposte predefinite</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              {PROPOSTE_PREDEFINITE.map((prop) => (
                <div key={prop.id} style={{ border: '1px solid #eee', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', background: 'white' }} onClick={() => loadProposta(prop)}>
                  <div style={{ height: 100, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={prop.image} alt={prop.name} style={{ maxHeight: 80, maxWidth: '90%', objectFit: 'contain' }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                  <div style={{ padding: 12, textAlign: 'center' }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{prop.name}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>{prop.width}×{prop.height} cm</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {contextMenu && (
        <div
          style={{
            position: 'fixed',
            left: contextMenu.x,
            top: contextMenu.y,
            background: 'white',
            border: '1px solid #ddd',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            zIndex: 2000,
            padding: 4,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            style={{
              display: 'block',
              width: '100%',
              padding: '10px 16px',
              border: 'none',
              background: 'white',
              cursor: 'pointer',
              fontSize: 13,
              textAlign: 'left',
              borderRadius: 6,
            }}
            onClick={() => separateText(contextMenu.objId)}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f5f5f5')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
          >
            Separa
          </button>
        </div>
      )}
    </div>
  );
}

const modalOverlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.45)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContent: React.CSSProperties = {
  background: 'white',
  padding: 24,
  borderRadius: 12,
  maxWidth: 500,
  width: '90%',
  maxHeight: '80vh',
  overflow: 'auto',
};