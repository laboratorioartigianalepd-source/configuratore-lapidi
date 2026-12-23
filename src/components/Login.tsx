import { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f5f5f5' }}>
      <div style={{ background: 'white', padding: 32, borderRadius: 12, width: 360, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
        <h2 style={{ marginTop: 0, textAlign: 'center' }}>{isRegister ? 'Registrati' : 'Accedi'}</h2>
        
        <p style={{ fontSize: 13, color: '#c00', textAlign: 'center', marginBottom: 16 }}>
          Per favore, disattiva il traduttore del browser
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: '100%', padding: 12, marginBottom: 12, border: '1px solid #ddd', borderRadius: 6, boxSizing: 'border-box' }}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ width: '100%', padding: 12, marginBottom: 16, border: '1px solid #ddd', borderRadius: 6, boxSizing: 'border-box' }}
            required
          />
          {error && <p style={{ color: 'red', fontSize: 13 }}>{error}</p>}
          <button type="submit" style={{ width: '100%', padding: 12, background: '#333', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
            {isRegister ? 'Registrati' : 'Accedi'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginTop: 16 }}>
          <button onClick={() => setIsRegister(!isRegister)} style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', textDecoration: 'underline' }}>
            {isRegister ? 'Hai già un account? Accedi' : 'Non hai un account? Registrati'}
          </button>
        </p>
      </div>
    </div>
  );
}