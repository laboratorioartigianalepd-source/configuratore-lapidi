import { useConfiguratorStore } from '../store/useConfiguratorStore';

const MATERIALS = [
  { id: 'carrara', name: 'Bianco Carrara', color: '#f5f5f5' },
  { id: 'botticino', name: 'Botticino', color: '#e8dcc8' },
  { id: 'nero', name: 'Nero Assoluto', color: '#1a1a1a' },
  { id: 'rosso', name: 'Rosso Verona', color: '#8b3a3a' },
  { id: 'verde', name: 'Verde Alpi', color: '#2d5a3d' },
];

export default function MaterialStep() {
  const setMaterial = useConfiguratorStore((state) => state.setMaterial);
  const setStep = useConfiguratorStore((state) => state.setStep);

  const handleSelect = (material: typeof MATERIALS[0]) => {
    setMaterial(material);
    setStep('editor');
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Scegli la finitura</h1>
      <p style={styles.subtitle}>Seleziona il tipo di marmo</p>

      <div style={styles.grid}>
        {MATERIALS.map((mat) => (
          <div
            key={mat.id}
            style={styles.card}
            onClick={() => handleSelect(mat)}
          >
            <div style={{ ...styles.colorBox, backgroundColor: mat.color }} />
            <div style={styles.name}>{mat.name}</div>
          </div>
        ))}
      </div>

      <button onClick={() => setStep('dimensions')} style={styles.back}>
        ← Indietro
      </button>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#f7f7f7',
    fontFamily: 'Arial, sans-serif',
    padding: 40,
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: 28,
    color: '#333',
  },
  subtitle: {
    margin: '0 0 30px 0',
    color: '#666',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: 16,
    width: '100%',
    maxWidth: 700,
  },
  card: {
    background: 'white',
    borderRadius: 10,
    overflow: 'hidden',
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    transition: 'transform 0.15s',
  },
  colorBox: {
    height: 100,
  },
  name: {
    padding: '12px',
    textAlign: 'center',
    fontWeight: 600,
    fontSize: 14,
  },
  back: {
    marginTop: 30,
    padding: '10px 20px',
    border: '1px solid #ccc',
    background: 'white',
    borderRadius: 6,
    cursor: 'pointer',
  },
};