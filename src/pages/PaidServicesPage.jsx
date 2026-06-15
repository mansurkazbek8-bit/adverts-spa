import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAdvert, getPaidServices, addPaidService } from '../api/adverts';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Crown, Star, Zap, Calendar, CheckCircle, ArrowLeft } from 'lucide-react';

const SERVICE_INFO = {
  top: {
    icon: <Crown size={28} />,
    color: '#fbbf24',
    bg: '#3a2a00',
    name: 'TOP',
    days: 3,
    desc: 'Your advert appears first in all search results, above VIP adverts. Multiple TOP adverts are sorted by activation time.',
    features: ['Position #1 in search', 'Placed above VIP adverts', 'Filters still apply', 'Sorted by activation time'],
  },
  vip: {
    icon: <Star size={28} />,
    color: '#c084fc',
    bg: '#1e1238',
    name: 'VIP',
    days: 7,
    desc: 'Your advert appears in the top 3 positions and bypasses text/price filters to reach more buyers.',
    features: ['Top 3 positions in search', 'Shown even if text filter doesn\'t match', 'Shown even if price is up to 100 over range', 'Active for 7 days'],
  },
};

function ServiceCard({ type, service, onBuy, buying }) {
  const info = SERVICE_INFO[type];
  const isActive = service && new Date(service.expired_at) > new Date();
  const isExpired = service && !isActive;

  const formatDate = (dt) => {
    if (!dt) return '';
    try { return new Date(dt).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return dt; }
  };

  return (
    <div style={{
      border: `2px solid ${isActive ? info.color : 'var(--border)'}`,
      borderRadius: 'var(--radius)',
      padding: 24,
      background: isActive ? info.bg : 'var(--surface)',
      transition: 'all 0.3s',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decorative glow */}
      {isActive && (
        <div style={{
          position: 'absolute', top: -40, right: -40, width: 100, height: 100,
          borderRadius: '50%', background: info.color, opacity: 0.08, filter: 'blur(20px)',
        }} />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
        <div style={{
          width: 56, height: 56, borderRadius: 14, flexShrink: 0,
          background: isActive ? info.color + '22' : 'var(--surface2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: info.color,
        }}>
          {info.icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h3 style={{ fontFamily: 'Syne', fontSize: 20, fontWeight: 800, color: info.color }}>
              {info.name}
            </h3>
            <span style={{ fontSize: 13, color: 'var(--text3)' }}>· {info.days} days</span>
          </div>
          <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.6 }}>{info.desc}</p>
        </div>
      </div>

      {/* Features */}
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 20 }}>
        {info.features.map((f, i) => (
          <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text2)' }}>
            <CheckCircle size={14} style={{ color: info.color, flexShrink: 0 }} />
            {f}
          </li>
        ))}
      </ul>

      {/* Status */}
      {isActive ? (
        <div style={{
          background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: '12px 16px',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <Calendar size={15} style={{ color: info.color }} />
          <div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Active until</div>
            <div style={{ fontSize: 14, fontWeight: 600, color: info.color }}>{formatDate(service.expired_at)}</div>
          </div>
        </div>
      ) : (
        <button
          className="btn btn-primary"
          onClick={() => onBuy(type)}
          disabled={buying === type}
          style={{ width: '100%', background: info.color, color: '#000' }}
        >
          {buying === type ? (
            <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Activating...</>
          ) : (
            <><Zap size={15} /> {isExpired ? `Renew ${info.name}` : `Activate ${info.name}`} ({info.days} days)</>
          )}
        </button>
      )}
    </div>
  );
}

export default function PaidServicesPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [advert, setAdvert] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);

  useEffect(() => {
    Promise.all([getAdvert(id), getPaidServices(id)])
      .then(([a, s]) => { setAdvert(a.data); setServices(s.data || []); })
      .catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!loading && advert && user && user.id !== advert.user_id?.id) {
      toast.error('Access denied');
      navigate(`/adverts/${id}`);
    }
  }, [loading, advert, user]);

  const handleBuy = async (type) => {
    setBuying(type);
    try {
      await addPaidService(id, type);
      const res = await getPaidServices(id);
      setServices(res.data);
      toast.success(`${SERVICE_INFO[type].name} service activated!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to activate service');
    } finally {
      setBuying(null);
    }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  const getService = (type) => services.find(s => s.name === type);

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 20px' }}>
      <Link to={`/adverts/${id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text2)', marginBottom: 24, fontSize: 14 }}>
        <ArrowLeft size={15} /> Back to advert
      </Link>

      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>
          Promote your advert
        </h1>
        <p style={{ color: 'var(--text2)' }}>
          Boost <strong style={{ color: 'var(--text)' }}>"{advert?.title}"</strong> to reach more buyers.
        </p>
      </div>

      {/* How it works */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '16px 20px', marginBottom: 24,
        display: 'flex', gap: 12, alignItems: 'flex-start',
      }}>
        <Zap size={18} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text)' }}>How promotion works:</strong> TOP places your advert at position #1 (above VIP).
          VIP puts your advert in the top 3 and bypasses search filters so more people see it.
          Services can be renewed after expiry.
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <ServiceCard type="top" service={getService('top')} onBuy={handleBuy} buying={buying} />
        <ServiceCard type="vip" service={getService('vip')} onBuy={handleBuy} buying={buying} />
      </div>

      <style>{`
        @media (max-width: 600px) {
          div[style*="grid-template-columns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
