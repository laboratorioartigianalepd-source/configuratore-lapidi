import { useState } from 'react';
import { useConfiguratorStore } from './store/useConfiguratorStore';
import TypeSelector from './components/TypeSelector';
import Editor from './components/Editor';

function App() {
  const step = useConfiguratorStore((s) => s.step);

  return (
    <div>
      {step === 'type' && <TypeSelector />}
      {step === 'dimensions' && <DimensionsPlaceholder />}
      {step === 'material' && <MaterialPlaceholder />}
      {step === 'editor' && <Editor />}
    </div>
  );
}

function DimensionsPlaceholder() {
  const { setStep, setDimensions, setProjectInfo } = useConfiguratorStore();
  const [width, setWidth] = useState(80);
  const [height, setHeight] = useState(60);
  const [nome, setNome] = useState('');

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <img src="/logo.png" alt="Logo" style={{ height: 100, objectFit: 'contain' }} />
      </div>
      <div style={{ maxWidth: 500, margin: '0 auto', background: 'white', padding: 32, borderRadius: 12 }}>
        <h2 style={{ textAlign: 'center' }}>Dimensioni lastra</h2>
        <div style={{ marginBottom: 16 }}>
          <label>Nome defunto</label>
          <input value={nome} onChange={(e) => setNome(e.target.value)} style={{ width: '100%', padding: 8, marginTop: 4 }} />
        </div>
        <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <label>Larghezza (cm)</label>
            <input type="number" value={width} onChange={(e) => setWidth(Number(e.target.value))} style={{ width: '100%', padding: 8, marginTop: 4 }} />
          </div>
          <div style={{ flex: 1 }}>
            <label>Altezza (cm)</label>
            <input type="number" value={height} onChange={(e) => setHeight(Number(e.target.value))} style={{ width: '100%', padding: 8, marginTop: 4 }} />
          </div>
        </div>
        <button
          style={{ padding: '12px 24px', background: '#333', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', width: '100%' }}
          onClick={() => {
            setProjectInfo({ nomeDefunto: nome || 'Senza nome' });
            setDimensions({ width, height });
            setStep('material');
          }}
        >
          Continua
        </button>
        <button style={{ marginTop: 12, padding: '8px 16px', background: 'transparent', border: '1px solid #ddd', borderRadius: 8, cursor: 'pointer' }} onClick={() => setStep('type')}>
          ← Indietro
        </button>
      </div>
    </div>
  );
}

function MaterialPlaceholder() {
  const { setStep, setMaterial } = useConfiguratorStore();
  const materials = [
    { id: 'carrara', name: 'Marmo Carrara', color: '#f5f5f0' },
    { id: 'nero', name: 'Nero Assoluto', color: '#1a1a1a' },
    { id: 'botticino', name: 'Botticino', color: '#e8dcc8' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <img src="/logo.png" alt="Logo" style={{ height: 100, objectFit: 'contain' }} />
      </div>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Scegli materiale</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {materials.map((m) => (
            <div
              key={m.id}
              style={{ background: m.color, border: '1px solid #ddd', borderRadius: 12, padding: 24, textAlign: 'center', cursor: 'pointer' }}
              onClick={() => {
                setMaterial(m);
                setStep('editor');
              }}
            >
              <div style={{ fontWeight: 600, color: m.color === '#1a1a1a' ? 'white' : '#333' }}>{m.name}</div>
            </div>
          ))}
        </div>
        <button style={{ marginTop: 24, padding: '8px 16px', background: 'white', border: '1px solid #ddd', borderRadius: 8, cursor: 'pointer' }} onClick={() => setStep('dimensions')}>
          ← Indietro
        </button>
      </div>
    </div>
  );
}

export default App;