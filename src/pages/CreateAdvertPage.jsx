import { useNavigate } from 'react-router-dom';
import { createAdvert } from '../api/adverts';
import AdvertForm from '../components/AdvertForm';
import toast from 'react-hot-toast';
import { useState } from 'react';
import client from '../api/client';

export default function CreateAdvertPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const res = await client.post('/adverts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Advert created! It is now in draft status.');
      navigate(`/adverts/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create advert');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Create advert</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 28 }}>
        Your advert will be saved as a draft. You can then send it to moderation.
      </p>
      <div className="card">
        <AdvertForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
