import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { logout } from '../api/auth';
import toast from 'react-hot-toast';
import { ShoppingBag, Plus, User, LogOut, LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    try { await logout(); } catch {}
    signOut();
    navigate('/');
    toast.success('You have been logged out');
    setOpen(false);
  };

  const navLinks = user
    ? [
        { to: '/my-adverts', label: 'My Adverts' },
        { to: '/profile', label: 'Profile' },
      ]
    : [];

  return (
    <nav style={{
      background: 'rgba(13,15,20,0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 20px',
        height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ShoppingBag size={16} color="#fff" />
          </div>
          <span style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 18 }}>
            Adverts
          </span>
        </Link>

        {/* Desktop nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} className="desktop-nav">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className="btn btn-ghost btn-sm"
              style={{ color: location.pathname === l.to ? 'var(--accent)' : undefined }}>
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/create" className="btn btn-primary btn-sm">
                <Plus size={15} /> New Advert
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm"><LogIn size={15} /> Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </div>

        {/* Mobile burger */}
        <button className="btn btn-ghost btn-sm mobile-burger" onClick={() => setOpen(o => !o)}
          style={{ display: 'none' }}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{
          background: 'var(--surface)', borderTop: '1px solid var(--border)',
          padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 8,
        }}>
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className="btn btn-ghost"
              onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
          {user ? (
            <>
              <Link to="/create" className="btn btn-primary" onClick={() => setOpen(false)}>
                <Plus size={15} /> New Advert
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost">
                <LogOut size={15} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setOpen(false)}>Register</Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 640px) {
          .desktop-nav { display: none !important; }
          .mobile-burger { display: flex !important; }
        }
      `}</style>
    </nav>
  );
}
