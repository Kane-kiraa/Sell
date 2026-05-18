import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api.js';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [search, setSearch]     = useState('');
  const [size, setSize]         = useState('');
  const [loading, setLoading]   = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products', { params: { search, size } });
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [search, size]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">All Products</h1>

      {/* Search & Filter */}
      <div className="flex gap-3 mb-8">
        <input
          className="border rounded-lg px-4 py-2 flex-1"
          placeholder="Search t-shirts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border rounded-lg px-4 py-2"
          value={size}
          onChange={e => setSize(e.target.value)}
        >
          <option value="">All Sizes</option>
          {['XS','S','M','L','XL','XXL'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {/* Products Grid */}
      {loading ? (
        <p className="text-center text-gray-400">Loading...</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <Link key={product.id} to={`/products/${product.id}`}
              className="bg-white rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden">
              <img
                src={product.image_url || 'https://placehold.co/300x300?text=T-Shirt'}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="font-semibold text-gray-800">{product.name}</h3>
                <p className="text-gray-500 mt-1">${product.price}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
