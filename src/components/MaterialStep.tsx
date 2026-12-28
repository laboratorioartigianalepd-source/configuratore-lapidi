import { useConfiguratorStore } from '../store/useConfiguratorStore';
import type { Material } from '../store/useConfiguratorStore';

const MATERIALS: Material[] = [
  { id: 'carrara', name: 'Marmo Carrara', color: '#f5f5f0', pricePerM2: 0 },
  { id: 'botticino', name: 'Botticino', color: '#f0e6d3', pricePerM2: 0 },
  { id: 'serizzo', name: 'Serizzo', color: '#8a8a8a', pricePerM2: 0 },
  { id: 'nero', name: 'Nero Assoluto', color: '#1a1a1a', pricePerM2: 0 },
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
            style={{
              padding: 20,
              background: 'white',
              borderRadius: 12,
              cursor: 'pointer',
              textAlign: 'center',
              boxShadow: '0 2px 10px rgba(0,0,0,0.06)',
            }}
            onClick={() => select(mat)}
          >
            <div style={{ width: 80, height: 80, background: mat.color, borderRadius: 8, margin: '0 auto 12px', border: '1px solid #ddd' }} />
            <div style={{ fontWeight: 600 }}>{mat.name}</div>
          </div>
        ))}
      </div>
      <button
        style={{ marginTop: 32, padding: '10px 20px', border: '1px solid #ddd', borderRadius: 8, background: 'white', cursor: 'pointer' }}
        onClick={() => setStep('dimensions')}
      >
        ← Indietro
      </button>
    </div>
  );
}