import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

const MODELS = [
  { id: 'MOD.01', name: 'MOD.01', image: '/modelli/mod01-3d.jpg' },
  { id: 'MOD.02', name: 'MOD.02', image: '/modelli/mod02-3d.jpg' },
];

const SIZES = [
  { label: '160×60 - 60×90', ground: '160×60', headstone: { w: 60, h: 90 } },
  { label: '160×70 - 70×90', ground: '160×70', headstone: { w: 70, h: 90 } },
  { label: '160×100 - 100×100', ground: '160×100', headstone: { w: 100, h: 100 } },
];

export default function TypeSelector() {
  const { setStep, setTombType, setTombModel, setTombSize, setDimensions, tombModel } = useConfiguratorStore();
  const [localStep, setLocalStep] = useState<'type' | 'model' | 'size'>('type');

  const btnStyle: React.CSSProperties = {
    padding: '20px 32px',
    border: '1px solid #ddd',
    borderRadius: 12,
    background: 'white',
    cursor: 'pointer',
    fontSize: 18,
    fontWeight: 600,
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 24 }}>
      {localStep === 'type' && (
        <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center', paddingTop: 40 }}>
          <img src="/logo.png" alt="Logo" style={{ height: 140, marginBottom: 24, objectFit: 'contain' }} />
          <h1 style={{ fontSize: 28, fontWeight: 600, color: '#333', marginBottom: 8 }}>
            Configuratore Lapidi
          </h1>
          <p style={{ fontSize: 16, color: '#666', marginBottom: 48 }}>
            Benvenuto. Scegli il tipo di lastra per iniziare la tua composizione.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, maxWidth: 700, margin: '0 auto' }}>
            <button style={btnStyle} onClick={() => { setTombType('parete'); setStep('dimensions'); }}>
              Lastra / Lapide a parete
            </button>
            <button style={btnStyle} onClick={() => { setTombType('terra'); setLocalStep('model'); }}>
              Tomba a terra
            </button>
          </div>
        </div>
      )}

      {localStep === 'model' && (
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <img src="/logo.png" alt="Logo" style={{ height: 80, objectFit: 'contain' }} />
          </div>
          <button style={{ ...btnStyle, padding: '10px 20px', marginBottom: 24 }} onClick={() => setLocalStep('type')}>← Indietro</button>
          <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Scegli modello</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
            {MODELS.map((m) => (
              <div
                key={m.id}
                style={{
                  background: 'white',
                  borderRadius: 12,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                  border: tombModel === m.id ? '3px solid #2196f3' : '1px solid #eee',
                }}
                onClick={() => { setTombModel(m.id); setLocalStep('size'); }}
              >
                <img src={m.image} alt={m.name} style={{ width: '100%', height: 200, objectFit: 'contain', background: '#fafafa' }} />
                <div style={{ padding: 16, fontWeight: 600, textAlign: 'center' }}>{m.name}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {localStep === 'size' && (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <img src="/logo.png" alt="Logo" style={{ height: 80, objectFit: 'contain' }} />
          </div>
          <button style={{ ...btnStyle, padding: '10px 20px', marginBottom: 24 }} onClick={() => setLocalStep('model')}>← Indietro</button>
          <h2 style={{ textAlign: 'center', marginBottom: 24 }}>Scegli misura</h2>
          <div style={{ display: 'grid', gap: 16 }}>
            {SIZES.map((s) => (
              <button
                key={s.label}
                style={{ ...btnStyle, padding: '20px', fontSize: 18 }}
                onClick={() => {
                  setTombSize(s);
                  setDimensions({ width: s.headstone.w, height: s.headstone.h });
                  setStep('material');
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}