import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateMe } from '../api/auth';
import toast from 'react-hot-toast';
import { User, Mail, Phone, Shield, Calendar } from 'lucide-react';

const phoneRegex = /^\+\d{10,15}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (form.email && !emailRegex.test(form.email)) e.email = 'Invalid email format';
    if (form.phone && !phoneRegex.test(form.phone)) e.phone = 'Format: +77001234567';
    if (form.name && form.name.length > 100) e.name = 'Max 100 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {};
      if (form.name !== (user.name || '')) payload.name = form.name;
      if (form.email !== (user.email || '')) payload.email = form.email;
      if (form.phone !== (user.phone || '')) payload.phone = form.phone;

      if (Object.keys(payload).length === 0) {
        toast('No changes to save', { icon: 'ℹ️' });
        return;
      }
      const res = await updateMe(payload);
      setUser(res.data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dt) => {
    if (!dt) return '—';
    try { return new Date(dt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
    catch { return dt; }
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 28 }}>Profile</h1>

      {/* User info header */}
      <div className="card" style={{ marginBottom: 20, display: 'flex', gap: 16, alignItems: 'center' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%', flexShrink: 0,
          background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'Syne', fontSize: 22, fontWeight: 800, color: '#fff',
        }}>
          {(user?.name || user?.email || 'U')[0].toUpperCase()}
        </div>
        <div>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 18 }}>
            {user?.name || 'No name set'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text3)', fontSize: 13, marginTop: 2 }}>
            <Shield size={12} />
            <span style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            <span>·</span>
            <Calendar size={12} />
            <span>Since {formatDate(user?.created_at)}</span>
          </div>
        </div>
      </div>

      {/* Edit form */}
      <div className="card">
        <h2 style={{ fontFamily: 'Syne', fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Edit profile</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <User size={13} /> Name
            </label>
            <input value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              placeholder="Your name" maxLength={100} />
            {errors.name && <span className="form-error">{errors.name}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Mail size={13} /> Email
            </label>
            <input type="email" value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              placeholder="user@example.com" />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Phone size={13} /> Phone
            </label>
            <input value={form.phone}
              onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
              placeholder="+77001234567" />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving...</> : 'Save changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
