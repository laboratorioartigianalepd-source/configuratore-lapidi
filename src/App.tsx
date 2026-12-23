import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from './firebase';
import Login from './components/Login';
import Editor from './components/Editor';
import { useConfiguratorStore } from './store/useConfiguratorStore';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const step = useConfiguratorStore((s) => s.step);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Caricamento...</div>;
  }

  if (!user) {
    return <Login />;
  }

  if (step === 'editor') {
    return <Editor />;
  }

  return <div style={{ padding: 40, textAlign: 'center' }}>Seleziona le dimensioni per iniziare</div>;
}