import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getProduct, Product } from '../api/products';
import { useStore } from '../store/useStore';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { addToCart, user } = useStore();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (id) {
      getProduct(id)
        .then((r) => setProduct(r.data))
        .catch(() => navigate('/products'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({ productId: product.id, productName: product.name, price: product.price, quantity: 1, imageUrl: product.imageUrl });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) return <div className="container" style={{ padding: 24 }}>{t('common.loading')}</div>;
  if (!product) return null;

  return (
    <div className="container" style={{ padding: 24 }}>
      <button onClick={() => navigate('/products')} className="btn btn-secondary" style={{ marginBottom: 20 }}>
        ← {t('nav.products')}
      </button>
      <div className="card" style={{ display: 'flex', gap: 32, padding: 32 }}>
        {product.imageUrl && (
          <img
            src={product.imageUrl}
            alt={product.name}
            style={{ width: 320, height: 320, objectFit: 'cover', borderRadius: 8 }}
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        )}
        <div style={{ flex: 1 }}>
          <h1 style={{ marginBottom: 12 }}>{product.name}</h1>
          {product.category && (
            <span style={{ fontSize: 14, color: '#666', background: '#f0f0f0', padding: '4px 10px', borderRadius: 12 }}>
              {product.category.name}
            </span>
          )}
          <p style={{ fontSize: 24, fontWeight: 'bold', color: '#007bff', margin: '20px 0' }}>
            ${Number(product.price).toFixed(2)}
          </p>
          <p style={{ color: '#555', marginBottom: 20, lineHeight: 1.6 }}>{product.description}</p>
          <p style={{ color: '#888', marginBottom: 20 }}>{t('products.stock')}: {product.stock}</p>
          {user?.role === 'customer' && (
            <button
              className="btn btn-primary"
              style={{ padding: '12px 32px', fontSize: 16 }}
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {added ? '✓ Added to Cart!' : t('products.addToCart')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
