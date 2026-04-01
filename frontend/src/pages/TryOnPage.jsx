import { useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../services/productService';
import ImageLightbox from '../components/common/ImageLightbox';
import {
  fetchMyTryOnResults,
  generateTryOnPreview,
  saveTryOnResult,
  uploadTryOnImage,
} from '../services/tryOnService';

const TryOnPage = () => {
  const [fashionProducts, setFashionProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState('');
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [lightbox, setLightbox] = useState({ isOpen: false, imageUrl: '', altText: '' });

  const selectedProduct = useMemo(
    () => fashionProducts.find((product) => product._id === selectedProductId),
    [fashionProducts, selectedProductId]
  );

  useEffect(() => {
    const initialize = async () => {
      try {
        setError('');
        const [productsData, historyData] = await Promise.all([
          fetchProducts('?category=fashion&limit=60&sortBy=newest'),
          fetchMyTryOnResults(),
        ]);

        const products = productsData?.data || [];
        setFashionProducts(products);

        if (products.length > 0) {
          setSelectedProductId(products[0]._id);
        }

        setHistory(historyData?.data || []);
      } catch (requestError) {
        setError(requestError?.response?.data?.message || 'Failed to load try-on module data.');
      } finally {
        setLoading(false);
      }
    };

    initialize();
  }, []);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const handleFileSelection = (event) => {
    const file = event.target.files?.[0] || null;
    setSelectedFile(file);
    setPreview(null);
    setUploadedImageUrl('');
    setUploadProgress(0);

    if (localPreviewUrl) {
      URL.revokeObjectURL(localPreviewUrl);
      setLocalPreviewUrl('');
    }

    if (file) {
      setLocalPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please choose an image first.');
      return;
    }

    try {
      setError('');
      setNotice('');
      setUploading(true);
      setUploadProgress(0);
      const data = await uploadTryOnImage(selectedFile, (progressEvent) => {
        const total = progressEvent.total || 0;
        if (total > 0) {
          const percent = Math.round((progressEvent.loaded * 100) / total);
          setUploadProgress(percent);
        }
      });
      console.log("UPLOAD RAW DATA:", data);

      const resolvedImageUrl = data?.data?.relativePath || data?.data?.imageUrl || '';
      setUploadedImageUrl(resolvedImageUrl);
      setUploadProgress(100);
      setNotice('Your image has been uploaded. Now generate the preview.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleGeneratePreview = async () => {
    console.log("BUTTON CLICKED"); 
    if (!uploadedImageUrl) {
      setError('Upload your image before generating preview.');
      return;
    }
    console.log("uploadedImageUrl:", uploadedImageUrl);

    if (!selectedProductId) {
      setError('Please select a fashion product.');
      return;
    }

    try {
      setError('');
      setNotice('');
      setGenerating(true);
      const data = await generateTryOnPreview({
        userImageUrl: uploadedImageUrl,
        productId: selectedProductId,
      });
      console.log("FULL RESPONSE:", data);
      console.log("PREVIEW OBJECT:", data?.data?.preview);
      const generatedPreview = data?.data?.preview || null;
      setPreview(
        generatedPreview
          ? {
              ...generatedPreview,
              previewImageUrl: generatedPreview.previewImageUrl || '/img/try-on.jpg',
            }
          : null
      );
      setNotice('Preview generated. Save it if you want to keep this try-on.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to generate preview.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!preview || !selectedProductId) {
      setError('Generate a preview before saving.');
      return;
    }

    try {
      setError('');
      setNotice('');
      setSaving(true);
      await saveTryOnResult({
        productId: selectedProductId,
        userImageUrl: preview.userImageUrl,
        productImageUrl: preview.productImageUrl,
        previewImageUrl: preview.previewImageUrl,
        metadata: preview.metadata,
        confidence: preview.confidence,
        engine: preview.engine,
      });

      const historyData = await fetchMyTryOnResults();
      setHistory(historyData?.data || []);
      setNotice('Try-on result saved in your history.');
    } catch (requestError) {
      setError(requestError?.response?.data?.message || 'Failed to save try-on result.');
    } finally {
      setSaving(false);
    }
  };

  const openLightbox = (imageUrl, altText) => {
    setLightbox({
      isOpen: true,
      imageUrl: imageUrl || '/product-placeholder.svg',
      altText: altText || 'Preview image',
    });
  };

  const closeLightbox = () => {
    setLightbox({ isOpen: false, imageUrl: '', altText: '' });
  };

  if (loading) {
    return <p>Loading virtual try-on...</p>;
  }

  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Fashion Virtual Try-On</h1>
        <p className="text-sm text-slate-600">
          MVP mode: upload your image, pick a fashion item, generate a mock preview, then save history.
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-sm font-medium text-slate-700">1) Upload your photo</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelection}
            className="block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:bg-slate-300"
          >
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
          {uploading && (
            <p className="text-xs text-slate-600">Upload progress: {uploadProgress}%</p>
          )}

          <label className="block text-sm font-medium text-slate-700">2) Select fashion product</label>
          <select
            value={selectedProductId}
            onChange={(event) => setSelectedProductId(event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
          >
            {fashionProducts.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name} (Rs. {product.price})
              </option>
            ))}
          </select>

          <button
            onClick={handleGeneratePreview}
            disabled={generating}
            className="rounded-md bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:bg-slate-300"
          >
            {generating ? 'Generating...' : 'Generate Preview'}
          </button>

          <button
            onClick={handleSave}
            disabled={saving || !preview}
            className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-slate-300"
          >
            {saving ? 'Saving...' : 'Save Try-On Result'}
          </button>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Preview panel</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
              <p className="mb-2 text-xs font-medium text-slate-500">Your uploaded image</p>
              <button
                type="button"
                onClick={() => openLightbox(uploadedImageUrl || localPreviewUrl, 'Uploaded model')}
                className="block w-full"
              >
                <img
                  src={uploadedImageUrl || localPreviewUrl || '/product-placeholder.svg'}
                  alt="Uploaded model"
                  className="h-52 w-full rounded-md object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = '/product-placeholder.svg';
                  }}
                />
              </button>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2">
              <p className="mb-2 text-xs font-medium text-slate-500">Selected product image</p>
              <button
                type="button"
                onClick={() => openLightbox(selectedProduct?.imageUrl, selectedProduct?.name || 'Fashion item')}
                className="block w-full"
              >
                <img
                  src={selectedProduct?.imageUrl || '/product-placeholder.svg'}
                  alt={selectedProduct?.name || 'Fashion item'}
                  className="h-52 w-full rounded-md object-cover"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = '/product-placeholder.svg';
                  }}
                />
              </button>
            </div>
          </div>

          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2">
            <p className="mb-2 text-xs font-medium text-emerald-700">Generated try-on output (MVP mock)</p>
            <button
              type="button"
              onClick={() => openLightbox(preview?.previewImageUrl, 'Try-on output')}
              className="block w-full"
            >
              <img
                src={preview?.previewImageUrl || '/product-placeholder.svg'}
                alt="Try-on output"
                className="h-56 w-full rounded-md object-cover"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/product-placeholder.svg';
                }}
              />
            </button>
            {preview?.confidence && (
              <p className="mt-2 text-xs text-emerald-700">
                Confidence: {(preview.confidence * 100).toFixed(0)}% | Engine: {preview.engine}
              </p>
            )}
          </div>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {notice && <p className="text-sm text-emerald-700">{notice}</p>}

      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-slate-800">My Try-On History</h2>
        {!history.length && <p className="text-sm text-slate-600">No saved try-on results yet.</p>}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {history.map((item) => (
            <article key={item._id} className="rounded-lg border border-slate-200 bg-white p-3">
              <img
                src={item.previewImageUrl || '/product-placeholder.svg'}
                alt={item?.product?.name || 'Try-on result'}
                className="h-44 w-full rounded-md object-cover"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = '/product-placeholder.svg';
                }}
              />
              <p className="mt-2 text-sm font-medium text-slate-800">{item?.product?.name || 'Fashion Product'}</p>
              <p className="text-xs text-slate-500">
                Saved on {new Date(item.createdAt).toLocaleDateString()} at{' '}
                {new Date(item.createdAt).toLocaleTimeString()}
              </p>
            </article>
          ))}
        </div>
      </div>

      <ImageLightbox
        isOpen={lightbox.isOpen}
        imageUrl={lightbox.imageUrl}
        altText={lightbox.altText}
        onClose={closeLightbox}
      />
    </section>
  );
};

export default TryOnPage;
