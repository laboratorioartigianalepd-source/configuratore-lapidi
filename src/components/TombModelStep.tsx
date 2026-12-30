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

export default function TombModelStep() {
  const { setTombModel, setDimensions, setStep } = useConfiguratorStore();

  const selectModel = (modelId: string) => {
    setTombModel(modelId);
  };

  const selectSize = (size: { width: number; height: number }) => {
    setDimensions({ width: size.width, height: size.height });
    setStep('material');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 60, marginBottom: 24 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      
      <h2 style={{ marginBottom: 8 }}>Scegli modello e misura</h2>
      <p style={{ color: '#666', marginBottom: 32 }}>Tomba a terra</p>

      <h3 style={{ marginBottom: 16 }}>Modello</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 40, maxWidth: 900 }}>
        {MODELLI.map((mod) => (
          <div
            key={mod.id}
            onClick={() => selectModel(mod.id)}
            style={{
              background: 'white',
              borderRadius: 12,
              padding: 16,
              cursor: 'pointer',
              border: '2px solid transparent',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              textAlign: 'center',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#2196f3'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'transparent'; }}
          >
            <img src={mod.image3d} alt={mod.name} style={{ width: '100%', height: 140, objectFit: 'contain', marginBottom: 12 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
            <div style={{ fontWeight: 600 }}>{mod.name}</div>
          </div>
        ))}
      </div>

      <h3 style={{ marginBottom: 16 }}>Misura</h3>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {MISURE_TERRA.map((size) => (
          <button
            key={size.label}
            onClick={() => selectSize(size)}
            style={{
              padding: '16px 24px',
              background: 'white',
              border: '1px solid #ddd',
              borderRadius: 10,
              cursor: 'pointer',
              fontSize: 15,
              fontWeight: 500,
            }}
          >
            {size.label}
          </button>
        ))}
      </div>
    </div>
  );
}