import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getAdvert, getPaidServices, updateAdvertStatus, deleteAdvert } from '../api/adverts';
import { useAuth } from '../context/AuthContext';
import ImageCarousel from '../components/ImageCarousel';
import toast from 'react-hot-toast';
import { Calendar, Tag, User, Phone, Crown, Star, Edit, Trash2, Zap, ChevronRight } from 'lucide-react';

const STATUS_LABELS = {
  draft: 'Draft', moderation: 'Moderation', declined: 'Declined',
  published: 'Published', archived: 'Archived',
};

export default function AdvertDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [advert, setAdvert] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [phoneVisible, setPhoneVisible] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    Promise.all([
      getAdvert(id),
      user ? getPaidServices(id).catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
    ]).then(([a, s]) => {
      setAdvert(a.data);
      setServices(s.data || []);
    }).catch(() => navigate('/'))
      .finally(() => setLoading(false));
  }, [id, user]);

  const isAuthor = user && advert && user.id === advert.user_id?.id;
  const isModerator = user?.role === 'moderator';

  const changeStatus = async (status) => {
    setStatusLoading(true);
    try {
      const res = await updateAdvertStatus(id, status);
      setAdvert(res.data);
      toast.success(`Status changed to ${STATUS_LABELS[status]}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to change status');
    } finally {
      setStatusLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) { setDeleteConfirm(true); return; }
    try {
      await deleteAdvert(id);
      toast.success('Advert deleted');
      navigate('/my-adverts');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to delete');
    }
  };

  const maskPhone = (phone) => {
    if (!phone) return '—';
    return phone.slice(0, 4) + ' ••• ••••';
  };

  const formatDate = (dt) => {
    if (!dt) return '—';
    try { return new Date(dt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch { return dt; }
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!advert) return null;

  const topService = services.find(s => s.name === 'top');
  const vipService = services.find(s => s.name === 'vip');

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 20px' }}>
      {/* Back */}
      <Link to="/" style={{ color: 'var(--text2)', fontSize: 14, display: 'inline-flex', alignItems: 'center', gap: 4, marginBottom: 20 }}>
        ← Back to listings
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 28, alignItems: 'start' }}>
        {/* Left */}
        <div style={{ minWidth: 0 }}>
          <ImageCarousel photos={advert.photos || []} />

          <div className="card" style={{ marginTop: 20 }}>
            <h2 style={{ fontFamily: 'Syne', fontSize: 13, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>
              Description
            </h2>
            <p style={{ color: 'var(--text2)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{advert.text}</p>
          </div>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Main info card */}
          <div className="card">
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              <span className={`badge badge-${advert.status}`}>{STATUS_LABELS[advert.status]}</span>
              {topService && (
                <span className="badge" style={{ background: '#3a2a00', color: 'var(--warning)' }}>
                  <Crown size={11} /> TOP
                </span>
              )}
              {vipService && (
                <span className="badge" style={{ background: '#1e1238', color: 'var(--accent2)' }}>
                  <Star size={11} /> VIP
                </span>
              )}
            </div>

            <h1 style={{ fontFamily: 'Syne', fontSize: 'clamp(18px,3vw,24px)', fontWeight: 800, lineHeight: 1.3, marginBottom: 16 }}>
              {advert.title}
            </h1>

            <div style={{ fontSize: 32, fontFamily: 'Syne', fontWeight: 800, color: 'var(--accent2)', marginBottom: 20 }}>
              {advert.price?.toLocaleString()} ₸
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text2)', fontSize: 14 }}>
                <Tag size={15} style={{ color: 'var(--text3)' }} />
                <span>{advert.category_id?.name || '—'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text2)', fontSize: 14 }}>
                <User size={15} style={{ color: 'var(--text3)' }} />
                <span>{advert.user_id?.name || 'Anonymous'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text2)', fontSize: 14 }}>
                <Calendar size={15} style={{ color: 'var(--text3)' }} />
                <span>{advert.created_at}</span>
              </div>
            </div>

            {/* Phone */}
            <div style={{
              background: 'var(--surface2)', borderRadius: 'var(--radius-sm)',
              padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={16} style={{ color: 'var(--accent)' }} />
                <span style={{ fontFamily: 'Syne', fontWeight: 600, fontSize: 15 }}>
                  {phoneVisible
                    ? (advert.user_id?.phone || '—')
                    : maskPhone(advert.user_id?.phone)}
                </span>
              </div>
              {!phoneVisible && (
                <button className="btn btn-ghost btn-sm" onClick={() => {
                  if (!user) { toast.error('Please login to view phone number'); return; }
                  setPhoneVisible(true);
                }}>
                  Show
                </button>
              )}
            </div>
          </div>

          {/* Paid services card */}
          {user && isAuthor && (
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <h3 style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700 }}>Promotion</h3>
                <Link to={`/adverts/${id}/services`} className="btn btn-primary btn-sm">
                  <Zap size={13} /> Boost <ChevronRight size={13} />
                </Link>
              </div>

              {services.length === 0 ? (
                <p style={{ color: 'var(--text3)', fontSize: 13 }}>No active services. Boost your advert to get more views!</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {services.map((s, i) => (
                    <div key={i} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '8px 12px', background: 'var(--surface2)', borderRadius: 8,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {s.name === 'top' ? <Crown size={14} style={{ color: 'var(--warning)' }} /> : <Star size={14} style={{ color: 'var(--accent2)' }} />}
                        <span style={{ fontWeight: 600, textTransform: 'uppercase', fontSize: 13 }}>{s.name}</span>
                      </div>
                      <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                        until {formatDate(s.expired_at)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          {(isAuthor || isModerator) && (
            <div className="card">
              <h3 style={{ fontFamily: 'Syne', fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Actions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {/* Author actions */}
                {isAuthor && advert.status === 'draft' && (
                  <>
                    <Link to={`/adverts/${id}/edit`} className="btn btn-ghost">
                      <Edit size={15} /> Edit advert
                    </Link>
                    <button className="btn btn-success" onClick={() => changeStatus('moderation')} disabled={statusLoading}>
                      Send to moderation
                    </button>
                  </>
                )}
                {isAuthor && advert.status === 'published' && (
                  <button className="btn btn-ghost" onClick={() => changeStatus('archived')} disabled={statusLoading}>
                    Archive
                  </button>
                )}
                {(isAuthor && (advert.status === 'draft' || advert.status === 'archived')) && (
                  <button
                    className="btn btn-danger"
                    onClick={handleDelete}
                  >
                    <Trash2 size={15} />
                    {deleteConfirm ? 'Confirm delete?' : 'Delete advert'}
                  </button>
                )}
                {deleteConfirm && (
                  <button className="btn btn-ghost btn-sm" onClick={() => setDeleteConfirm(false)}>Cancel</button>
                )}

                {/* Moderator actions */}
                {isModerator && advert.status === 'moderation' && (
                  <>
                    <button className="btn btn-success" onClick={() => changeStatus('published')} disabled={statusLoading}>
                      Publish
                    </button>
                    <button className="btn btn-danger" onClick={() => changeStatus('declined')} disabled={statusLoading}>
                      Decline
                    </button>
                  </>
                )}
                {isModerator && advert.status === 'published' && (
                  <button className="btn btn-ghost" onClick={() => changeStatus('archived')} disabled={statusLoading}>
                    Archive
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Responsive */}
      <style>{`
        @media (max-width: 768px) {
          div[style*="grid-template-columns: 1fr 380px"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
