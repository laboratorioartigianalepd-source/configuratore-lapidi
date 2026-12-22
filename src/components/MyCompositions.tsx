import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

interface Props {
  onClose: () => void;
}

export default function MyCompositions({ onClose }: Props) {
  const [compositions, setCompositions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCompositions = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const q = query(
          collection(db, 'composizioni'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );

        const snapshot = await getDocs(q);
        const list = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
        setCompositions(list);
      } catch (err) {
        console.error('Errore caricamento composizioni', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCompositions();
  }, []);

  const loadComposition = (comp: any) => {
    // Ripristina dimensioni
    if (comp.dimensions) {
      useConfiguratorStore.setState({ dimensions: comp.dimensions });
    }

    // Ripristina materiale
    if (comp.material) {
      useConfiguratorStore.setState({ material: comp.material });
    }

    // Ripristina projectInfo
    useConfiguratorStore.setState({
      projectInfo: {
        nomeDefunto: comp.nomeDefunto || '',
        numeroDefunti: comp.numeroDefunti || 1,
        borchie: comp.borchie || false,
      },
    });

    // Ripristina oggetti
    useConfiguratorStore.setState({ objects: comp.objects || [] });

    // Vai all'editor
    useConfiguratorStore.setState({ step: 'editor' });

    onClose();
  };

  return (
    <div style={{ padding: 40, maxWidth: 800, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2>Le mie composizioni</h2>
        <button onClick={onClose}>Chiudi</button>
      </div>

      {loading && <p>Caricamento...</p>}

      {!loading && compositions.length === 0 && <p>Nessuna composizione salvata.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {compositions.map((comp) => (
          <div
            key={comp.id}
            style={{
              border: '1px solid #ddd',
              borderRadius: 8,
              padding: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'white',
            }}
          >
            <div>
              <strong>{comp.nomeDefunto || 'Senza nome'}</strong>
              <div style={{ fontSize: 13, color: '#666' }}>
                {comp.dimensions ? `${comp.dimensions.width} × ${comp.dimensions.height} cm` : ''}
                {comp.createdAt?.toDate && ` · ${comp.createdAt.toDate().toLocaleDateString()}`}
              </div>
            </div>
            <button onClick={() => loadComposition(comp)}>Apri</button>
          </div>
        ))}
      </div>
    </div>
  );
}