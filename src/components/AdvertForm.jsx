import { useState, useEffect } from 'react';
import { getCategories } from '../api/adverts';
import { Upload, X } from 'lucide-react';

export default function AdvertForm({ initialValues = {}, onSubmit, loading }) {
  const [form, setForm] = useState({
    title: initialValues.title || '',
    text: initialValues.text || '',
    price: initialValues.price || '',
    category_id: initialValues.category_id?.id || initialValues.category_id || '',
    photos: [],
  });
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    getCategories().then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required';
    else if (form.title.length > 200) e.title = 'Max 200 characters';
    if (!form.text.trim()) e.text = 'Description is required';
    else if (form.text.length > 1000) e.text = 'Max 1000 characters';
    if (!form.price) e.price = 'Price is required';
    else if (isNaN(form.price) || +form.price < 0) e.price = 'Must be a positive number';
    if (!form.category_id) e.category_id = 'Category is required';
    if (!initialValues.id && form.photos.length === 0) e.photos = 'At least one photo is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleFile = (e) => {
    const files = Array.from(e.target.files);
    setForm(f => ({ ...f, photos: [...f.photos, ...files] }));
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setPreviews(p => [...p, ...newPreviews]);
  };

  const removePhoto = (i) => {
    setForm(f => ({ ...f, photos: f.photos.filter((_, idx) => idx !== i) }));
    setPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    if (!validate()) return;

    const data = new FormData();
    data.append('title', form.title);
    data.append('text', form.text);
    data.append('price', form.price);
    data.append('category_id', form.category_id);
    form.photos.forEach(p => data.append('photos[]', p));

    onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
          placeholder="E.g. Original LEGO Set – Complete, Great Condition!" maxLength={200} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {errors.title && <span className="form-error">{errors.title}</span>}
          <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto' }}>{form.title.length}/200</span>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Description *</label>
        <textarea value={form.text}
          onChange={e => setForm(f => ({ ...f, text: e.target.value }))}
          placeholder="Describe your item in detail..." maxLength={1000}
          rows={5} style={{ resize: 'vertical' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {errors.text && <span className="form-error">{errors.text}</span>}
          <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 'auto' }}>{form.text.length}/1000</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="form-group">
          <label className="form-label">Price (₸) *</label>
          <input type="number" value={form.price}
            onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
            placeholder="1000" min="0" />
          {errors.price && <span className="form-error">{errors.price}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Category *</label>
          <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {errors.category_id && <span className="form-error">{errors.category_id}</span>}
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Photos {!initialValues.id && '*'}</label>
        <label style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 8, border: '2px dashed var(--border)', borderRadius: 'var(--radius)', padding: '24px',
          cursor: 'pointer', transition: 'border-color 0.2s',
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
          <Upload size={24} style={{ color: 'var(--text3)' }} />
          <span style={{ color: 'var(--text2)', fontSize: 14 }}>Click to upload photos</span>
          <span style={{ color: 'var(--text3)', fontSize: 12 }}>JPG, PNG, WebP</span>
          <input type="file" multiple accept="image/*" onChange={handleFile} style={{ display: 'none' }} />
        </label>
        {errors.photos && <span className="form-error">{errors.photos}</span>}

        {previews.length > 0 && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            {previews.map((p, i) => (
              <div key={i} style={{ position: 'relative', width: 80, height: 80 }}>
                <img src={p} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                <button type="button" onClick={() => removePhoto(i)} style={{
                  position: 'absolute', top: -6, right: -6, width: 20, height: 20,
                  borderRadius: '50%', background: 'var(--danger)', border: 'none',
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', fontSize: 10,
                }}>
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> Saving...</> : (initialValues.id ? 'Save changes' : 'Create advert')}
      </button>
    </form>
  );
}
