import { useConfiguratorStore } from '../store/useConfiguratorStore';
import type { Material } from '../store/useConfiguratorStore';

const MATERIALS: Material[] = [
  { id: 'carrara', name: 'Marmo Carrara', color: '#f5f5f0', pricePerM2: 0 },
  { id: 'botticino', name: 'Botticino', color: '#f0e6d3', pricePerM2: 0 },
  { id: 'serizzo', name: 'Serizzo', color: '#8a8a8a', pricePerM2: 0 },
  { id: 'nero', name: 'Nero Assoluta', color: '#1a1a1a', pricePerM2: 0 },
  { id: 'rosso', name: 'Rosso Verona', color: '#8b3a3a', pricePerM2: 0 },
  { id: 'travertino', name: 'Travertino', color: '#e8dcc8', pricePerM2: 0 },
];

export default function MaterialStep() {
  const { setMaterial, setStep } = useConfiguratorStore();

  const select = (mat: Material) => {
    setMaterial(mat);
    setStep('editor');
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: 40 }}>
      <img src="/logo.png" alt="Logo" style={{ height: 60, marginBottom: 24 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
      <h2 style={{ marginBottom: 8 }}>Scegli finitura</h2>
      <p style={{ color: '#666', marginBottom: 32 }}>Seleziona il tipo di marmo</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 700 }}>
        {MATERIALS.map((mat) => (
          <div
            key={mat.id}
            onClick={() => select(mat)}
            style={{
              background: 'white',
              borderRadius: 12,
              padding: 20,
              cursor: 'pointer',
              border: '2px solid transparent',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#2196f3'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.transform = 'none'; }}
          >
            <div style={{ width: '100%', height: 80, background: mat.color, borderRadius: 8, marginBottom: 12, border: '1px solid #eee' }} />
            <div style={{ fontWeight: 600, fontSize: 15 }}>{mat.name}</div>
          </div>
        ))}
      </div>
    </div>
  );
}