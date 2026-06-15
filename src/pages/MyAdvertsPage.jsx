import { useEffect, useState } from 'react';
import { getUserAdverts } from '../api/adverts';
import AdvertCard from '../components/AdvertCard';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const STATUSES = ['draft', 'moderation', 'declined', 'published', 'archived'];
const LABELS = {
  draft: 'Drafts', moderation: 'Moderation', declined: 'Declined',
  published: 'Published', archived: 'Archived',
};

export default function MyAdvertsPage() {
  const [adverts, setAdverts] = useState([]);
  const [status, setStatus] = useState('published');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getUserAdverts({ status })
      .then(r => setAdverts(r.data))
      .catch(() => setAdverts([]))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800 }}>My Adverts</h1>
        <Link to="/create" className="btn btn-primary">
          <Plus size={16} /> New Advert
        </Link>
      </div>

      {/* Status tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setStatus(s)}
            className="btn btn-sm"
            style={{
              background: status === s ? 'var(--accent)' : 'var(--surface)',
              color: status === s ? '#fff' : 'var(--text2)',
              border: `1px solid ${status === s ? 'var(--accent)' : 'var(--border)'}`,
            }}>
            {LABELS[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : adverts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 8, color: 'var(--text)' }}>No {LABELS[status].toLowerCase()} adverts</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 20 }}>
            {status === 'draft' ? 'Create your first advert to get started.' : `You have no ${LABELS[status].toLowerCase()} adverts yet.`}
          </p>
          {status === 'draft' && (
            <Link to="/create" className="btn btn-primary"><Plus size={16} /> Create Advert</Link>
          )}
        </div>
      ) : (
        <div className="advert-grid">
          {adverts.map(a => <AdvertCard key={a.id} advert={a} showStatus />)}
        </div>
      )}
    </div>
  );
}
