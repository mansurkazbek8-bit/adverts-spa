import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAdvert } from '../api/adverts';
import AdvertForm from '../components/AdvertForm';
import toast from 'react-hot-toast';
import client from '../api/client';

export default function EditAdvertPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [advert, setAdvert] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    getAdvert(id)
      .then(r => {
        if (r.data.status !== 'draft') {
          toast.error('Only draft adverts can be edited');
          navigate(`/adverts/${id}`);
        } else {
          setAdvert(r.data);
        }
      })
      .catch(() => navigate('/'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      // For edit, send JSON (no new photos required)
      const payload = {
        title: formData.get('title'),
        text: formData.get('text'),
        price: Number(formData.get('price')),
        category_id: Number(formData.get('category_id')),
      };
      await client.patch(`/adverts/${id}`, payload);
      toast.success('Advert updated!');
      navigate(`/adverts/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update advert');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 20px' }}>
      <h1 style={{ fontFamily: 'Syne', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Edit advert</h1>
      <p style={{ color: 'var(--text2)', marginBottom: 28 }}>Editing is only available for drafts.</p>
      <div className="card">
        <AdvertForm initialValues={advert} onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
