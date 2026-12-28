import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

const MODELLI = [
  { id: 'MOD.01', name: 'Modello 01', image3d: '/modelli/mod01-3d.jpg', profilo: '/modelli/mod01-profilo.png' },
  { id: 'MOD.02', name: 'Modello 02', image3d: '/modelli/mod02-3d.jpg', profilo: '/modelli/mod02-profilo.png' },
  { id: 'MOD.03', name: 'Modello 03', image3d: '/modelli/mod03-3d.jpg', profilo: '/modelli/mod03-profilo.png' },
];

const MISURE_TERRA = [
  { label: '160×60 - 60×90', width: 60, height: 90 },
  { label: '160×70 - 70×90', width: 70, height: 90 },
  { label: '160×100 - 100×100', width: 100, height: 100 },
];

export default function DimensionStep() {
  const { setDimensions, setStep, setProjectInfo, setTombModel, tombType } = useConfiguratorStore();
  const [width, setWidth] = useState(80);
  const [height, setHeight] = useState(70);
  const [nomeDefunto, setNomeDefunto] = useState('');
  const [numeroDefunti, setNumeroDefunti] = useState(1);
  const [borchie, setBorchie] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [localStep, setLocalStep] = useState<'model' | 'size' | 'data'>(tombType === 'terra' ? 'model' : 'data');

  const confirm = () => {
    setProjectInfo({ nomeDefunto, numeroDefunti, borchie });
    setDimensions({ width, height });
    if (selectedModel) setTombModel(selectedModel);
    setStep('material');
  };

  const selectModel = (id: string) => {
    setSelectedModel(id);
    setLocalStep('size');
  };

  const selectSize = (w: number, h: number) => {
    setWidth(w);
    setHeight(h);
    setLocalStep('data');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 70, marginBottom: 24 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      
      {tombType === 'terra' && localStep === 'model' && (
        <>
          <h2 style={{ marginBottom: 8 }}>Scegli il modello</h2>
          <p style={{ color: '#666', marginBottom: 32 }}>Seleziona il profilo della tomba</p>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            {MODELLI.map((mod) => (
              <div
                key={mod.id}
                style={{
                  width: 320,
                  background: 'white',
                  borderRadius: 16,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                  border: selectedModel === mod.id ? '3px solid #2196f3' : '3px solid transparent',
                }}
                onClick={() => selectModel(mod.id)}
              >
                <div style={{ height: 220, background: '#f8f8f8', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12 }}>
                  <img src={mod.image3d} alt={mod.name} style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain' }} />
                </div>
                <div style={{ padding: 16, textAlign: 'center', fontWeight: 600, fontSize: 16 }}>{mod.name}</div>
              </div>
            ))}
          </div>
          <button style={{ marginTop: 32, padding: '10px 20px', border: '1px solid #ddd', borderRadius: 8, background: 'white', cursor: 'pointer' }} onClick={() => setStep('tombType')}>← Indietro</button>
        </>
      )}

      {tombType === 'terra' && localStep === 'size' && (
        <>
          <h2 style={{ marginBottom: 8 }}>Scegli le misure</h2>
          <p style={{ color: '#666', marginBottom: 32 }}>Seleziona le dimensioni della lapide</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {MISURE_TERRA.map((m) => (
              <button
                key={m.label}
                style={{
                  padding: '20px 32px',
                  background: 'white',
                  border: '1px solid #ddd',
                  borderRadius: 12,
                  cursor: 'pointer',
                  fontSize: 16,
                  fontWeight: 500,
                  boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
                }}
                onClick={() => selectSize(m.width, m.height)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button style={{ marginTop: 32, padding: '10px 20px', border: '1px solid #ddd', borderRadius: 8, background: 'white', cursor: 'pointer' }} onClick={() => setLocalStep('model')}>← Indietro</button>
        </>
      )}

      {localStep === 'data' && (
        <>
          <h2 style={{ marginBottom: 8 }}>{tombType === 'terra' ? 'Tomba a terra' : 'Lastra / Lapide a parete'}</h2>
          <p style={{ color: '#666', marginBottom: 32 }}>Inserisci i dati</p>
          <div style={{ maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Nome defunto</label>
              <input type="text" value={nomeDefunto} onChange={(e) => setNomeDefunto(e.target.value)} placeholder="Es. Mario Rossi" style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            </div>
            {tombType !== 'terra' && (
              <div style={{ display: 'flex', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Larghezza (cm)</label>
                  <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Altezza (cm)</label>
                  <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
                </div>
              </div>
            )}
            {tombType === 'terra' && (
              <div style={{ padding: '12px 16px', background: 'white', borderRadius: 8, fontSize: 14 }}>
                Misure selezionate: <strong>{width}×{height} cm</strong>
              </div>
            )}
            <div>
              <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Numero defunti</label>
              <input type="number" value={numeroDefunti} onChange={(e) => setNumeroDefunti(Number(e.target.value))} min={1} style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={borchie} onChange={(e) => setBorchie(e.target.checked)} />
              Presenza borchie
            </label>
            <button style={{ padding: '14px 24px', background: '#333', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 15, marginTop: 8 }} onClick={confirm}>
              Conferma
            </button>
            <button style={{ padding: '10px 20px', border: '1px solid #ddd', borderRadius: 8, background: 'white', cursor: 'pointer' }} onClick={() => tombType === 'terra' ? setLocalStep('size') : setStep('tombType')}>
              ← Indietro
            </button>
          </div>
        </>
      )}
    </div>
  );
}