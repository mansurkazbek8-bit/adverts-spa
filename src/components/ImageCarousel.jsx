import { useState } from 'react';
import { STORAGE_URL } from '../api/client';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ImageCarousel({ photos = [] }) {
  const [active, setActive] = useState(0);

  if (!photos.length) return (
    <div style={{
      height: 360, background: 'var(--surface2)', borderRadius: 'var(--radius)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--text3)', fontSize: 48,
    }}>🖼️</div>
  );

  const prev = () => setActive(i => (i - 1 + photos.length) % photos.length);
  const next = () => setActive(i => (i + 1) % photos.length);

  return (
    <div>
      {/* Main image */}
      <div style={{ position: 'relative', borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 12 }}>
        <img
          src={`${STORAGE_URL}/${photos[active]}`}
          alt={`Photo ${active + 1}`}
          style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block' }}
          onError={e => { e.target.src = ''; e.target.parentNode.style.background = 'var(--surface2)'; }}
        />
        {photos.length > 1 && (
          <>
            <button onClick={prev} style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(13,15,20,0.75)', border: 'none', borderRadius: 8,
              color: '#fff', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', backdropFilter: 'blur(4px)',
            }}>
              <ChevronLeft size={20} />
            </button>
            <button onClick={next} style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
              background: 'rgba(13,15,20,0.75)', border: 'none', borderRadius: 8,
              color: '#fff', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', backdropFilter: 'blur(4px)',
            }}>
              <ChevronRight size={20} />
            </button>
            <div style={{
              position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
              background: 'rgba(13,15,20,0.7)', borderRadius: 20, padding: '4px 12px',
              fontSize: 12, color: '#fff', backdropFilter: 'blur(4px)',
            }}>
              {active + 1} / {photos.length}
            </div>
          </>
        )}
      </div>

      {/* Thumbnails */}
      {photos.length > 1 && (
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
          {photos.map((p, i) => (
            <button key={i} onClick={() => setActive(i)} style={{
              flexShrink: 0, width: 72, height: 60,
              borderRadius: 8, overflow: 'hidden', padding: 0, border: 'none',
              outline: i === active ? '2px solid var(--accent)' : '2px solid transparent',
              cursor: 'pointer', transition: 'outline 0.15s',
            }}>
              <img src={`${STORAGE_URL}/${p}`} alt={`Thumb ${i + 1}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={e => { e.target.style.display = 'none'; }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
