import { useState, useRef } from 'react';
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

const INCISIONI_CATEGORIES = [
  {
    id: 'fotoscavo',
    name: 'Foto scavo',
    subtypes: [
      { id: 'ovale-01', name: 'Ovale', imageUrl: '/accessori/ovale-inc-01.png' },
      { id: 'ovale-03', name: 'Ovale cornice', imageUrl: '/accessori/ovale-inc-03.png' },
      { id: 'rett-02', name: 'Rettangolare', imageUrl: '/accessori/rett-inc-02.png' },
      { id: 'rett-04', name: 'Rettangolare cornice', imageUrl: '/accessori/rett-inc-04.png' },
    ],
  },
  {
    id: 'croci',
    name: 'Croci',
    subtypes: [
      { id: 'cro-01', name: 'Croce', imageUrl: '/accessori/cro.01.png' },
    ],
  },
  {
    id: 'sacre',
    name: 'Immagini sacre',
    subtypes: [
      { id: 'mad-01', name: 'Madonna profilo', imageUrl: '/accessori/MAD.01.png' },
      { id: 'mad-02', name: 'Madonna', imageUrl: '/accessori/MAD.02.png' },
    ],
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

const IMAGE_COLORS = ['#333333', '#c9a227', '#8B4513', '#C0C0C0', '#000000'];

const getHueRotate = (color: string) => {
  const map: Record<string, number> = {
    '#333333': 0,
    '#c9a227': 40,
    '#8B4513': 20,
    '#C0C0C0': 0,
    '#000000': 0,
  };
  return map[color] || 0;
};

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
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubtype, setSelectedSubtype] = useState<any>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const availableWidth = window.innerWidth - 40;
  const availableHeight = window.innerHeight - 140;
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

  const handleMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSelectedId(id);
    const obj = objects.find((o) => o.id === id);
    if (!obj) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const startObjX = obj.x;
    const startObjY = obj.y;

    const onMouseMove = (moveEvent: MouseEvent) => {
      const dx = (moveEvent.clientX - startX) / scale;
      const dy = (moveEvent.clientY - startY) / scale;
      updateObject(id, { x: startObjX + dx, y: startObjY + dy });
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  const handleDoubleClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const obj = objects.find((o) => o.id === id);
    if (obj?.type === 'text') {
      setEditingText(obj);
      setShowAddText(true);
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

  const addIncisione = (size?: { w: number; h: number }) => {
    if (!selectedSubtype) return;
    
    const heightCm = size ? size.h : 15;
    
    addObject({
      id: crypto.randomUUID(),
      type: 'image',
      imageUrl: selectedSubtype.imageUrl,
      x: 5,
      y: 5,
      fixedHeightPx: heightCm * scale,
      lockedSize: !!size,
      accessoryName: selectedSubtype.name,
      scaleX: 1,
      rotation: 0,
    });
    closeIncisioni();
  };

  const closeIncisioni = () => {
    setShowIncisioni(false);
    setIncisioniStep('category');
    setSelectedCategory(null);
    setSelectedSubtype(null);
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

  const flipSelected = () => {
    if (!selectedId) return;
    const obj = objects.find((o) => o.id === selectedId);
    if (!obj) return;
    updateObject(selectedId, { scaleX: obj.scaleX === -1 ? 1 : -1 });
  };

  const rotateSelected = () => {
    if (!selectedId) return;
    const obj = objects.find((o) => o.id === selectedId);
    if (!obj) return;
    updateObject(selectedId, { rotation: ((obj.rotation || 0) + 90) % 360 });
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

  const selectedObject = objects.find((o) => o.id === selectedId);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f5f5' }}>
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
        <div
          ref={canvasRef}
          style={{
            position: 'relative',
            width: widthPx,
            height: heightPx,
            background: material?.color || '#f0ece7',
            border: '1px solid #ddd',
            boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
          }}
          onClick={() => setSelectedId(null)}
        >
          {objects.map((obj) => {
            const isSelected = selectedId === obj.id;
            const style: React.CSSProperties = {
              position: 'absolute',
              left: obj.x * scale,
              top: obj.y * scale,
              cursor: 'move',
              userSelect: 'none',
              outline: isSelected ? '2px solid #2196f3' : 'none',
            };

            if (obj.type === 'text') {
              const dateScale = obj.dateSizeCm && obj.fontSizeCm ? obj.dateSizeCm / obj.fontSizeCm : 0.6;
              return (
                <div
                  key={obj.id}
                  style={{
                    ...style,
                    fontFamily: obj.fontFamily || 'serif',
                    color: obj.color || '#333',
                    textAlign: obj.align || 'left',
                    lineHeight: 1.15,
                  }}
                  onMouseDown={(e) => handleMouseDown(e, obj.id)}
                  onDoubleClick={(e) => handleDoubleClick(e, obj.id)}
                >
                  <div style={{ fontSize: (obj.fontSizeCm || 2.5) * scale }}>{obj.nome || obj.text}</div>
                  {obj.date && <div style={{ fontSize: (obj.dateSizeCm || (obj.fontSizeCm || 2.5) * dateScale) * scale }}>{obj.date}</div>}
                </div>
              );
            }

            if (obj.type === 'image' && obj.imageUrl) {
              return (
                <div key={obj.id} style={{ position: 'absolute', left: obj.x * scale, top: obj.y * scale }}>
                  <img
                    src={obj.imageUrl}
                    alt=""
                    style={{
                      height: obj.fixedHeightPx || 100,
                      width: 'auto',
                      cursor: 'move',
                      userSelect: 'none',
                      outline: isSelected ? '2px solid #2196f3' : 'none',
                      transform: `scaleX(${obj.scaleX || 1}) rotate(${obj.rotation || 0}deg)`,
                      filter: obj.color ? `sepia(1) saturate(3) hue-rotate(${getHueRotate(obj.color)}deg)` : undefined,
                    }}
                    onMouseDown={(e) => handleMouseDown(e, obj.id)}
                  />
                  {isSelected && (
                    <div 
                      style={{ 
                        position: 'absolute', 
                        top: -36, 
                        left: '50%', 
                        transform: 'translateX(-50%)',
                        display: 'flex', 
                        gap: 4,
                        background: 'white',
                        padding: 4,
                        borderRadius: 6,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
                        zIndex: 10,
                      }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <button 
                        style={{ 
                          padding: '4px 8px', 
                          border: '1px solid #ddd', 
                          borderRadius: 4, 
                          background: 'white', 
                          cursor: 'pointer',
                          fontSize: 14,
                        }} 
                        onClick={(e) => { e.stopPropagation(); duplicateSelected(); }}
                        title="Duplica"
                      >
                        ⧉
                      </button>
                      <button 
                        style={{ 
                          padding: '4px 8px', 
                          border: '1px solid #ddd', 
                          borderRadius: 4, 
                          background: 'white', 
                          cursor: 'pointer',
                          fontSize: 14,
                          color: '#c00',
                        }} 
                        onClick={(e) => { e.stopPropagation(); deleteSelected(); }}
                        title="Elimina"
                      >
                        🗑
                      </button>
                    </div>
                  )}
                </div>
              );
            }

            return null;
          })}
        </div>
      </div>

      {selectedId && selectedObject?.type === 'image' && (
        <div style={{ textAlign: 'center', padding: 8, background: 'white', borderTop: '1px solid #eee', display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <button style={btnStyle} onClick={flipSelected}>Specchia</button>
          <button style={btnStyle} onClick={rotateSelected}>Ruota</button>
          
          <span style={{ marginLeft: 16, fontSize: 13 }}>Colore:</span>
          {IMAGE_COLORS.map((c) => (
            <div
              key={c}
              onClick={() => updateObject(selectedId, { color: c })}
              style={{
                width: 24,
                height: 24,
                background: c,
                borderRadius: 4,
                cursor: 'pointer',
                border: '1px solid #ccc',
              }}
            />
          ))}
        </div>
      )}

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
                    <div style={{ 
                      background: 'rgba(255,255,255,0.9)', 
                      padding: '6px 12px', 
                      borderRadius: 6,
                      fontWeight: 600,
                      fontSize: 14,
                    }}>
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
                    <div style={{ 
                      background: 'rgba(255,255,255,0.9)', 
                      padding: '6px 12px', 
                      borderRadius: 6,
                      fontWeight: 600,
                      fontSize: 14,
                    }}>
                      {sub.name}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {accessoriStep === 'items' && selectedAccessoriSub && (
              <div style={{ textAlign: 'center' }}>
                <img 
                  src={selectedAccessoriSub.image} 
                  alt={selectedAccessoriSub.name}
                  style={{ height: 150, objectFit: 'contain', marginBottom: 16 }}
                />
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
          <div style={{ ...modalContent, maxWidth: 600 }}>
            <h3 style={{ marginTop: 0 }}>Incisioni</h3>

            {incisioniStep === 'category' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {INCISIONI_CATEGORIES.map((cat) => (
                  <div
                    key={cat.id}
                    style={{ border: '1px solid #eee', borderRadius: 8, padding: 16, textAlign: 'center', cursor: 'pointer' }}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setIncisioniStep('subtype');
                    }}
                  >
                    <div style={{ fontWeight: 600 }}>{cat.name}</div>
                  </div>
                ))}
              </div>
            )}

            {incisioniStep === 'subtype' && selectedCategory && (
              <>
                <button style={{ ...btnStyle, marginBottom: 12 }} onClick={() => setIncisioniStep('category')}>← Indietro</button>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {INCISIONI_CATEGORIES.find((c) => c.id === selectedCategory)?.subtypes.map((sub) => (
                    <div
                      key={sub.id}
                      style={{ border: '1px solid #eee', borderRadius: 8, padding: 8, textAlign: 'center', cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedSubtype(sub);
                        if (selectedCategory === 'fotoscavo') {
                          setIncisioniStep('size');
                        } else {
                          addIncisione();
                        }
                      }}
                    >
                      <img src={sub.imageUrl} alt={sub.name} style={{ height: 60, objectFit: 'contain' }} />
                      <div style={{ fontSize: 12, marginTop: 4 }}>{sub.name}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {incisioniStep === 'size' && (
              <>
                <button style={{ ...btnStyle, marginBottom: 12 }} onClick={() => setIncisioniStep('subtype')}>← Indietro</button>
                <p style={{ fontSize: 13, color: '#666' }}>Scegli misura</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {PREDEFINED_SIZES.map((s) => (
                    <button key={s.label} style={btnStyle} onClick={() => addIncisione(s)}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button style={{ ...btnStyle, marginTop: 20 }} onClick={closeIncisioni}>Chiudi</button>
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