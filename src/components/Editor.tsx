import { useState, useRef, useEffect } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import AddTextPanel from './AddTextPanel';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

const PREDEFINED_SIZES = [
  { label: '7×9', w: 7, h: 9 },
  { label: '8×10', w: 8, h: 10 },
  { label: '9×12', w: 9, h: 12 },
  { label: '10×15', w: 10, h: 15 },
  { label: '11×15', w: 11, h: 15 },
  { label: '13×18', w: 13, h: 18 },
  { label: '18×24', w: 18, h: 24 },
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

const INCISIONI_CATEGORIES = [
  {
    id: 'fotoscavo',
    name: 'Foto scavo',
    image: '/accessori/cat-fotoscavo.jpg',
    subtypes: [
      { id: 'INCA1', name: 'INCA1', imageUrl: '/accessori/inca/INCA1.png', innerRatio: 0.92 },
      { id: 'INCA2', name: 'INCA2', imageUrl: '/accessori/inca/INCA2.png', innerRatio: 0.75 },
      { id: 'INCA3', name: 'INCA3', imageUrl: '/accessori/inca/INCA3.png', innerRatio: 1.0 },
      { id: 'INCA4', name: 'INCA4', imageUrl: '/accessori/inca/INCA4.png', innerRatio: 0.70 },
      { id: 'INCA5', name: 'INCA5', imageUrl: '/accessori/inca/INCA5.png', innerRatio: 0.70 },
      { id: 'INCA6', name: 'INCA6', imageUrl: '/accessori/inca/INCA6.png', innerRatio: 0.72 },
      { id: 'INCA7', name: 'INCA7', imageUrl: '/accessori/inca/INCA7.png', innerRatio: 0.65 },
      { id: 'INCA8', name: 'INCA8', imageUrl: '/accessori/inca/INCA8.png', innerRatio: 0.52 },
      { id: 'INCA9', name: 'INCA9', imageUrl: '/accessori/inca/INCA9.png', innerRatio: 0.75 },
      { id: 'INCA10', name: 'INCA10', imageUrl: '/accessori/inca/INCA10.png', innerRatio: 0.70 },
      { id: 'INCA11', name: 'INCA11', imageUrl: '/accessori/inca/INCA11.png', innerRatio: 0.75 },
      { id: 'INCA12', name: 'INCA12', imageUrl: '/accessori/inca/INCA12.png', innerRatio: 0.72 },
      { id: 'INCA13', name: 'INCA13', imageUrl: '/accessori/inca/INCA13.png', innerRatio: 0.72 },
      { id: 'INCA14', name: 'INCA14', imageUrl: '/accessori/inca/INCA14.png', innerRatio: 0.72 },
      { id: 'INCA15', name: 'INCA15', imageUrl: '/accessori/inca/INCA15.png', innerRatio: 0.55 },
      { id: 'INCA16', name: 'INCA16', imageUrl: '/accessori/inca/INCA16.png', innerRatio: 0.70 },
      { id: 'INCA17', name: 'INCA17', imageUrl: '/accessori/inca/INCA17.png', innerRatio: 0.65 },
      { id: 'INCA18', name: 'INCA18', imageUrl: '/accessori/inca/INCA18.png', innerRatio: 0.50 },
      { id: 'INCA19', name: 'INCA19', imageUrl: '/accessori/inca/INCA19.png', innerRatio: 0.55 },
      { id: 'INCA20', name: 'INCA20', imageUrl: '/accessori/inca/INCA20.png', innerRatio: 0.70 },
      { id: 'INCA21', name: 'INCA21', imageUrl: '/accessori/inca/INCA21.png', innerRatio: 0.65 },
      { id: 'INCA22', name: 'INCA22', imageUrl: '/accessori/inca/INCA22.png', innerRatio: 0.60 },
    ],
  },
  {
    id: 'croci',
    name: 'Croci',
    image: '/accessori/cat-croci.jpg',
    subtypes: [
      { id: 'cro-01', name: 'Croce', imageUrl: '/accessori/cro.01.png' },
    ],
  },
  {
    id: 'sacre',
    name: 'Immagini sacre',
    image: '/accessori/cat-sacre.jpg',
    subtypes: [
      { id: 'madonne', name: 'Madonne', image: '/accessori/sub-madonne.jpg' },
      { id: 'cristi', name: 'Cristi', image: '/accessori/sub-cristi.jpg' },
      { id: 'angeli', name: 'Angeli', image: '/accessori/sub-angeli.jpg' },
      { id: 'santi', name: 'Santi', image: '/accessori/sub-santi.jpg' },
    ],
  },
  {
    id: 'floreale-inciso',
    name: 'Decoro floreale inciso',
    image: '/accessori/cat-floreale-inciso.jpg',
    subtypes: [],
  },
  {
    id: 'floreale-bassorilievo',
    name: 'Decoro floreale bassorilievo',
    image: '/accessori/cat-floreale-basso.jpg',
    subtypes: [],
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
    subtypes: [],
  },
  {
    id: 'fregi',
    name: 'Fregi',
    image: '/accessori/cat-fregi.jpg',
    subtypes: [],
  },
];

const ACCESSORI_CATEGORIES = [
  {
    id: 'vaso',
    name: 'Vaso',
    image: '/accessori/cat-vaso.jpg',
    subtypes: [
      { id: 'vaso-ossario', name: 'Ossario', image: '/accessori/sub-vaso-ossario.png', heightCm: 16 },
      { id: 'vaso-loculo', name: 'Loculo', image: '/accessori/sub-vaso-loculo.png', heightCm: 20 },
    ],
  },
  {
    id: 'lumino',
    name: 'Lumino',
    image: '/accessori/cat-lumino.jpg',
    subtypes: [
      { id: 'lumino-ossario', name: 'Ossario', image: '/accessori/sub-lumino-ossario.png', heightCm: 16 },
      { id: 'lumino-loculo', name: 'Loculo', image: '/accessori/sub-lumino-loculo.png', heightCm: 20 },
    ],
  },
  {
    id: 'libri',
    name: 'Libri / Pergamene',
    image: '/accessori/cat-libri.jpg',
    subtypes: [],
  },
  {
    id: 'illuminazione',
    name: 'Illuminazione',
    image: '/accessori/cat-illuminazione.jpg',
    subtypes: [],
  },
  {
    id: 'cornici',
    name: 'Cornici / Crocifissi',
    image: '/accessori/cat-cornici.jpg',
    subtypes: [],
  },
  {
    id: 'targa',
    name: 'Targa applicata',
    image: '/accessori/cat-targa.jpg',
    subtypes: [],
  },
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

  const imgSrc = dataUrl || src;
  return <img src={imgSrc} alt="" style={style} onPointerDown={onPointerDown} onDoubleClick={onDoubleClick} />;
}

export default function Editor() {
  const {
    dimensions,
    material,
    objects,
    totalPrice,
    projectInfo,
    addObject,
    updateObject,
    removeObject,
    setStep,
  } = useConfiguratorStore();

  const [showAddText, setShowAddText] = useState(false);
  const [editingText, setEditingText] = useState<any>(null);
  const [showAccessories, setShowAccessories] = useState(false);
  const [accessoriStep, setAccessoriStep] = useState<'category' | 'subtype' | 'items'>('category');
  const [selectedAccessoriCat, setSelectedAccessoriCat] = useState<any>(null);
  const [selectedAccessoriSub, setSelectedAccessoriSub] = useState<any>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showIncisioni, setShowIncisioni] = useState(false);
  const [showBorchie, setShowBorchie] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [incisioniStep, setIncisioniStep] = useState<'category' | 'subtype' | 'size'>('category');
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [selectedSubtype, setSelectedSubtype] = useState<any>(null);
  const [selectedColor, setSelectedColor] = useState('natural');
  const [flipX, setFlipX] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [editingImage, setEditingImage] = useState<any>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const availableWidth = window.innerWidth - 120;
  const availableHeight = window.innerHeight - 200;
  const scale = Math.min(
    availableWidth / (dimensions?.width || 80),
    availableHeight / (dimensions?.height || 70)
  );

  const saveToFirebase = async () => {
    const user = auth.currentUser;
    if (!user) return;
    try {
      await addDoc(collection(db, 'composizioni'), {
        userId: user.uid,
        userEmail: user.email,
        nomeDefunto: projectInfo?.nomeDefunto || 'Senza nome',
        dimensions,
        material,
        objects,
        totalPrice,
        createdAt: serverTimestamp(),
      });
      alert('Salvato');
    } catch (error) {
      console.error(error);
    }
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
      }
      
      if (isDragging) {
        updateObject(id, { 
          x: startObjX + dx / scale, 
          y: startObjY + dy / scale 
        });
      }
    };

    const onPointerUp = () => {
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
      if (!isDragging) {
        setSelectedId(prev => prev === id ? null : id);
      }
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
    } else if (obj?.type === 'image' && obj.accessoryName?.startsWith('INCA')) {
      setEditingImage(obj);
      setSelectedColor(obj.color || 'natural');
      setFlipX(obj.scaleX || 1);
      setRotation(obj.rotation || 0);
      const cat = INCISIONI_CATEGORIES.find(c => c.id === 'fotoscavo');
      const sub = cat?.subtypes.find(s => s.name === obj.accessoryName);
      if (cat && sub) {
        setSelectedCategory(cat);
        setSelectedSubtype(sub);
        setIncisioniStep('size');
        setShowIncisioni(true);
      }
    }
  };

  const duplicateSelected = () => {
    if (!selectedId) return;
    const obj = objects.find((o) => o.id === selectedId);
    if (!obj) return;
    
    addObject({
      ...obj,
      id: crypto.randomUUID(),
      x: obj.x + 2,
      y: obj.y + 2,
    });
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    removeObject(selectedId);
    setSelectedId(null);
  };

  const addIncisione = (size?: { w: number; h: number; label: string }) => {
    if (!selectedSubtype) return;
    
    const heightCm = size ? size.h : 15;
    const ratio = selectedSubtype.innerRatio || 1;
    const adjustedHeight = heightCm / ratio;
    const imageUrl = selectedSubtype.imageUrl || selectedSubtype.image;
    const sizeLabel = size ? size.label : '';
    
    if (editingImage) {
      updateObject(editingImage.id, {
        color: selectedColor === 'natural' ? undefined : selectedColor,
        scaleX: flipX,
        rotation: rotation,
        fixedHeightPx: adjustedHeight * scale,
        sizeLabel: sizeLabel,
      });
      setEditingImage(null);
    } else {
      addObject({
        id: crypto.randomUUID(),
        type: 'image',
        imageUrl: imageUrl,
        x: 5,
        y: 5,
        fixedHeightPx: adjustedHeight * scale,
        lockedSize: !!size,
        accessoryName: selectedSubtype.name,
        scaleX: flipX,
        rotation: rotation,
        color: selectedColor === 'natural' ? undefined : selectedColor,
        sizeLabel: sizeLabel,
      });
    }
    closeIncisioni();
    setFlipX(1);
    setRotation(0);
    setSelectedColor('natural');
  };

  const closeIncisioni = () => {
    setShowIncisioni(false);
    setIncisioniStep('category');
    setSelectedCategory(null);
    setSelectedSubtype(null);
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

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5', touchAction: 'none' }}>
      <div style={{ padding: '10px 16px', background: 'white', borderBottom: '1px solid #eee', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button style={btnStyle} onClick={() => setStep('dimensions')}>← Indietro</button>
        <button style={btnStyle} onClick={() => { setEditingText(null); setShowAddText(true); }}>+ Testo</button>
        <button style={btnStyle} onClick={() => setShowAccessories(true)}>Accessori</button>
        <button style={btnStyle} onClick={() => setShowTemplates(true)}>Proposte</button>
        <button style={btnStyle} onClick={() => setShowIncisioni(true)}>Incisioni</button>
        <button style={btnStyle} onClick={() => setShowBorchie(true)}>Borchie</button>
        <button style={{ ...btnStyle, background: '#2e7d32', color: 'white', border: 'none' }} onClick={saveToFirebase}>Salva</button>
        <div style={{ marginLeft: 'auto', fontWeight: 600 }}>€ {totalPrice.toFixed(2)}</div>
      </div>

      {projectInfo && (
        <div style={{ padding: '6px 16px', fontSize: 13, color: '#666', background: 'white', borderBottom: '1px solid #eee' }}>
          <strong>{projectInfo.nomeDefunto}</strong>
          {projectInfo.borchie && ' · Borchie'}
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', top: -22, left: 0, width: widthPx, height: 18 }}>
            {Array.from({ length: Math.ceil(dimensions.width / 10) + 1 }).map((_, i) => (
              <div key={i} style={{ position: 'absolute', left: i * 10 * scale, width: 1, height: 10, background: '#bbb' }} />
            ))}
            <div style={{ position: 'absolute', right: 0, fontSize: 11, color: '#888', top: 0 }}>{dimensions.width} cm</div>
          </div>

          <div style={{ position: 'absolute', bottom: -22, left: 0, width: widthPx, height: 18 }}>
            {Array.from({ length: Math.ceil(dimensions.width / 10) + 1 }).map((_, i) => (
              <div key={i} style={{ position: 'absolute', left: i * 10 * scale, width: 1, height: 10, background: '#bbb', bottom: 0 }} />
            ))}
          </div>

          <div style={{ position: 'absolute', left: -22, top: 0, width: 18, height: heightPx }}>
            {Array.from({ length: Math.ceil(dimensions.height / 10) + 1 }).map((_, i) => (
              <div key={i} style={{ position: 'absolute', top: i * 10 * scale, height: 1, width: 10, background: '#bbb' }} />
            ))}
            <div style={{ position: 'absolute', bottom: 0, left: -30, fontSize: 11, color: '#888', transform: 'rotate(-90deg)', transformOrigin: 'left bottom', whiteSpace: 'nowrap' }}>{dimensions.height} cm</div>
          </div>

          <div style={{ position: 'absolute', right: -22, top: 0, width: 18, height: heightPx }}>
            {Array.from({ length: Math.ceil(dimensions.height / 10) + 1 }).map((_, i) => (
              <div key={i} style={{ position: 'absolute', top: i * 10 * scale, height: 1, width: 10, background: '#bbb', right: 0 }} />
            ))}
          </div>

          <div
            ref={canvasRef}
            style={{
              position: 'relative',
              width: widthPx,
              height: heightPx,
              background: material?.color || '#f0ece7',
              border: '1px solid #ddd',
              boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
              touchAction: 'none',
            }}
            onClick={() => setSelectedId(null)}
          >
            {objects.map((obj) => {
              const isSelected = selectedId === obj.id;

              if (obj.type === 'text') {
                const dateScale = obj.dateSizeCm && obj.fontSizeCm ? obj.dateSizeCm / obj.fontSizeCm : 0.6;
                return (
                  <div
                    key={obj.id}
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
                  >
                    <div style={{ fontSize: (obj.fontSizeCm || 2.5) * scale, whiteSpace: 'pre-line' }}>{obj.nome || obj.text}</div>
                    {obj.date && <div style={{ fontSize: (obj.dateSizeCm || (obj.fontSizeCm || 2.5) * dateScale) * scale, whiteSpace: 'pre-line' }}>{obj.date}</div>}
                  </div>
                );
              }

              if (obj.type === 'image' && obj.imageUrl) {
                return (
                  <div key={obj.id} style={{ position: 'absolute', left: obj.x * scale, top: obj.y * scale }}>
                    <ColoredImage
                      src={obj.imageUrl}
                      color={obj.color}
                      style={{
                        height: obj.fixedHeightPx || 100,
                        width: 'auto',
                        cursor: 'move',
                        userSelect: 'none',
                        outline: isSelected ? '2px solid #2196f3' : 'none',
                        transform: `scaleX(${obj.scaleX || 1}) rotate(${obj.rotation || 0}deg)`,
                        touchAction: 'none',
                      }}
                      onPointerDown={(e: any) => handlePointerDown(e, obj.id)}
                      onDoubleClick={(e: any) => handleDoubleClick(e, obj.id)}
                    />
                    {obj.sizeLabel && (
                      <div style={{ 
                        position: 'absolute', 
                        top: '50%', 
                        left: '50%', 
                        transform: 'translate(-50%, -50%)',
                        fontSize: 11, 
                        color: '#555',
                        background: 'rgba(255,255,255,0.85)',
                        padding: '4px 8px',
                        borderRadius: 4,
                        fontWeight: 500,
                        pointerEvents: 'none',
                        textAlign: 'center',
                        lineHeight: 1.3,
                      }}>
                        {obj.accessoryName}<br/>{obj.sizeLabel}
                      </div>
                    )}
                    {isSelected && (
                      <div 
                        style={{ 
                          position: 'absolute', 
                          top: -42, 
                          left: '50%', 
                          transform: 'translateX(-50%)',
                          display: 'flex', 
                          gap: 6,
                          background: 'white',
                          padding: '6px 8px',
                          borderRadius: 8,
                          boxShadow: '0 3px 12px rgba(0,0,0,0.2)',
                          zIndex: 100,
                        }}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button 
                          style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#f8f8f8', cursor: 'pointer', fontSize: 18 }} 
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => { e.stopPropagation(); duplicateSelected(); }}
                          title="Duplica"
                        >⧉</button>
                        <button 
                          style={{ padding: '8px 12px', border: '1px solid #ddd', borderRadius: 6, background: '#fff5f5', cursor: 'pointer', fontSize: 18 }} 
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => { e.stopPropagation(); deleteSelected(); }}
                          title="Elimina"
                        >🗑</button>
                      </div>
                    )}
                  </div>
                );
              }

              return null;
            })}
          </div>
        </div>
      </div>

      {showAddText && (
        <AddTextPanel 
          onClose={() => {
            setShowAddText(false);
            setEditingText(null);
          }} 
          editObject={editingText}
        />
      )}

      {showAccessories && (
        <div style={modalOverlay}>
          <div style={{ ...modalContent, maxWidth: 700 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              {accessoriStep !== 'category' && (
                <button style={btnSmall} onClick={() => setAccessoriStep('category')}>←</button>
              )}
              <h3 style={{ margin: 0, flex: 1, textAlign: 'center' }}>
                {accessoriStep === 'category' ? 'Accessori' : selectedAccessoriCat?.name}
              </h3>
              <button style={btnSmall} onClick={closeAccessories}>✕</button>
            </div>

            {accessoriStep === 'category' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {ACCESSORI_CATEGORIES.map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      border: '1px solid #eee',
                      borderRadius: 12,
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundImage: `url(${cat.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      minHeight: 140,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      padding: 12,
                    }}
                    onClick={() => {
                      setSelectedAccessoriCat(cat);
                      if (cat.subtypes.length > 0) {
                        setAccessoriStep('subtype');
                      } else {
                        setAccessoriStep('items');
                      }
                    }}
                  >
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: 6, fontWeight: 600, fontSize: 14 }}>
                      {cat.name}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {accessoriStep === 'subtype' && selectedAccessoriCat && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
                {selectedAccessoriCat.subtypes.map((sub: any) => (
                  <div
                    key={sub.id}
                    style={{
                      border: '1px solid #eee',
                      borderRadius: 12,
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundImage: sub.image ? `url(${sub.image})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      minHeight: 140,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      padding: 12,
                    }}
                    onClick={() => {
                      setSelectedAccessoriSub(sub);
                      setAccessoriStep('items');
                    }}
                  >
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: 6, fontWeight: 600, fontSize: 14 }}>
                      {sub.name}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {accessoriStep === 'items' && selectedAccessoriSub && (
              <div style={{ textAlign: 'center' }}>
                <img src={selectedAccessoriSub.image} alt={selectedAccessoriSub.name} style={{ height: 150, objectFit: 'contain', marginBottom: 16 }} />
                <p style={{ fontWeight: 600 }}>{selectedAccessoriSub.name}</p>
                <p style={{ fontSize: 13, color: '#888' }}>Altezza: {selectedAccessoriSub.heightCm} cm</p>
                <button 
                  style={{ ...btnStyle, background: '#333', color: 'white', border: 'none', marginTop: 12 }}
                  onClick={() => {
                    addObject({
                      id: crypto.randomUUID(),
                      type: 'image',
                      imageUrl: selectedAccessoriSub.image,
                      x: 5,
                      y: 5,
                      fixedHeightPx: selectedAccessoriSub.heightCm * scale,
                      lockedSize: true,
                      accessoryName: selectedAccessoriSub.name,
                      scaleX: 1,
                      rotation: 0,
                    });
                    closeAccessories();
                  }}
                >
                  Aggiungi alla lastra
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {showIncisioni && (
        <div style={modalOverlay}>
          <div style={{ 
            ...modalContent, 
            maxWidth: incisioniStep === 'subtype' ? 1400 : (incisioniStep === 'size' ? 1100 : 1200), 
            maxHeight: '95vh', 
            width: '98%',
            backgroundImage: incisioniStep === 'size' ? 'url(/accessori/carrara.jpg)' : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              {incisioniStep !== 'category' && (
                <button style={btnSmall} onClick={() => setIncisioniStep(incisioniStep === 'size' ? 'subtype' : 'category')}>←</button>
              )}
              <h3 style={{ margin: 0, flex: 1, textAlign: 'center' }}>
                {incisioniStep === 'category' ? 'Incisioni' : selectedCategory?.name}
              </h3>
              <button style={btnSmall} onClick={closeIncisioni}>✕</button>
            </div>

            {incisioniStep === 'category' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
                {INCISIONI_CATEGORIES.map((cat) => (
                  <div
                    key={cat.id}
                    style={{
                      border: '1px solid #eee',
                      borderRadius: 12,
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundImage: cat.image ? `url(${cat.image})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      minHeight: 140,
                      display: 'flex',
                      alignItems: 'flex-end',
                      justifyContent: 'center',
                      padding: 12,
                    }}
                    onClick={() => {
                      setSelectedCategory(cat);
                      if (cat.subtypes.length > 0) {
                        setIncisioniStep('subtype');
                      } else {
                        setIncisioniStep('size');
                      }
                    }}
                  >
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '8px 14px', borderRadius: 6, fontWeight: 600, fontSize: 14 }}>
                      {cat.name}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {incisioniStep === 'subtype' && selectedCategory && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16 }}>
                {selectedCategory.subtypes.map((sub: any) => (
                  <div
                    key={sub.id}
                    style={{
                      border: '1px solid #eee',
                      borderRadius: 12,
                      textAlign: 'center',
                      cursor: 'pointer',
                      backgroundImage: sub.image ? `url(${sub.image})` : undefined,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      minHeight: 140,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'flex-end',
                      padding: 10,
                    }}
                    onClick={() => {
                      setSelectedSubtype(sub);
                      setIncisioniStep('size');
                    }}
                  >
                    {sub.imageUrl && <img src={sub.imageUrl} alt={sub.name} style={{ height: 80, objectFit: 'contain', marginBottom: 6 }} />}
                    <div style={{ background: 'rgba(255,255,255,0.9)', padding: '6px 10px', borderRadius: 4, fontWeight: 600, fontSize: 13 }}>
                      {sub.name}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {incisioniStep === 'size' && selectedSubtype && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ 
                  background: 'rgba(255,255,255,0.85)', 
                  borderRadius: 12, 
                  padding: 24, 
                  textAlign: 'center',
                  minHeight: 320,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <ColoredImage
                    src={selectedSubtype.imageUrl || selectedSubtype.image}
                    color={selectedColor}
                    style={{ 
                      maxHeight: 300, 
                      maxWidth: '100%',
                      objectFit: 'contain',
                      transform: `scaleX(${flipX}) rotate(${rotation}deg)`,
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                  <button 
                    style={{ ...btnStyle, padding: '10px 20px', background: 'rgba(255,255,255,0.9)' }} 
                    onClick={() => setFlipX(flipX === 1 ? -1 : 1)}
                  >
                    ⇄ Specchia
                  </button>
                  <button 
                    style={{ ...btnStyle, padding: '10px 20px', background: 'rgba(255,255,255,0.9)' }} 
                    onClick={() => setRotation((rotation + 90) % 360)}
                  >
                    ↻ Ruota
                  </button>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Colore</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {IMAGE_COLORS.map((c) => (
                      <button
                        key={c.name}
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: '50%',
                          background: c.color === 'natural' ? 'linear-gradient(45deg, #ccc 25%, #fff 25%, #fff 50%, #ccc 50%, #ccc 75%, #fff 75%)' : c.color,
                          backgroundSize: c.color === 'natural' ? '8px 8px' : undefined,
                          border: selectedColor === c.color ? '3px solid #333' : '2px solid #ddd',
                          cursor: 'pointer',
                        }}
                        onClick={() => setSelectedColor(c.color)}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>

                <div style={{ background: 'rgba(255,255,255,0.9)', borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Misura {editingImage ? '(aggiorna)' : ''}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                    {PREDEFINED_SIZES.map((s) => (
                      <button 
                        key={s.label} 
                        style={{ ...btnStyle, padding: '14px 10px', fontSize: 15 }} 
                        onClick={() => addIncisione(s)}
                      >
                        {s.label}
                      </button>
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
          <div style={modalContent}>
            <h3>Proposte</h3>
            <p>In arrivo...</p>
            <button style={btnStyle} onClick={() => setShowTemplates(false)}>Chiudi</button>
          </div>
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