import { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { useConfiguratorStore } from './store/useConfiguratorStore';
import Login from './components/Login';
import DimensionStep from './components/DimensionStep';
import MaterialStep from './components/MaterialStep';
import Editor from './components/Editor';
import MyCompositions from './components/MyCompositions';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showMyCompositions, setShowMyCompositions] = useState(false);
  const step = useConfiguratorStore((state) => state.step);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = () => {
    signOut(auth);
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Caricamento...</div>;
  }

  if (!user) {
    return <Login onLogin={() => {}} />;
  }

  return (
    <div>
      <div style={{ padding: '8px 16px', background: '#333', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>Ciao, {user.email}</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={() => setShowMyCompositions(true)}
            style={{ padding: '4px 12px', background: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            Le mie composizioni
          </button>
          <button
            onClick={handleLogout}
            style={{ padding: '4px 12px', background: 'white', border: 'none', borderRadius: 4, cursor: 'pointer' }}
          >
            Esci
          </button>
        </div>
      </div>

      {showMyCompositions ? (
        <MyCompositions onClose={() => setShowMyCompositions(false)} />
      ) : (
        <>
          {step === 'dimensions' && <DimensionStep />}
          {step === 'material' && <MaterialStep />}
          {step === 'editor' && <Editor />}
        </>
      )}
    </div>
  );
}

export default App;