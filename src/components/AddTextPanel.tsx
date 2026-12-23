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

const FONT_RATIOS: Record<string, { nomi: number; date: number; dedica: number }> = {
  'AF-CAR1': { nomi: 40, date: 25, dedica: 30 },
  'AF-CAR2': { nomi: 40, date: 25, dedica: 20 },
  'AF-CAR3': { nomi: 40, date: 25, dedica: 30 },
  'AF-CAR4': { nomi: 40, date: 25, dedica: 30 },
  'AF-CAR5': { nomi: 40, date: 25, dedica: 30 },
  'AF-CAR6': { nomi: 40, date: 25, dedica: 20 },
  'AF-CAR7': { nomi: 65, date: 38, dedica: 48 },
  'AF-CAR8': { nomi: 58, date: 33, dedica: 45 },
  'AF-CAR9': { nomi: 65, date: 38, dedica: 48 },
  'AF-CAR10': { nomi: 53, date: 35, dedica: 40 },
  'AF-CAR11': { nomi: 65, date: 48, dedica: 48 },
  'AF-CAR12': { nomi: 65, date: 48, dedica: 48 },
  'AF-CAR13': { nomi: 52, date: 31, dedica: 38 },
  'AF-CAR14': { nomi: 55, date: 32, dedica: 40 },
  'AF-CAR15': { nomi: 60, date: 40, dedica: 45 },
  'AF-CAR16': { nomi: 40, date: 27, dedica: 30 },
  'AF-CAR17': { nomi: 65, date: 48, dedica: 48 },
  'AF-CAR18': { nomi: 40, date: 25, dedica: 30 },
};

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
  const [nome, setNome] = useState(editObject?.nome || '');
  const [date, setDate] = useState(editObject?.date || '');
  const [selectedFont, setSelectedFont] = useState(
    FONTS.find((f) => f.family === editObject?.fontFamily) || FONTS[0]
  );
  const [fontSizeCm, setFontSizeCm] = useState(editObject?.fontSizeCm || 2.5);
  const [color, setColor] = useState(editObject?.color || COLORS[0].value);
  const [align, setAlign] = useState<'left' | 'center' | 'right'>(editObject?.align || 'center');
  const [step, setStep] = useState<'select' | 'edit'>(editObject ? 'edit' : 'select');

  const selectedColorName = COLORS.find((c) => c.value === color)?.name || '';

  const ratio = FONT_RATIOS[selectedFont.family] || { nomi: 40, date: 25, dedica: 30 };
  const dateScale = ratio.date / ratio.nomi;
  const dateSizeCm = fontSizeCm * dateScale;

  const handleAdd = () => {
    if (!nome.trim() && !date.trim()) return;

    const data = {
      nome: nome.trim(),
      date: date.trim(),
      text: nome.trim() + (date.trim() ? '\n' + date.trim() : ''),
      fontSizeCm,
      dateSizeCm,
      fontFamily: selectedFont.family,
      color,
      align,
    };

    if (editObject) {
      updateObject(editObject.id, data);
    } else {
      addObject({
        id: crypto.randomUUID(),
        type: 'text',
        x: 5,
        y: 5,
        ...data,
      });
    }

    onClose();
  };

  const addSpecialChar = (char: string, target: 'nome' | 'date') => {
    if (target === 'nome') {
      setNome((prev: string) => prev + char);
    } else {
      setDate((prev: string) => prev + char);
    }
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
              padding: 24, 
              marginBottom: 20,
              textAlign: align,
              fontFamily: selectedFont.family,
              color: color,
            }}>
              <div style={{ fontSize: 48, lineHeight: 1.2 }}>{nome || 'Nome'}</div>
              {date && <div style={{ fontSize: 48 * dateScale, lineHeight: 1.2, marginTop: 4 }}>{date}</div>}
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontWeight: 600 }}>Nome</label>
                <p style={{ fontSize: 11, color: '#888', margin: '2px 0 6px' }}>
                  Un defunto alla volta. Dedica in nuovo testo.
                </p>
                <textarea
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Nome Cognome"
                  style={{ ...input, fontSize: 16, minHeight: 60, marginBottom: 0 }}
                  rows={2}
                />
              </div>
              <div style={{ width: 100 }}>
                <label style={{ fontWeight: 600, fontSize: 13 }}>Altezza (cm)</label>
                <input
                  type="number"
                  value={fontSizeCm}
                  onChange={(e) => setFontSizeCm(Number(e.target.value))}
                  step={0.5}
                  min={1}
                  style={{ ...input, marginTop: 22, marginBottom: 0 }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontWeight: 600 }}>Date</label>
                <textarea
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="01.01.1900 - 01.01.2000"
                  style={{ ...input, fontSize: 16, minHeight: 50, marginBottom: 0 }}
                  rows={2}
                />
              </div>
              <div style={{ width: 100 }}>
                <label style={{ fontWeight: 600, fontSize: 13 }}>Altezza (cm)</label>
                <input
                  type="text"
                  value={dateSizeCm.toFixed(1)}
                  readOnly
                  style={{ ...input, marginTop: 22, marginBottom: 0, background: '#f0f0f0' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: '#888' }}>Caratteri:</span>
              {SPECIAL_CHARS.map((c) => (
                <button
                  key={c}
                  onClick={() => addSpecialChar(c, 'nome')}
                  style={{
                    width: 28,
                    height: 28,
                    border: '1px solid #ddd',
                    borderRadius: 4,
                    background: 'white',
                    cursor: 'pointer',
                    fontSize: 14,
                  }}
                >
                  {c}
                </button>
              ))}
              
              <span style={{ marginLeft: 12, fontSize: 13, fontWeight: 600 }}>Allineamento:</span>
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

            <div style={{ marginBottom: 20 }}>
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