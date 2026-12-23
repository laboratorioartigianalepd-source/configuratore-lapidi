import { useState } from 'react';
import { useConfiguratorStore } from '../store/useConfiguratorStore';

const FONTS = [
  { code: 'AF-CAR1', family: 'AF-CAR1', file: 'AF-CAR1', ext: 'ttf' },
  { code: 'AF-CAR2', family: 'AF-CAR2', file: 'AF-CAR2', ext: 'otf' },
  { code: 'AF-CAR3', family: 'AF-CAR3', file: 'AF-CAR3', ext: 'ttf' },
  { code: 'AF-CAR4', family: 'AF-CAR4', file: 'AF-CAR4', ext: 'ttf' },
  { code: 'AF-CAR5', family: 'AF-CAR5', file: 'AF-CAR5', ext: 'otf' },
  { code: 'AF-CAR6', family: 'AF-CAR6', file: 'AF-CAR6', ext: 'ttf' },
  { code: 'AF-CAR7', family: 'AF-CAR7', file: 'AF-CAR7', ext: 'ttf' },
  { code: 'AF-CAR8', family: 'AF-CAR8', file: 'AF-CAR8', ext: 'ttf' },
  { code: 'AF-CAR9', family: 'AF-CAR9', file: 'AF-CAR9', ext: 'otf' },
  { code: 'AF-CAR10', family: 'AF-CAR10', file: 'AF-CAR10', ext: 'ttf' },
  { code: 'AF-CAR11', family: 'AF-CAR11', file: 'AF-CAR11', ext: 'ttf' },
  { code: 'AF-CAR12', family: 'AF-CAR12', file: 'AF-CAR12', ext: 'ttf' },
  { code: 'AF-CAR13', family: 'AF-CAR13', file: 'AF-CAR13', ext: 'ttf' },
  { code: 'AF-CAR14', family: 'AF-CAR14', file: 'AF-CAR14', ext: 'ttf' },
  { code: 'AF-CAR15', family: 'AF-CAR15', file: 'AF-CAR15', ext: 'ttf' },
  { code: 'AF-CAR16', family: 'AF-CAR16', file: 'AF-CAR16', ext: 'ttf' },
  { code: 'AF-CAR17', family: 'AF-CAR17', file: 'AF-CAR17', ext: 'ttf' },
  { code: 'AF-CAR18', family: 'AF-CAR18', file: 'AF-CAR18', ext: 'ttf' },
];

const COLORS = [
  { name: 'Oro', value: '#C9A227' },
  { name: 'Argento', value: '#C0C0C0' },
  { name: 'Bronzo', value: '#8B6914' },
  { name: 'Marrone cioccolato', value: '#5C4033' },
  { name: 'Marrone legno', value: '#6B4423' },
  { name: 'Rosso scuro', value: '#8B0000' },
  { name: 'Rosso medio', value: '#CC0000' },
  { name: 'Arancio', value: '#FF6600' },
  { name: 'Giallo', value: '#FFD700' },
  { name: 'Verde scuro', value: '#006400' },
  { name: 'Verde medio', value: '#228B22' },
  { name: 'Nero', value: '#1A1A1A' },
  { name: 'Grigio scuro', value: '#555555' },
  { name: 'Perla', value: '#F5F0E6' },
  { name: 'Bianco', value: '#FFFFFF' },
  { name: 'Rosa antico', value: '#E8B4B8' },
  { name: 'Rosa carne', value: '#F5C6CB' },
  { name: 'Rosa brillante', value: '#FF69B4' },
  { name: 'Magenta', value: '#C71585' },
  { name: 'Violetto', value: '#6B3FA0' },
  { name: 'Azzurro', value: '#1E90FF' },
  { name: 'Blu brillante', value: '#0047AB' },
  { name: 'Blu scuro', value: '#1A365D' },
];

const SPECIAL_CHARS = ['★', '•', 'α', 'Ω', '†', '✝', '♥', '♦'];

interface Props {
  onClose: () => void;
  editObject?: any;
}

