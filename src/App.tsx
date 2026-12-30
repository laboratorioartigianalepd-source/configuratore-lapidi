import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import { useConfiguratorStore } from './store/useConfiguratorStore';
import { initUserIfNeeded } from './hooks/useUserLimits';
import TypeSelector from './components/TypeSelector';
import DimensionsStep from './components/DimensionsStep';
import TombModelStep from './components/TombModelStep';
import MaterialStep from './components/MaterialStep';
import Editor from './components/Editor';
import Login from './components/Login';

export default function App() {
  const { step } = useConfiguratorStore();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await initUserIfNeeded();
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p>Caricamento...</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div>
      {step === 'tombType' && <TypeSelector />}
      {step === 'dimensions' && <DimensionsStep />}
      {step === 'tombModel' && <TombModelStep />}
      {step === 'material' && <MaterialStep />}
      {step === 'editor' && <Editor />}
    </div>
  );
}