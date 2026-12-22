import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

export default function DimensionStep() {
  const setDimensions = useConfiguratorStore((state) => state.setDimensions);
  const setStep = useConfiguratorStore((state) => state.setStep);
  const setProjectInfo = useConfiguratorStore((state) => state.setProjectInfo);

  const [nomeDefunto, setNomeDefunto] = useState('');
  const [numeroDefunti, setNumeroDefunti] = useState(1);
  const [borchie, setBorchie] = useState(false);
  const [width, setWidth] = useState(80);
  const [height, setHeight] = useState(70);

  const handleConfirm = () => {
    if (!nomeDefunto.trim()) {
      alert('Inserisci il nome del defunto');
      return;
    }
    if (width < 20 || height < 20) {
      alert('Le misure devono essere almeno 20 cm');
      return;
    }

    setProjectInfo({
      nomeDefunto: nomeDefunto.trim(),
      numeroDefunti,
      borchie,
    });

    setDimensions({ width, height });
    setStep('material');
  };

  return (
    <div style={styles.container}>
      <div style={styles.logoContainer}>
        <img
          src="/logo.png"
          alt="Logo"
          style={styles.logo}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      </div>

      <h1 style={styles.title}>Configuratore</h1>
      <p style={styles.subtitle}>Dati della lastra</p>

      <div style={styles.form}>
        <div style={styles.field}>
          <label style={styles.label}>Nome defunto *</label>
          <input
            type="text"
            value={nomeDefunto}
            onChange={(e) => setNomeDefunto(e.target.value)}
            placeholder="Es. Mario Rossi"
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Numero defunti</label>
          <input
            type="number"
            value={numeroDefunti}
            onChange={(e) => setNumeroDefunti(Number(e.target.value))}
            min={1}
            max={6}
            style={styles.input}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>
            <input
              type="checkbox"
              checked={borchie}
              onChange={(e) => setBorchie(e.target.checked)}
              style={{ marginRight: 8 }}
            />
            Presenza borchie
          </label>
        </div>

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
    width: 340,
  },
  field: {
    marginBottom: 16,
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