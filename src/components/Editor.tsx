import { useState, useRef, useEffect } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import AddTextPanel from './AddTextPanel';

const TEMPLATES = [
  {
    id: 'pr001',
    category: 'LOCULI',
    name: 'PR 001',
    preview: 'https://placehold.co/200x200/e8e8e8/333?text=PR+001',
    objects: [
      { type: 'text', text: 'Daniele\nRiasoli', x: 80, y: 70, fontSizeCm: 2.2, fontFamily: '"Playfair Display", serif', color: '#1a1a1a' },
      { type: 'text', text: '+12.5.1973\n+ 8.9.2025', x: 90, y: 160, fontSizeCm: 1.2, fontFamily: 'Arial', color: '#555' },
    ],
  },
  {
    id: 'pr002',
    category: 'LOCULI',
    name: 'PR 002',
    preview: 'https://placehold.co/200x200/e8e8e8/333?text=PR+002',
    objects: [
      { type: 'text', text: 'Orvaldo\nMarti', x: 90, y: 60, fontSizeCm: 2.4, fontFamily: '"Great Vibes", cursive', color: '#d4af37' },
    ],
  },
  {
    id: 'pr003',
    category: 'CINERARI',
    name: 'PR 003',
    preview: 'https://placehold.co/200x200/e8e8e8/333?text=PR+003',
    objects: [
      { type: 'text', text: 'Martina\nSeloni', x: 70, y: 80, fontSizeCm: 2.0, fontFamily: '"Cinzel", serif', color: '#1a1a1a' },
    ],
  },
  {
    id: 'pr004',
    category: 'CINERARI',
    name: 'PR 004',
    preview: 'https://placehold.co/200x200/e8e8e8/333?text=PR+004',
    objects: [
      { type: 'text', text: 'Helena\nPelato', x: 80, y: 70, fontSizeCm: 2.3, fontFamily: '"Great Vibes", cursive', color: '#d4af37' },
    ],
  },
];

const ACCESSORIES = [
  { id: 'fiore1', name: 'Ramo fiorito', heightCm: 28, preview: '/accessori/fiore1.png', imageUrl: '/accessori/fiore1.png' },
  { id: 'madonna', name: 'Madonna', heightCm: 22, preview: '/accessori/madonna.png', imageUrl: '/accessori/madonna.png' },
  { id: 'rose', name: 'Angolo rose', heightCm: 25, preview: '/accessori/rose.png', imageUrl: '/accessori/rose.png' },
  { id: 'vaso20', name: 'Vaso H20', heightCm: 20, preview: '/accessori/vaso-h20.png', imageUrl: '/accessori/vaso-h20.png' },
];

