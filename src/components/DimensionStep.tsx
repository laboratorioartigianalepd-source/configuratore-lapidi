import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';

export default function DimensionStep() {
  const setDimensions = useConfiguratorStore((s) => s.setDimensions);
  const setProjectInfo = useConfiguratorStore((s) => s.setProjectInfo);
  const setStep = useConfiguratorStore((s) => s.setStep);

  const [nomeDefunto, setNomeDefunto] = useState('');
  const [numeroDefunti, setNumeroDefunti] = useState(1);
  const [borchie, setBorchie] = useState(false);
  const [width, setWidth] = useState(80);
  const [height, setHeight] = useState(70);

  const handleConfirm = async () => {
    if (!nomeDefunto.trim()) {
      alert('Inserisci il nome del defunto');
      return;
    }

    const info = {
      nomeDefunto: nomeDefunto.trim(),
      numeroDefunti,
      borchie,
    };

    setProjectInfo(info);
    setDimensions({ width, height });

    // Salvataggio automatico
    const user = auth.currentUser;
    if (user) {
      try {
        await addDoc(collection(db, 'composizioni'), {
          userId: user.uid,
          userEmail: user.email,
          nomeDefunto: info.nomeDefunto,
          dimensions: { width, height },
          material: null,
          objects: [],
          totalPrice: 0,
          createdAt: serverTimestamp(),
          status: 'bozza',
        });
      } catch (err) {
        console.error('Errore salvataggio', err);
      }
    }

    setStep('material');
  };

  return (
    <div style={styles.container}>
      <div style={styles.logo}>
        <img src="/logo.png" alt="Logo" style={{ height: 60 }} />
      </div>
      <h2>Configuratore</h2>
      <p style={{ color: '#666' }}>Dati della lastra</p>

      <div style={styles.card}>
        <label>Nome non funzionante *</label>
        <input
          value={nomeDefunto}
          onChange={(e) => setNomeDefunto(e.target.value)}
          placeholder="Es. Mario Rossi"
          style={styles.input}
        />

        <label>Numero defunti</label>
        <input
          type="number"
          min={1}
          value={numeroDefunti}
          onChange={(e) => setNumeroDefunti(Number(e.target.value))}
          style={styles.input}
        />

        <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="checkbox"
            checked={borchie}
            onChange={(e) => setBorchie(e.target.checked)}
          />
          Presenza borchie
        </label>

        <label>Larghezza (cm)</label>
        <input
          type="number"
          value={width}
          onChange={(e) => setWidth(Number(e.target.value))}
          style={styles.input}
        />

        <label>Altezza (cm)</label>
        <input
          type="number"
          value={height}
          onChange={(e) => setHeight(Number(e.target.value))}
          style={styles.input}
        />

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
    padding: 40,
    minHeight: '100vh',
    background: '#f7f7f7',
  },
  logo: { marginBottom: 16 },
  card: {
    background: 'white',
    padding: 32,
    borderRadius: 12,
    boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    width: 360,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  input: {
    padding: '10px 12px',
    border: '1px solid #ddd',
    borderRadius: 6,
    fontSize: 15,
  },
  button: {
    marginTop: 12,
    padding: '12px',
    background: '#333',
    color: 'white',
    border: 'none',
    borderRadius: 6,
    fontSize: 16,
    cursor: 'pointer',
  },
};