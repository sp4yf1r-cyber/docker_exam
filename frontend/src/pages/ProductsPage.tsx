import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getProducts, getCategories, Product, Category } from '../api/products';
import { useStore } from '../store/useStore';

const ProductsPage: React.FC = () => {
  const { t } = useTranslation();
  const { addToCart, user } = useStore();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [prRes, catRes] = await Promise.all([
        getProducts(search || undefined, categoryId || undefined),
        getCategories(),
      ]);
      setProducts(prRes.data);
      setCategories(catRes.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, [search, categoryId]);

  const handleAddToCart = (product: Product) => {
    addToCart({
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl,
    });
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <div className="container" style={{ padding: '24px 20px' }}>
      <h1 style={{ marginBottom: 20 }}>{t('products.title')}</h1>

      <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
        <input
          placeholder={t('products.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, marginBottom: 0 }}
        />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} style={{ width: 200, marginBottom: 0 }}>
          <option value="">{t('products.allCategories')}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>{t('common.loading')}</p>
      ) : products.length === 0 ? (
        <p>{t('products.noProducts')}</p>
      ) : (
        <div className="grid">
          {products.map((product) => (
            <div key={product.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  style={{ width: '100%', height: 180, objectFit: 'cover' }}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              )}
              <div style={{ padding: 16 }}>
                <Link to={`/products/${product.id}`}>
                  <h3 style={{ marginBottom: 8 }}>{product.name}</h3>
                </Link>
                {product.category && (
                  <span style={{ fontSize: 12, color: '#666', background: '#f0f0f0', padding: '2px 6px', borderRadius: 12 }}>
                    {product.category.name}
                  </span>
                )}
                <p style={{ fontSize: 18, fontWeight: 'bold', margin: '12px 0', color: '#007bff' }}>
                  ${Number(product.price).toFixed(2)}
                </p>
                <p style={{ fontSize: 12, color: '#888', marginBottom: 12 }}>
                  {t('products.stock')}: {product.stock}
                </p>
                {user?.role === 'customer' && (
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                  >
                    {addedId === product.id ? '✓ Added!' : t('products.addToCart')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
