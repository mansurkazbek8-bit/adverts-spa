import { Link } from 'react-router-dom';
import { STORAGE_URL } from '../api/client';
import { Tag, Calendar, ArrowRight, Crown, Star } from 'lucide-react';

const STATUS_LABELS = {
  draft: 'Draft', moderation: 'Moderation', declined: 'Declined',
  published: 'Published', archived: 'Archived',
};

export default function AdvertCard({ advert, showStatus = false }) {
  const photo = advert.photos?.[0];
  const imgSrc = photo ? `${STORAGE_URL}/${photo}` : null;

  const hasTop = advert.paid_services?.some(s => s.name === 'top');
  const hasVip = advert.paid_services?.some(s => s.name === 'vip');

  return (
    <Link to={`/adverts/${advert.id}`} style={{ display: 'block' }}>
      <div style={{
        background: 'var(--surface)',
        border: `1px solid ${hasTop ? 'var(--warning)' : hasVip ? 'var(--accent)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)',
        overflow: 'hidden',
        transition: 'transform 0.2s, box-shadow 0.2s',
        height: '100%',
      }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-3px)';
          e.currentTarget.style.boxShadow = '0 8px 30px rgba(124,92,252,0.15)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = '';
          e.currentTarget.style.boxShadow = '';
        }}
      >
        {/* Image */}
        <div style={{
          height: 180, background: 'var(--surface2)',
          position: 'relative', overflow: 'hidden',
        }}>
          {imgSrc ? (
            <img src={imgSrc} alt={advert.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={e => { e.target.style.display = 'none'; }} />
          ) : (
            <div style={{
              height: '100%', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'var(--text3)', fontSize: 36,
            }}>🖼️</div>
          )}
          {(hasTop || hasVip) && (
            <div style={{
              position: 'absolute', top: 8, left: 8,
              background: hasTop ? 'var(--warning)' : 'var(--accent)',
              color: '#000', borderRadius: 6, padding: '2px 8px',
              fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4,
            }}>
              {hasTop ? <><Crown size={11} /> TOP</> : <><Star size={11} /> VIP</>}
            </div>
          )}
          {showStatus && (
            <div style={{ position: 'absolute', top: 8, right: 8 }}>
              <span className={`badge badge-${advert.status}`}>
                {STATUS_LABELS[advert.status]}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '16px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            marginBottom: 8, color: 'var(--text3)', fontSize: 12,
          }}>
            <Tag size={12} />
            <span>{advert.category_id?.name || '—'}</span>
          </div>

          <h3 style={{
            fontFamily: 'Syne', fontSize: 15, fontWeight: 700,
            marginBottom: 6, lineHeight: 1.3,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>{advert.title}</h3>

          <p style={{
            color: 'var(--text2)', fontSize: 13, lineHeight: 1.5,
            display: '-webkit-box', WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 12,
          }}>{advert.text}</p>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{
              fontFamily: 'Syne', fontSize: 18, fontWeight: 700,
              color: 'var(--accent2)',
            }}>
              {advert.price?.toLocaleString()} ₸
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--text3)', fontSize: 12 }}>
              <Calendar size={12} />
              <span>{advert.created_at}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
