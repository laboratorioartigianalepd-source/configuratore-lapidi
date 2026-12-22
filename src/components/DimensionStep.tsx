import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

export default function DimensionStep() {
  const setDimensions = useConfiguratorStore((state) => state.setDimensions);
  const setStep = useConfiguratorStore((state) => state.setStep);

  const [width, setWidth] = useState(80);
  const [height, setHeight] = useState(70);

  const handleConfirm = () => {
    if (width < 20 || height < 20) {
      alert('Le misure devono essere almeno 20 cm');
      return;
    }
    setDimensions({ width, height });
    setStep('material');
  };

  return (
    <div style={styles.container}>
      {/* Logo */}
      <div style={styles.logoContainer}>
        <img
          src="/logo.png"
          alt="Logo"
          style={styles.logo}
          onError={(e) => {
            // Se il logo non c'è ancora, nasconde l'immagine
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      <h1 style={styles.title}>Configuratore</h1>
      <p style={styles.subtitle}>Inserisci le misure della lastra</p>

      <div style={styles.form}>
        <div style={styles.field}>
          <label style={styles.label}>Larghezza (cm)</label>
          <input
            type="number"
            value={width}
            onChange={(e) => setWidth(Number(e.target.value))}
            style={styles.input}
            min={20}
            max={300}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Altezza (cm)</label>
          <input
            type="number"
            value={height}
            onChange={(e) => setHeight(Number(e.target.value))}
            style={styles.input}
            min={20}
            max={300}
          />
        </div>

        <button onClick={handleConfirm} style={styles.button}>
          Conferma
        </button>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#f7f7f7',
    fontFamily: 'Arial, sans-serif',
    padding: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    maxHeight: 80,
    maxWidth: 220,
    objectFit: 'contain',
  },
  title: {
    margin: '0 0 8px 0',
    fontSize: 28,
    color: '#333',
  },
  subtitle: {
    margin: '0 0 30px 0',
    color: '#666',
    fontSize: 16,
  },
  form: {
    backgroundColor: 'white',
    padding: '30px 40px',
    borderRadius: 12,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    width: 320,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    display: 'block',
    marginBottom: 6,
    fontSize: 14,
    color: '#444',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    fontSize: 16,
    border: '1px solid #ddd',
    borderRadius: 6,
    boxSizing: 'border-box',
  },
  button: {
    width: '100%',
    padding: '12px',
    marginTop: 10,
    fontSize: 16,
    backgroundColor: '#333',
    color: 'white',
    border: 'none',
    borderRadius: 6,
    cursor: 'pointer',
  },
};