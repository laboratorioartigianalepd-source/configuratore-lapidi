import { useConfiguratorStore } from '../store/useConfiguratorStore';

export default function TypeSelector() {
  const { setTombType, setStep } = useConfiguratorStore();

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8f6f4 0%, #e8e4e0 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 140, marginBottom: 32 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      <h1 style={{ marginBottom: 8, color: '#333', fontSize: 32, fontWeight: 600 }}>Benvenuto nel configuratore</h1>
      <p style={{ color: '#666', marginBottom: 48, fontSize: 16 }}>Seleziona il tipo di composizione</p>
      <div style={{ display: 'flex', gap: 40 }}>
        <div
          style={{
            width: 320,
            padding: 40,
            background: 'white',
            borderRadius: 20,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)'; }}
          onClick={() => { setTombType('lastra'); setStep('dimensions'); }}
        >
          <div style={{ fontSize: 56, marginBottom: 16 }}>📋</div>
          <h3 style={{ margin: 0, fontSize: 20 }}>Lastra / Lapide a parete</h3>
          <p style={{ color: '#888', fontSize: 14, marginTop: 12 }}>Per loculi e ossari</p>
        </div>
        <div
          style={{
            width: 320,
            padding: 40,
            background: 'white',
            borderRadius: 20,
            textAlign: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 30px rgba(0,0,0,0.1)',
            transition: 'transform 0.2s, box-shadow 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.15)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.1)'; }}
          onClick={() => { setTombType('terra'); setStep('dimensions'); }}
        >
          <div style={{ fontSize: 56, marginBottom: 16 }}>🪦</div>
          <h3 style={{ margin: 0, fontSize: 20 }}>Tomba a terra</h3>
          <p style={{ color: '#888', fontSize: 14, marginTop: 12 }}>Con modello 3D</p>
        </div>
      </div>
    </div>
  );
}