export default function Editor() {
  const dimensions = useConfiguratorStore((s) => s.dimensions);
  const objects = useConfiguratorStore((s) => s.objects);
  const totalPrice = useConfiguratorStore((s) => s.totalPrice);
  const projectInfo = useConfiguratorStore((s) => s.projectInfo);
  const updateObject = useConfiguratorStore((s) => s.updateObject);
  const removeObject = useConfiguratorStore((s) => s.removeObject);
  const addObject = useConfiguratorStore((s) => s.addObject);
  const reset = useConfiguratorStore((s) => s.reset);
  const setDimensions = useConfiguratorStore((s) => s.setDimensions);
  const setMaterial = useConfiguratorStore((s) => s.setMaterial);

  const [showTextPanel, setShowTextPanel] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showAccessories, setShowAccessories] = useState(false);
  const [templateCategory, setTemplateCategory] = useState<'LOCULI' | 'CINERARI'>('LOCULI');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragging, setDragging] = useState<{ id: string; offsetX: number; offsetY: number } | null>(null);
  const [title, setTitle] = useState(projectInfo?.nomeDefunto || 'Senza nome');
  const [savedList, setSavedList] = useState<string[]>([]);
  const [extraCost, setExtraCost] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const COLORS = [
    { name: 'Nero', value: '#1a1a1a' },
    { name: 'Oro', value: '#d4af37' },
    { name: 'Acquamarina', value: '#7fffd4' },
    { name: 'Rosso', value: '#c0392b' },
    { name: 'Argento', value: '#c0c0c0' },
    { name: 'Blu', value: '#2980b9' },
  ];

  useEffect(() => {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith('comp_'));
    setSavedList(keys.map((k) => k.replace('comp_', '')));
  }, []);

  useEffect(() => {
    if (projectInfo?.nomeDefunto) {
      setTitle(projectInfo.nomeDefunto);
    }
  }, [projectInfo]);

  if (!dimensions) return <div style={{ padding: 40 }}>Errore dati</div>;

  const max = 500;
  const scale = Math.min(max / dimensions.width, max / dimensions.height);
  const w = dimensions.width * scale;
  const h = dimensions.height * scale;

  const selected = objects.find((o) => o.id === selectedId);
  const finalTotal = totalPrice + extraCost;

  const onMouseDown = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const obj = objects.find((o) => o.id === id);
    if (!obj) return;
    setSelectedId(id);
    setDragging({
      id,
      offsetX: e.clientX - (obj.x || 0),
      offsetY: e.clientY - (obj.y || 0),
    });
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    updateObject(dragging.id, {
      x: e.clientX - dragging.offsetX,
      y: e.clientY - dragging.offsetY,
    });
  };

  const onMouseUp = () => setDragging(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      addObject({
        id: crypto.randomUUID(),
        type: 'image',
        text: '',
        x: 60,
        y: 60,
        scaleX: 1,
        scaleY: 1,
        rotation: 0,
        fontSizeCm: 0,
        imageUrl: reader.result as string,
      } as any);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const flipImage = () => {
    if (!selected || selected.type !== 'image') return;
    const current = (selected as any).scaleX || 1;
    updateObject(selected.id, { scaleX: current * -1 } as any);
  };

  const resizeImage = (delta: number) => {
    if (!selected || selected.type !== 'image') return;
    if ((selected as any).lockedSize) return;
    const current = Math.abs((selected as any).scaleX || 1);
    const newScale = Math.max(0.2, current + delta);
    const sign = ((selected as any).scaleX || 1) >= 0 ? 1 : -1;
    updateObject(selected.id, { scaleX: newScale * sign, scaleY: newScale } as any);
  };

  const saveComposition = () => {
    const name = title.trim() || projectInfo?.nomeDefunto || 'Senza nome';
    const data = {
      title: name,
      dimensions,
      material: useConfiguratorStore.getState().material,
      objects,
      totalPrice,
      extraCost,
      projectInfo,
    };
    localStorage.setItem('comp_' + name, JSON.stringify(data));
    setSavedList((prev) => Array.from(new Set([...prev, name])));
    alert('Composizione salvata: ' + name);
  };

  const loadComposition = (name: string) => {
    const raw = localStorage.getItem('comp_' + name);
    if (!raw) return;
    const data = JSON.parse(raw);

    setTitle(data.title || name);
    if (data.dimensions) setDimensions(data.dimensions);
    if (data.material) setMaterial(data.material);
    setExtraCost(data.extraCost || 0);
    useConfiguratorStore.setState({ objects: data.objects || [], projectInfo: data.projectInfo || null });
    setSelectedId(null);
  };

  const addExtraCost = () => {
    const value = prompt('Inserisci costo extra (€):', '0');
    if (value === null) return;
    const num = parseFloat(value.replace(',', '.'));
    if (!isNaN(num)) setExtraCost((prev) => prev + num);
  };

  const addEngraving = () => {
    alert('Funzione incisioni in arrivo.');
  };

  const addHardware = () => {
    alert('Funzione borchie / staffe in arrivo.');
  };

  const newComposition = () => {
    if (confirm('Creare una nuova composizione? I dati non salvati andranno persi.')) {
      reset();
      setTitle('Nuova composizione');
      setExtraCost(0);
      setSelectedId(null);
    }
  };

  const loadTemplate = (tpl: typeof TEMPLATES[0]) => {
    const newObjects = tpl.objects.map((o) => ({
      ...o,
      id: crypto.randomUUID(),
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
    }));
    useConfiguratorStore.setState({ objects: newObjects as any });
    setTitle(tpl.name);
    setShowTemplates(false);
    setSelectedId(null);
  };

  const addAccessory = (acc: typeof ACCESSORIES[0]) => {
    const pixelHeight = acc.heightCm * scale;
    addObject({
      id: crypto.randomUUID(),
      type: 'image',
      text: '',
      x: 80,
      y: 40,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      fontSizeCm: 0,
      imageUrl: acc.imageUrl,
      lockedSize: true,
      fixedHeightPx: pixelHeight,
      accessoryName: acc.name,
    } as any);
    setShowAccessories(false);
  };

  const filteredTemplates = TEMPLATES.filter((t) => t.category === templateCategory);

  return (
    <div style={container} onMouseMove={onMouseMove} onMouseUp={onMouseUp}>
      <div style={header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={reset} style={backBtn}>← Ricomincia</button>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={titleInput}
            placeholder="Nome configurazione"
          />
        </div>
        <div style={{ fontSize: 18 }}>
          Totale: <b>€ {finalTotal.toFixed(2)}</b>
          {extraCost > 0 && (
            <span style={{ fontSize: 13, color: '#666', marginLeft: 8 }}>
              (extra: € {extraCost.toFixed(2)})
            </span>
          )}
        </div>
      </div>

      <div style={menuBar}>
        <button style={menuBtn} onClick={newComposition}>＋ Nuova</button>
        <button style={{ ...menuBtn, background: '#333', color: 'white' }} onClick={() => setShowTemplates(true)}>
          ★ Proposte
        </button>
        <button style={menuBtn} onClick={() => setShowAccessories(true)}>
          🏺 Accessori
        </button>
        <button style={menuBtn} onClick={() => setShowTextPanel(true)}>A Testo</button>
        <button style={menuBtn} onClick={() => fileInputRef.current?.click()}>🖼 Immagine</button>
        <button style={menuBtn} onClick={addEngraving}>✝ Incisione</button>
        <button style={menuBtn} onClick={addHardware}>⚙ Borchie</button>
        <button style={menuBtn} onClick={addExtraCost}>＋ Costi extra</button>
        <button style={menuBtn} onClick={saveComposition}>💾 Salva</button>
        <select
          style={{ ...menuBtn, padding: '8px 6px' }}
          onChange={(e) => {
            if (e.target.value) loadComposition(e.target.value);
            e.target.value = '';
          }}
          defaultValue=""
        >
          <option value="" disabled>Carica...</option>
          {savedList.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        accept="image/png,image/jpeg,image/bmp"
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />

      <div style={canvasArea}>
        <div
          style={{ ...slab, width: w, height: h }}
          onClick={() => setSelectedId(null)}
        >
          {objects.map((obj) => {
            if (obj.type === 'text') {
              return (
                <div
                  key={obj.id}
                  onMouseDown={(e) => onMouseDown(e, obj.id)}
                  style={{
                    position: 'absolute',
                    left: obj.x || 30,
                    top: obj.y || 30,
                    fontSize: (obj.fontSizeCm || 2.5) * 16,
                    fontFamily: (obj as any).fontFamily || '"Great Vibes", cursive',
                    color: (obj as any).color || '#1a1a1a',
                    whiteSpace: 'pre-line',
                    lineHeight: 1.15,
                    padding: '4px 8px',
                    cursor: 'move',
                    border: selectedId === obj.id ? '2px dashed #333' : '2px solid transparent',
                    background: selectedId === obj.id ? 'rgba(255,255,255,0.25)' : 'transparent',
                    borderRadius: 4,
                    userSelect: 'none',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.3)',
                  }}
                >
                  {obj.text}
                </div>
              );
            }

            if (obj.type === 'image') {
              const scaleX = (obj as any).scaleX || 1;
              const locked = (obj as any).lockedSize;
              const height = locked ? (obj as any).fixedHeightPx : undefined;
              return (
                <img
                  key={obj.id}
                  src={(obj as any).imageUrl}
                  alt={(obj as any).accessoryName || ''}
                  onMouseDown={(e) => onMouseDown(e, obj.id)}
                  style={{
                    position: 'absolute',
                    left: obj.x || 40,
                    top: obj.y || 40,
                    width: locked ? 'auto' : 120 * Math.abs(scaleX),
                    height: locked ? height : 'auto',
                    transform: `scaleX(${scaleX >= 0 ? 1 : -1})`,
                    cursor: 'move',
                    border: selectedId === obj.id ? '2px dashed #333' : '2px solid transparent',
                    userSelect: 'none',
                  }}
                />
              );
            }

            return null;
          })}
        </div>

        {/* Note in basso */}
        {projectInfo && (
          <div style={notesBox}>
            <strong>Note:</strong>
            <div>Defunto: {projectInfo.nomeDefunto}</div>
            <div>Numero defunti: {projectInfo.numeroDefunti}</div>
            {projectInfo.borchie && <div>Presenza borchie</div>}
          </div>
        )}

        {selected && (
          <div style={controls}>
            {selected.type === 'text' && (
              <>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <span>Ti {(selected.fontSizeCm || 2.5).toFixed(1)} cm</span>
                  <button style={ctrl} onClick={() => updateObject(selected.id, { fontSizeCm: Math.max(0.5, (selected.fontSizeCm || 2.5) - 0.5) })}>−</button>
                  <button style={ctrl} onClick={() => updateObject(selected.id, { fontSizeCm: (selected.fontSizeCm || 2.5) + 0.5 })}>+</button>
                  <button style={ctrl} onClick={() => { removeObject(selected.id); setSelectedId(null); }}>🗑</button>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      title={c.name}
                      onClick={() => updateObject(selected.id, { color: c.value } as any)}
                      style={{
                        width: 26, height: 26, borderRadius: '50%', background: c.value,
                        border: (selected as any).color === c.value ? '2px solid #333' : '1px solid #ccc',
                        cursor: 'pointer',
                      }}
                    />
                  ))}
                </div>
              </>
            )}

            {selected.type === 'image' && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <span>{(selected as any).accessoryName || 'Immagine'}</span>
                {!(selected as any).lockedSize && (
                  <>
                    <button style={ctrl} onClick={() => resizeImage(-0.1)}>−</button>
                    <button style={ctrl} onClick={() => resizeImage(0.1)}>+</button>
                  </>
                )}
                <button style={ctrl} onClick={flipImage}>↔</button>
                <button style={ctrl} onClick={() => { removeObject(selected.id); setSelectedId(null); }}>🗑</button>
              </div>
            )}
          </div>
        )}
      </div>

      {showTextPanel && <AddTextPanel onClose={() => setShowTextPanel(false)} />}

      {showTemplates && (
        <div style={overlay}>
          <div style={templatePanel}>
            <h2 style={{ marginTop: 0 }}>Proposte già pronte</h2>
            <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
              <button
                style={{ ...catBtn, background: templateCategory === 'LOCULI' ? '#333' : 'white', color: templateCategory === 'LOCULI' ? 'white' : '#333' }}
                onClick={() => setTemplateCategory('LOCULI')}
              >
                LOCULI
              </button>
              <button
                style={{ ...catBtn, background: templateCategory === 'CINERARI' ? '#333' : 'white', color: templateCategory === 'CINERARI' ? 'white' : '#333' }}
                onClick={() => setTemplateCategory('CINERARI')}
              >
                CINERARI
              </button>
            </div>

            <div style={grid}>
              {filteredTemplates.map((tpl) => (
                <div key={tpl.id} style={card} onClick={() => loadTemplate(tpl)}>
                  <img src={tpl.preview} alt={tpl.name} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 6 }} />
                  <div style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 600 }}>{tpl.name}</div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'right', marginTop: 20 }}>
              <button onClick={() => setShowTemplates(false)} style={btnCancel}>Chiudi</button>
            </div>
          </div>
        </div>
      )}

      {showAccessories && (
        <div style={overlay}>
          <div style={templatePanel}>
            <h2 style={{ marginTop: 0 }}>Accessori (misure fisse)</h2>
            <p style={{ fontSize: 13, color: '#666', marginTop: -8 }}>
              Gli accessori hanno dimensioni bloccate e non si possono ridimensionare.
            </p>

            <div style={grid}>
              {ACCESSORIES.map((acc) => (
                <div key={acc.id} style={card} onClick={() => addAccessory(acc)}>
                  <img src={acc.preview} alt={acc.name} style={{ width: '100%', height: 140, objectFit: 'contain', background: '#fafafa', borderRadius: 6 }} />
                  <div style={{ padding: '8px 4px', textAlign: 'center', fontWeight: 600 }}>
                    {acc.name}
                    <div style={{ fontSize: 12, color: '#777', fontWeight: 400 }}>H {acc.heightCm} cm</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'right', marginTop: 20 }}>
              <button onClick={() => setShowAccessories(false)} style={btnCancel}>Chiudi</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const container: React.CSSProperties = { display: 'flex', flexDirection: 'column', height: '100vh', background: '#f0f0f0', fontFamily: 'Arial' };
const header: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', background: 'white', borderBottom: '1px solid #ddd' };
const backBtn: React.CSSProperties = { padding: '6px 14px', border: '1px solid #ccc', borderRadius: 6, background: 'white', cursor: 'pointer' };
const titleInput: React.CSSProperties = { padding: '6px 10px', border: '1px solid #ddd', borderRadius: 6, fontSize: 14, width: 220 };
const menuBar: React.CSSProperties = { display: 'flex', gap: 8, padding: '10px 16px', background: '#fafafa', borderBottom: '1px solid #eee', flexWrap: 'wrap', alignItems: 'center' };
const menuBtn: React.CSSProperties = { padding: '8px 14px', border: '1px solid #ddd', borderRadius: 6, background: 'white', cursor: 'pointer', fontSize: 13 };
const canvasArea: React.CSSProperties = { flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' };
const slab: React.CSSProperties = { position: 'relative', background: '#e8e8e8', boxShadow: '0 8px 24px rgba(0,0,0,0.15)', borderRadius: 4 };
const controls: React.CSSProperties = { position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', background: 'white', padding: '10px 14px', borderRadius: 10, boxShadow: '0 4px 16px rgba(0,0,0,0.15)', zIndex: 10 };
const ctrl: React.CSSProperties = { width: 32, height: 32, borderRadius: '50%', border: '1px solid #ddd', background: 'white', cursor: 'pointer', fontSize: 16 };
const notesBox: React.CSSProperties = {
  position: 'absolute',
  bottom: 16,
  left: 16,
  background: 'rgba(255,255,255,0.92)',
  padding: '10px 14px',
  borderRadius: 8,
  fontSize: 13,
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  maxWidth: 220,
};
const overlay: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200,
};
const templatePanel: React.CSSProperties = {
  background: 'white', padding: 24, borderRadius: 12, width: 720, maxHeight: '80vh', overflow: 'auto',
};
const catBtn: React.CSSProperties = {
  padding: '8px 20px', borderRadius: 20, border: '1px solid #ccc', cursor: 'pointer', fontSize: 14,
};
const grid: React.CSSProperties = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16,
};
const card: React.CSSProperties = {
  border: '1px solid #eee', borderRadius: 8, overflow: 'hidden', cursor: 'pointer', background: '#fafafa',
};
const btnCancel: React.CSSProperties = {
  padding: '8px 16px', border: '1px solid #ccc', background: 'white', borderRadius: 6, cursor: 'pointer',
};