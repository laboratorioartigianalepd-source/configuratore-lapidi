import { useConfiguratorStore } from '../store/useConfiguratorStore';

export default function TypeSelector() {
  const { setTombType, setStep } = useConfiguratorStore();

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 120, marginBottom: 24 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      <h1 style={{ marginBottom: 8, color: '#333' }}>Benvenuto</h1>
      <p style={{ color: '#666', marginBottom: 40 }}>Seleziona il tipo di lastra</p>
      <div style={{ display: 'flex', gap: 32 }}>
        <div
          style={{
            width: 280,
            padding: 32,
            background: 'white',
            borderRadius: 16,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          }}
          onClick={() => {
            setTombType('lastra');
            setStep('dimensions');
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
          <h3 style={{ margin: 0 }}>Lastra / Lapide a parete</h3>
          <p style={{ color: '#888', fontSize: 13, marginTop: 8 }}>Per loculi e ossari</p>
        </div>
        <div
          style={{
            width: 280,
            padding: 32,
            background: 'white',
            borderRadius: 16,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          }}
          onClick={() => {
            setTombType('terra');
            setStep('dimensions');
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 12 }}>🪦</div>
          <h3 style={{ margin: 0 }}>Tomba a terra</h3>
          <p style={{ color: '#888', fontSize: 13, marginTop: 8 }}>Con modello 3D</p>
        </div>
      </div>
    </div>
  );
}