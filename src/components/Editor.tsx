import { useState, useRef } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import AddTextPanel from './AddTextPanel';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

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
  const [showAccessories, setShowAccessories] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const scale = 4; // 1 cm = 4 px

  const ACCESSORIES = [
    { id: 'fiore1', name: 'Ramo fiorito', heightCm: 28, imageUrl: '/accessori/fiore1.png' },
    { id: 'madonna', name: 'Madonna', heightCm: 22, imageUrl: '/accessori/madonna.png' },
    { id: 'rose', name: 'Angolo rose', heightCm: 25, imageUrl: '/accessori/rose.png' },
    { id: 'vaso20', name: 'Vaso H20', heightCm: 20, imageUrl: '/accessori/vaso-h20.png' },
  ];

  const saveToFirebase = async () => {
    const user = auth.currentUser;
    if (!user) {
      alert('Devi essere loggato per salvare');
      return;
    }

    const composition = {
      userId: user.uid,
      userEmail: user.email,
      nomeDefunto: projectInfo?.nomeDefunto || 'Senza nome',
      dimensions,
      material,
      objects,
      totalPrice,
      createdAt: serverTimestamp(),
    };

    try {
      await addDoc(collection(db, 'composizioni'), composition);
      alert('Composizione salvata su cloud!');
    } catch (error) {
      console.error(error);
      alert('Errore nel salvataggio');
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

  if (!dimensions) return null;

  const widthPx = dimensions.width * scale;
  const heightPx = dimensions.height * scale;

  return (
    <div style={{ padding: 20 }}>
      <div style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button onClick={() => setStep('dimensions')}>← Indietro</button>
        <button onClick={() => setShowAddText(true)}>+ Aggiungi testo</button>
        <button onClick={() => setShowAccessories(true)}>Accessori</button>
        <button onClick={() => setShowTemplates(true)}>Proposte</button>
        <button onClick={saveToFirebase} style={{ background: '#2e7d32', color: 'white' }}>
          Salva su Cloud
        </button>
        <div style={{ marginLeft: 'auto', fontWeight: 600 }}>
          Totale: € {totalPrice.toFixed(2)}
        </div>
      </div>

      {projectInfo && (
        <div style={{ marginBottom: 12, fontSize: 14, color: '#555' }}>
          <strong>{projectInfo.nomeDefunto}</strong>
          {projectInfo.borchie && ' · Borchie'}
          {projectInfo.numeroDefunti > 1 && ` · ${projectInfo.numeroDefunti} defunti`}
        </div>
      )}

      <div
        ref={canvasRef}
        style={{
          position: 'relative',
          width: widthPx,
          height: heightPx,
          background: material?.color || '#f5f5f5',
          border: '1px solid #ccc',
          margin: '0 auto',
          overflow: 'hidden',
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
            border: isSelected ? '2px solid #2196f3' : 'none',
          };

          if (obj.type === 'text') {
            return (
              <div
                key={obj.id}
                style={{
                  ...style,
                  fontSize: (obj.fontSizeCm || 2.5) * scale,
                  fontFamily: obj.fontFamily || 'serif',
                  color: obj.color || '#333',
                  whiteSpace: 'pre-line',
                  lineHeight: 1.15,
                  textShadow: obj.color === '#c9a227' 
                    ? '1px 1px 1px #8a7018, 0 0 3px rgba(255,215,0,0.5)' 
                    : '1px 1px 2px rgba(0,0,0,0.3)',
                }}
                onMouseDown={(e) => handleMouseDown(e, obj.id)}
              >
                {obj.text}
              </div>
            );
          }

          if (obj.type === 'image' && obj.imageUrl) {
            const imgHeight = (obj.fixedHeightPx || 100);
            return (
              <img
                key={obj.id}
                src={obj.imageUrl}
                alt=""
                style={{
                  ...style,
                  height: imgHeight,
                  width: 'auto',
                  transform: obj.scaleX === -1 ? 'scaleX(-1)' : undefined,
                }}
                onMouseDown={(e) => handleMouseDown(e, obj.id)}
              />
            );
          }

          return null;
        })}
      </div>

      {selectedId && (
        <div style={{ marginTop: 12, textAlign: 'center' }}>
          <button onClick={() => removeObject(selectedId)} style={{ color: 'red' }}>
            Elimina elemento
          </button>
        </div>
      )}

      {showAddText && (
        <AddTextPanel onClose={() => setShowAddText(false)} />
      )}

      {showAccessories && (
        <div style={modalStyle}>
          <h3>Accessori</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}>
            {ACCESSORIES.map((acc) => (
              <div
                key={acc.id}
                onClick={() => {
                  addObject({
                    id: crypto.randomUUID(),
                    type: 'image',
                    imageUrl: acc.imageUrl,
                    x: 5,
                    y: 5,
                    fixedHeightPx: acc.heightCm * scale,
                    lockedSize: true,
                    accessoryName: acc.name,
                  });
                  setShowAccessories(false);
                }}
                style={{ cursor: 'pointer', textAlign: 'center' }}
              >
                <img src={acc.imageUrl} alt={acc.name} style={{ height: 80 }} />
                <div>{acc.name}</div>
                <small>{acc.heightCm} cm</small>
              </div>
            ))}
          </div>
          <button onClick={() => setShowAccessories(false)} style={{ marginTop: 16 }}>
            Chiudi
          </button>
        </div>
      )}

      {showTemplates && (
        <div style={modalStyle}>
          <h3>Proposte</h3>
          <p>In arrivo...</p>
          <button onClick={() => setShowTemplates(false)}>Chiudi</button>
        </div>
      )}
    </div>
  );
}

const modalStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};