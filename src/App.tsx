import { useConfiguratorStore } from './store/useConfiguratorStore';
import TypeSelector from './components/TypeSelector';
import DimensionStep from './components/DimensionStep';
import MaterialStep from './components/MaterialStep';
import Editor from './components/Editor';
import Login from './components/Login';
import { auth } from './firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';

export default function App() {
  const { step, setStep, reset } = useConfiguratorStore();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return <div style={{ padding: 40 }}>Caricamento...</div>;
  if (!user) return <Login />;

  return (
    <div>
      <div style={{ padding: '8px 16px', background: '#f8f8f8', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <img src="/logo.png" alt="Logo" style={{ height: 40 }} onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span style={{ fontSize: 13, color: '#666' }}>{user.email}</span>
          <button
            style={{ padding: '6px 12px', border: '1px solid #ddd', borderRadius: 6, background: 'white', cursor: 'pointer', fontSize: 12 }}
            onClick={() => auth.signOut()}
          >
            Esci
          </button>
        </div>
      </div>
      {step === 'tombType' && <TypeSelector />}
      {step === 'dimensions' && <DimensionStep />}
      {step === 'material' && <MaterialStep />}
      {step === 'editor' && <Editor />}
    </div>
  );
}