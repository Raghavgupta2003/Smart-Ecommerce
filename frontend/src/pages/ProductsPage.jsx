import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchProducts } from '../services/productService';
import { addItemToCart } from '../services/cartService';
import { useAuth } from '../hooks/useAuth';
import ImageLightbox from '../components/common/ImageLightbox';

const ProductsPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [addedProductId, setAddedProductId] = useState(null);
  const [preview, setPreview] = useState({ isOpen: false, imageUrl: '', altText: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [filters, setFilters] = useState({
    category: '',
    sortBy: 'newest',
    minPrice: '',
    maxPrice: '',
    search: '',
  });

  const [quantities, setQuantities] = useState({});

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '9');

    if (filters.category) params.set('category', filters.category);
    if (filters.sortBy) params.set('sortBy', filters.sortBy);
    if (filters.minPrice) params.set('minPrice', filters.minPrice);
    if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
    if (filters.search.trim()) params.set('search', filters.search.trim());

    return `?${params.toString()}`;
  }, [filters, page]);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setError('');
        const data = await fetchProducts(queryString);
        setProducts(data.data || []);
        setTotalPages(data.totalPages || 1);
      } catch (_error) {
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [queryString]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleQuantityChange = (productId, value) => {
    const parsed = Number(value);
    setQuantities((prev) => ({
      ...prev,
      [productId]: Number.isNaN(parsed) || parsed < 1 ? 1 : parsed,
    }));
  };

  const handleAddToCart = async (productId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setError('');
      const quantity = quantities[productId] || 1;
      await addItemToCart({ productId, quantity });
      setNotice('Item added to cart successfully. Check Cart page.');
      setAddedProductId(productId);
      setTimeout(() => setAddedProductId(null), 1500);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Unable to add item to cart.');
    }
  };

  const openPreview = (imageUrl, altText) => {
    setPreview({
      isOpen: true,
      imageUrl: imageUrl || '/product-placeholder.svg',
      altText: altText || 'Product image',
    });
  };

  const closePreview = () => {
    setPreview({ isOpen: false, imageUrl: '', altText: '' });
  };

  if (loading) return <p>Loading products...</p>;

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Products</h1>
        <p className="text-sm text-slate-600">Filter products and add items directly to cart.</p>
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-5">
        <input
          type="text"
          name="search"
          placeholder="Search by name"
          value={filters.search}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="">All Categories</option>
          <option value="grocery">Grocery</option>
          <option value="fashion">Fashion</option>
        </select>
        <input
          type="number"
          name="minPrice"
          placeholder="Min price"
          value={filters.minPrice}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
        <input
          type="number"
          name="maxPrice"
          placeholder="Max price"
          value={filters.maxPrice}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        />
        <select
          name="sortBy"
          value={filters.sortBy}
          onChange={handleFilterChange}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500"
        >
          <option value="newest">Newest</option>
          <option value="price_asc">Price Low to High</option>
          <option value="price_desc">Price High to Low</option>
          <option value="popularity_desc">Popularity</option>
          <option value="rating_desc">Rating</option>
          <option value="expiry_asc">Expiry (Nearest First)</option>
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && (
        <div className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <article key={product._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <button
              type="button"
              onClick={() => openPreview(product.imageUrl, product.name)}
              className="mb-3 block w-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
            >
              <img
                src={product.imageUrl || '/product-placeholder.svg'}
                alt={product.name}
                className="h-44 w-full object-cover"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/product-placeholder.svg';
                }}
              />
            </button>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{product.category}</p>
            <h2 className="mt-1 text-lg font-semibold text-slate-800">{product.name}</h2>
            <p className="mt-2 text-sm text-slate-600 line-clamp-2">{product.description}</p>
            <div className="mt-4 space-y-1 text-sm">
              <p className="font-medium text-slate-800">Price: ₹{product.pricing?.discountedPrice ?? product.price}</p>
              {product.pricing?.discountPercentage > 0 && (
                <p className="text-xs text-slate-500 line-through">Original: ₹{product.pricing?.originalPrice}</p>
              )}
              {product.pricing?.discountPercentage > 0 && (
                <p className="text-amber-700">
                  {product.pricing.discountPercentage}% off • {product.pricing.expiryBadge}
                </p>
              )}
              {product.pricing?.daysToExpiry !== null && (
                <p className="text-xs text-slate-500">Expires in {product.pricing.daysToExpiry} day(s)</p>
              )}
              <p className="text-slate-500">Stock: {product.stock}</p>
            </div>

            <div className="mt-4 flex items-center gap-2">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantities[product._id] || 1}
                onChange={(event) => handleQuantityChange(product._id, event.target.value)}
                className="w-20 rounded-md border border-slate-300 px-2 py-1 text-sm"
              />
              <button
                onClick={() => handleAddToCart(product._id)}
                disabled={product.stock <= 0}
                className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:bg-slate-300"
              >
                {product.stock <= 0
                  ? 'Out of stock'
                  : addedProductId === product._id
                    ? 'Added ✓'
                    : 'Add to Cart'}
              </button>
            </div>
          </article>
        ))}
      </div>

      {!products.length && <p className="text-sm text-slate-600">No products found for applied filters.</p>}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            disabled={page === 1}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={page === totalPages}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      <ImageLightbox
        isOpen={preview.isOpen}
        imageUrl={preview.imageUrl}
        altText={preview.altText}
        onClose={closePreview}
      />
    </section>
  );
};

export default ProductsPage;
