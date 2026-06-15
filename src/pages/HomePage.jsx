import { useState, useEffect, useCallback } from 'react';
import { getAdverts, getCategories } from '../api/adverts';
import AdvertCard from '../components/AdvertCard';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function HomePage() {
  const [adverts, setAdverts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [filters, setFilters] = useState({
    query: '', category_id: '', price_from: '', price_to: '',
    sort_by: 'date', sort: 'desc',
  });
  const [applied, setApplied] = useState({ ...filters });

  useEffect(() => {
    getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, per_page: 12, ...applied };
      Object.keys(params).forEach(k => !params[k] && delete params[k]);
      const res = await getAdverts(params);
      setAdverts(res.data);
      setHasMore(res.data.length === 12);
    } catch {
      setAdverts([]);
    } finally {
      setLoading(false);
    }
  }, [page, applied]);

  useEffect(() => { load(); }, [load]);

  const applyFilters = () => { setApplied({ ...filters }); setPage(1); };
  const clearFilters = () => {
    const def = { query: '', category_id: '', price_from: '', price_to: '', sort_by: 'date', sort: 'desc' };
    setFilters(def); setApplied(def); setPage(1);
  };

  const hasActiveFilter = applied.query || applied.category_id || applied.price_from || applied.price_to;

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 20px' }}>
      {/* Hero */}
      <div style={{ marginBottom: 40, textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'Syne', fontSize: 'clamp(28px,5vw,48px)', fontWeight: 800, marginBottom: 12 }}>
          Find{' '}
          <span style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent2))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            collectibles
          </span>
          {' '}you'll love
        </h1>
        <p style={{ color: 'var(--text2)', fontSize: 16 }}>
          LEGO, board games, figures, comics and more — all in one place
        </p>
      </div>

      {/* Filters */}
      <div style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius)', padding: '20px', marginBottom: 28,
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: 12, marginBottom: 12 }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text3)' }} />
            <input value={filters.query} onChange={e => setFilters(f => ({ ...f, query: e.target.value }))}
              placeholder="Search by keyword..." style={{ paddingLeft: 36 }}
              onKeyDown={e => e.key === 'Enter' && applyFilters()} />
          </div>

          <select value={filters.category_id} onChange={e => setFilters(f => ({ ...f, category_id: e.target.value }))}>
            <option value="">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <input type="number" placeholder="Price from" value={filters.price_from}
            onChange={e => setFilters(f => ({ ...f, price_from: e.target.value }))} min="0" />
          <input type="number" placeholder="Price to" value={filters.price_to}
            onChange={e => setFilters(f => ({ ...f, price_to: e.target.value }))} min="0" />

          <select value={`${filters.sort_by}-${filters.sort}`}
            onChange={e => {
              const [sort_by, sort] = e.target.value.split('-');
              setFilters(f => ({ ...f, sort_by, sort }));
            }}>
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
          </select>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn btn-primary btn-sm" onClick={applyFilters}>
            <SlidersHorizontal size={14} /> Apply filters
          </button>
          {hasActiveFilter && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <X size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : adverts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text2)' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
          <h3 style={{ fontFamily: 'Syne', marginBottom: 8 }}>No adverts found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <div className="advert-grid">
            {adverts.map(a => <AdvertCard key={a.id} advert={a} />)}
          </div>

          {/* Pagination */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 32 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft size={16} /> Prev
            </button>
            <span style={{ padding: '6px 14px', background: 'var(--surface2)', borderRadius: 8, fontSize: 14, color: 'var(--text2)' }}>
              Page {page}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => p + 1)} disabled={!hasMore}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