export default function AddTextPanel({ onClose, editObject }: Props) {
  const addObject = useConfiguratorStore((s) => s.addObject);
  const updateObject = useConfiguratorStore((s) => s.updateObject);
  const [text, setText] = useState(editObject?.text || '');
  const [selectedFont, setSelectedFont] = useState(
    FONTS.find((f) => f.family === editObject?.fontFamily) || FONTS[0]
  );
  const [fontSizeCm, setFontSizeCm] = useState(editObject?.fontSizeCm || 2.5);
  const [color, setColor] = useState(editObject?.color || COLORS[0].value);
  const [align, setAlign] = useState<'left' | 'center' | 'right'>(editObject?.align || 'center');
  const [step, setStep] = useState<'select' | 'edit'>(editObject ? 'edit' : 'select');

  const selectedColorName = COLORS.find((c) => c.value === color)?.name || '';

  const previewText = text.split('\n').slice(0, 2).join('\n') || 'Anteprima';

  const handleAdd = () => {
    if (!text.trim()) return;

    if (editObject) {
      updateObject(editObject.id, {
        text: text.trim(),
        fontSizeCm,
        fontFamily: selectedFont.family,
        color,
        align,
      });
    } else {
      addObject({
        id: crypto.randomUUID(),
        type: 'text',
        text: text.trim(),
        x: 5,
        y: 5,
        fontSizeCm,
        fontFamily: selectedFont.family,
        color,
        align,
      });
    }

    onClose();
  };

const addSpecialChar = (char: string) => {
  setText((prev: string) => prev + char);
  };

  const fontFaces = FONTS.map(
    (f) => `@font-face { font-family: '${f.family}'; src: url('/fonts/${f.file}.${f.ext}') format('${f.ext === 'otf' ? 'opentype' : 'truetype'}'); }`
  ).join('\n');

  return (
    <div style={overlay}>
      <style>{fontFaces}</style>
      <div style={panel}>
        {step === 'select' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 style={{ margin: 0 }}>Scegli font</h2>
              <button style={btnSmall} onClick={onClose}>✕</button>
            </div>
            <div style={fontGrid}>
              {FONTS.map((f) => (
                <div
                  key={f.code}
                  onClick={() => {
                    setSelectedFont(f);
                    setStep('edit');
                  }}
                  style={{
                    ...fontCard,
                    border: selectedFont.code === f.code ? '3px solid #8B6914' : '1px solid #eee',
                  }}
                >
                  <div style={{ fontFamily: f.family, fontSize: 64, color: '#8B6914', lineHeight: 1 }}>B</div>
                  <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>{f.code}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {step === 'edit' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <button style={btnSmall} onClick={() => setStep('select')}>←</button>
              <span style={{ fontWeight: 600, fontSize: 18 }}>{selectedFont.code}</span>
              <button style={btnSmall} onClick={onClose}>✕</button>
            </div>

            <div style={{ 
              background: '#f8f8f8', 
              borderRadius: 12, 
              padding: 32, 
              marginBottom: 20,
              textAlign: align,
              fontFamily: selectedFont.family,
              fontSize: 56,
              color: color,
              minHeight: 100,
              maxHeight: 140,
              overflow: 'hidden',
              whiteSpace: 'pre-line',
              lineHeight: 1.2,
            }}>
              {previewText}
            </div>

            <label style={{ fontWeight: 600 }}>Testo</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Inserisci il testo"
              style={{ ...input, fontSize: 18, minHeight: 100 }}
              rows={4}
            />

            <label style={{ fontSize: 12, color: '#888' }}>Caratteri speciali</label>
            <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              {SPECIAL_CHARS.map((c) => (
                <button
                  key={c}
                  onClick={() => addSpecialChar(c)}
                  style={{
                    width: 32,
                    height: 32,
                    border: '1px solid #ddd',
                    borderRadius: 4,
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: 16,
                  }}
                >
                  {c}
                </button>
              ))}
              
              <span style={{ marginLeft: 16, fontSize: 13, fontWeight: 600 }}>Allineamento:</span>
              <button
                onClick={() => setAlign('left')}
                style={{ ...alignBtn, background: align === 'left' ? '#333' : 'white', color: align === 'left' ? 'white' : '#333' }}
              >
                Sinistra
              </button>
              <button
                onClick={() => setAlign('center')}
                style={{ ...alignBtn, background: align === 'center' ? '#333' : 'white', color: align === 'center' ? 'white' : '#333' }}
              >
                Centro
              </button>
              <button
                onClick={() => setAlign('right')}
                style={{ ...alignBtn, background: align === 'right' ? '#333' : 'white', color: align === 'right' ? 'white' : '#333' }}
              >
                Destra
              </button>
            </div>

            <div style={{ display: 'flex', gap: 40, marginBottom: 20 }}>
              <div>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>Altezza (cm)</label>
                <input
                  type="number"
                  value={fontSizeCm}
                  onChange={(e) => setFontSizeCm(Number(e.target.value))}
                  step={0.5}
                  min={1}
                  style={{ ...input, width: 100, marginBottom: 0 }}
                />
              </div>

              <div style={{ flex: 1 }}>
                <label style={{ fontWeight: 600, display: 'block', marginBottom: 8 }}>
                  Colore: <span style={{ fontWeight: 400, color: '#666' }}>{selectedColorName}</span>
                </label>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {COLORS.map((c) => (
                    <div
                      key={c.value}
                      onClick={() => setColor(c.value)}
                      style={{
                        width: 28,
                        height: 28,
                        background: c.value,
                        borderRadius: 4,
                        cursor: 'pointer',
                        border: color === c.value ? '3px solid #333' : '1px solid #ccc',
                      }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            </div>

            <button style={{ ...btn, background: '#333', color: 'white', fontSize: 16, padding: 14 }} onClick={handleAdd}>
              {editObject ? 'Aggiorna' : 'Inserisci'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

const overlay: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const panel: React.CSSProperties = {
  backgroundImage: 'url(/accessori/carrara.jpg)',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  padding: 32,
  borderRadius: 16,
  width: '90vw',
  maxWidth: 900,
  maxHeight: '90vh',
  overflow: 'auto',
  boxShadow: '0 8px 40px rgba(0,0,0,0.15)',
};

const fontGrid: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(6, 1fr)',
  gap: 16,
};

const fontCard: React.CSSProperties = {
  borderRadius: 12,
  padding: 16,
  textAlign: 'center',
  cursor: 'pointer',
  background: 'rgba(255,255,255,0.85)',
};

const input: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '1px solid #ddd',
  borderRadius: 8,
  marginBottom: 16,
  boxSizing: 'border-box',
  fontSize: 15,
  background: 'rgba(255,255,255,0.9)',
};

const btn: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: 'none',
  borderRadius: 8,
  background: '#333',
  color: 'white',
  cursor: 'pointer',
  fontSize: 15,
};

const btnSmall: React.CSSProperties = {
  padding: '6px 14px',
  border: '1px solid #ddd',
  borderRadius: 6,
  background: 'white',
  cursor: 'pointer',
  fontSize: 16,
};

const alignBtn: React.CSSProperties = {
  padding: '6px 12px',
  border: '1px solid #ddd',
  borderRadius: 4,
  cursor: 'pointer',
  fontSize: 13,
};