import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

export default function DimensionStep() {
  const { setDimensions, setStep, setProjectInfo, tombType } = useConfiguratorStore();
  const [width, setWidth] = useState(80);
  const [height, setHeight] = useState(70);
  const [nomeDefunto, setNomeDefunto] = useState('');
  const [numeroDefunti, setNumeroDefunti] = useState(1);
  const [borchie, setBorchie] = useState(false);

  const confirm = () => {
    setProjectInfo({ nomeDefunto, numeroDefunti, borchie });
    setDimensions({ width, height });
    setStep('material');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 60, marginBottom: 24 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      <h2 style={{ marginBottom: 8 }}>{tombType === 'terra' ? 'Tomba a terra' : 'Lastra / Lapide a parete'}</h2>
      <p style={{ color: '#666', marginBottom: 32 }}>Inserisci i dati</p>

      <div style={{ maxWidth: 400, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Nome defunto</label>
          <input
            type="text"
            value={nomeDefunto}
            onChange={(e) => setNomeDefunto(e.target.value)}
            placeholder="Es. Mario Rossi"
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Larghezza (cm)</label>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Altezza (cm)</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}
            />
          </div>
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 500 }}>Numero defunti</label>
          <input
            type="number"
            value={numeroDefunti}
            onChange={(e) => setNumeroDefunti(Number(e.target.value))}
            min={1}
            style={{ width: '100%', padding: '10px 12px', border: '1px solid #ddd', borderRadius: 8, fontSize: 14 }}
          />
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" checked={borchie} onChange={(e) => setBorchie(e.target.checked)} />
          Presenza borchie
        </label>

        <button
          style={{ padding: '14px 24px', background: '#333', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 15, marginTop: 8 }}
          onClick={confirm}
        >
          Conferma
        </button>

        <button
          style={{ padding: '10px 20px', border: '1px solid #ddd', borderRadius: 8, background: 'white', cursor: 'pointer' }}
          onClick={() => setStep('tombType')}
        >
          ← Indietro
        </button>
      </div>
    </div>
  );
}