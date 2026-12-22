import { useConfiguratorStore } from '../store/useConfiguratorStore';

// Lista materiali di esempio (poi li personalizziamo)
const MATERIALS = [
  { id: '1', name: 'Bianco Carrara', textureUrl: '/textures/bianco-carrara.jpg' },
  { id: '2', name: 'Bianco Carrara Venato', textureUrl: '/textures/bianco-carrara-venato.jpg' },
  { id: '3', name: 'Carrara Arabescato', textureUrl: '/textures/carrara-arabescato.jpg' },
  { id: '4', name: 'Travertino Romano', textureUrl: '/textures/travertino.jpg' },
  { id: '5', name: 'Rosa Bellissimo', textureUrl: '/textures/rosa-bellissimo.jpg' },
  { id: '6', name: 'Botticino Fiorito', textureUrl: '/textures/botticino-fiorito.jpg' },
  { id: '7', name: 'Botticino Classico', textureUrl: '/textures/botticino-classico.jpg' },
  { id: '8', name: 'Granito Rosa Beta', textureUrl: '/textures/granito-rosa-beta.jpg' },
  { id: '9', name: 'Granito Rosa Dinamonde', textureUrl: '/textures/granito-rosa.jpg' },
  { id: '10', name: 'Granito Grigio Perla', textureUrl: '/textures/granito-grigio.jpg' },
  { id: '11', name: 'Nero Assoluto', textureUrl: '/textures/nero.jpg' },
  { id: '12', name: 'Azzurro', textureUrl: '/textures/azzurro.jpg' },
  { id: '13', name: 'Nero', textureUrl: '/textures/nero2.jpg' },
];

export default function MaterialStep() {
  const setMaterial = useConfiguratorStore((state) => state.setMaterial);

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>FINITURA</h1>
      <p style={styles.subtitle}>Selezionare il materiale desiderato</p>

      <div style={styles.grid}>
        {MATERIALS.map((material) => (
          <div
            key={material.id}
            style={styles.card}
            onClick={() => setMaterial(material)}
          >
            <div style={styles.texturePlaceholder}>
              {/* Qui poi metteremo l'immagine vera */}
              <span style={styles.placeholderText}>{material.name}</span>
            </div>
            <p style={styles.materialName}>{material.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '40px 20px',
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    fontFamily: 'Arial, sans-serif',
  },
  title: {
    fontSize: '28px',
    fontWeight: '500',
    letterSpacing: '2px',
    marginBottom: '10px',
    color: '#333',
  },
  subtitle: {
    fontSize: '14px',
    color: '#666',
    marginBottom: '40px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
    gap: '20px',
    maxWidth: '900px',
    width: '100%',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  texturePlaceholder: {
    width: '140px',
    height: '140px',
    backgroundColor: '#e0e0e0',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '10px',
    border: '1px solid #ddd',
  },
  placeholderText: {
    fontSize: '11px',
    color: '#999',
    textAlign: 'center',
    padding: '10px',
  },
  materialName: {
    fontSize: '12px',
    color: '#555',
    textAlign: 'center',
    margin: 0,
  },
};