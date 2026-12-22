import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';
import { v4 as uuidv4 } from 'uuid';

interface Props {
  onClose: () => void;
}

const COLORS = [
  { name: 'Nero', value: '#1a1a1a' },
  { name: 'Oro', value: '#d4af37' },
  { name: 'Acquamarina', value: '#7fffd4' },
  { name: 'Rosso', value: '#c0392b' },
  { name: 'Argento', value: '#c0c0c0' },
  { name: 'Blu', value: '#2980b9' },
];

const FONTS = [
  { name: 'Calligrafico', value: '"Great Vibes", cursive' },
  { name: 'Classico', value: '"Playfair Display", serif' },
  { name: 'Elegante', value: '"Cinzel", serif' },
  { name: 'Semplice', value: 'Arial, sans-serif' },
];

export default function AddTextPanel({ onClose }: Props) {
  const addObject = useConfiguratorStore((state) => state.addObject);
  const [text, setText] = useState('');
  const [fontSizeCm, setFontSizeCm] = useState(2.5);
  const [color, setColor] = useState('#1a1a1a');
  const [fontFamily, setFontFamily] = useState(FONTS[0].value);

  const handleAdd = () => {
    if (!text.trim()) return;

    addObject({
      id: uuidv4(),
      type: 'text',
      text,
      x: 50,
      y: 50,
      scaleX: 1,
      scaleY: 1,
      rotation: 0,
      fontSizeCm,
      color,
      fontFamily,
    } as any);

    onClose();
  };

  return (
    <div style={overlay}>
      <div style={panel}>
        <h2>Aggiungi Testo</h2>
        <p style={{ fontSize: 13, color: '#666' }}>Premi Invio per andare a capo</p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          style={textarea}
          autoFocus
          placeholder="Scrivi qui..."
        />

        <label style={{ display: 'block', marginTop: 14, fontSize: 13 }}>Altezza lettera (cm)</label>
        <input
          type="number"
          value={fontSizeCm}
          onChange={(e) => setFontSizeCm(Number(e.target.value))}
          step="0.1"
          min="0.5"
          max="12"
          style={input}
        />

        <label style={{ display: 'block', marginTop: 14, fontSize: 13 }}>Font</label>
        <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} style={select}>
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>{f.name}</option>
          ))}
        </select>

        <label style={{ display: 'block', marginTop: 14, fontSize: 13 }}>Colore / Finitura</label>
        <select value={color} onChange={(e) => setColor(e.target.value)} style={select}>
          {COLORS.map((c) => (
            <option key={c.value} value={c.value}>{c.name}</option>
          ))}
        </select>

        <div style={{ marginTop: 20, textAlign: 'right' }}>
          <button onClick={onClose} style={btnCancel}>Annulla</button>
          <button onClick={handleAdd} style={btnAdd}>Aggiungi</button>
        </div>
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
};
const panel: React.CSSProperties = {
  background: 'white', padding: 24, borderRadius: 12, width: 420,
};
const textarea: React.CSSProperties = {
  width: '100%', padding: 10, fontSize: 16, border: '1px solid #ddd',
  borderRadius: 6, fontFamily: 'inherit', boxSizing: 'border-box',
};
const input: React.CSSProperties = {
  width: '100%', padding: 8, marginTop: 4, border: '1px solid #ddd', borderRadius: 6, boxSizing: 'border-box',
};
const select: React.CSSProperties = {
  width: '100%', padding: 8, marginTop: 4, border: '1px solid #ddd', borderRadius: 6, fontSize: 15, boxSizing: 'border-box',
};
const btnCancel: React.CSSProperties = {
  padding: '8px 16px', marginRight: 8, border: '1px solid #ccc', background: 'white', borderRadius: 6, cursor: 'pointer',
};
const btnAdd: React.CSSProperties = {
  padding: '8px 16px', background: '#333', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer',
};