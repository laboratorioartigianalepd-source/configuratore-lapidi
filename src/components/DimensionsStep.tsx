import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { checkAndDecrementConferme } from '../hooks/useUserLimits';

export default function DimensionsStep() {
  const { setDimensions, setProjectInfo, setStep, tombType } = useConfiguratorStore();
  
  const [width, setWidth] = useState(75);
  const [height, setHeight] = useState(65);
  const [nomeDefunto, setNomeDefunto] = useState('');
  const [numeroDefunti, setNumeroDefunti] = useState(1);
  const [borchie, setBorchie] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!nomeDefunto.trim()) {
      alert('Inserisci il nome del defunto');
      return;
    }

    setLoading(true);
    
    const type = tombType === 'terra' ? 'terra' : 'parete';
    const canProceed = await checkAndDecrementConferme(type);
    
    setLoading(false);

    if (!canProceed) {
      alert('Hai esaurito le prove disponibili. Contatta l\'amministratore per sbloccare l\'accesso.');
      return;
    }

    setDimensions({ width, height });
    setProjectInfo({
      nomeDefunto: nomeDefunto.trim(),
      numeroDefunti,
      borchie,
    });
    if (tombType === 'terra') {
  setStep('tombModel');
} else {
  setStep('material');
};
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 60, marginBottom: 24 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      
      <h2 style={{ marginBottom: 8 }}>Inserisci i dati</h2>
      <p style={{ color: '#666', marginBottom: 32 }}>
        {tombType === 'terra' ? 'Tomba a terra' : 'Lastra / Lapide a parete'}
      </p>

      <div style={{ maxWidth: 500, background: 'white', padding: 32, borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Nome defunto</label>
          <input
            type="text"
            value={nomeDefunto}
            onChange={(e) => setNomeDefunto(e.target.value)}
            placeholder="Es. Mario Rossi"
            style={{ width: '100%', padding: '12px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15 }}
          />
        </div>

        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Larghezza (cm)</label>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              style={{ width: '100%', padding: '12px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15 }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Altezza (cm)</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              style={{ width: '100%', padding: '12px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15 }}
            />
          </div>
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 6, fontWeight: 600, fontSize: 14 }}>Numero defunti</label>
          <input
            type="number"
            value={numeroDefunti}
            onChange={(e) => setNumeroDefunti(Number(e.target.value))}
            min={1}
            style={{ width: '100%', padding: '12px 14px', border: '1px solid #ddd', borderRadius: 8, fontSize: 15 }}
          />
        </div>

        <div style={{ marginBottom: 28 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={borchie}
              onChange={(e) => setBorchie(e.target.checked)}
              style={{ width: 18, height: 18 }}
            />
            <span style={{ fontWeight: 600, fontSize: 14 }}>Presenza borchie</span>
          </label>
        </div>

        <button
          onClick={handleConfirm}
          disabled={loading}
          style={{
            width: '100%',
            padding: '14px',
            background: loading ? '#999' : '#1565c0',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontSize: 16,
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? 'Verifica...' : 'Conferma'}
        </button>
      </div>
    </div>
  );
}