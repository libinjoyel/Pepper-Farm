import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, Save, Upload, AlertCircle, CheckCircle2, Image as ImageIcon, Trash2, Calculator, Package, Scale } from 'lucide-react';
import api from '../../services/api.js';
import { formatCurrency, formatWeight, calculatePrice, getImageUrl } from '../../utils/formatters.js';

export default function AdminProductFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const fileInputRef = useRef(null);

  const initialModeParam = searchParams.get('mode') === 'packet' ? 'PACKET' : 'CUSTOM_WEIGHT';

  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    variety: '',
    description: '',
    sellingMode: initialModeParam,
    packetWeightGrams: '50',
    packetPrice: '60',
    stockPackets: '10',
    pricePerKg: '900',
    stockKg: '10',
    minOrderGrams: '100',
    imageUrl: '',
    isAvailable: true
  });

  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Custom preview test weight for admin
  const [testGrams, setTestGrams] = useState(250);

  useEffect(() => {
    if (!isEditing) {
      const modeParam = searchParams.get('mode') === 'packet' ? 'PACKET' : 'CUSTOM_WEIGHT';
      setFormData((prev) => ({ ...prev, sellingMode: modeParam }));
    }
  }, [searchParams, isEditing]);

  useEffect(() => {
    async function loadData() {
      try {
        // 1. Load categories
        const catRes = await api.get('/products/categories');
        if (catRes.success && catRes.data?.categories) {
          setCategories(catRes.data.categories);
          if (!isEditing && catRes.data.categories.length > 0) {
            setFormData((prev) => ({ ...prev, categoryId: catRes.data.categories[0].id }));
          }
        }

        // 2. Load product if editing
        if (isEditing) {
          const prodRes = await api.get(`/products/${id}`);
          if (prodRes.success && prodRes.data?.product) {
            const p = prodRes.data.product;
            const mode = p.selling_mode === 'PACKET' ? 'PACKET' : 'CUSTOM_WEIGHT';
            const pktWeight = p.packet_weight_grams || 50;
            const pktPrice = p.packet_price || calculatePrice(p.price_per_kg, pktWeight);
            const pktStock = pktWeight > 0 ? Math.floor(p.stock_grams / pktWeight) : 0;

            setFormData({
              name: p.name,
              categoryId: p.category_id,
              variety: p.variety,
              description: p.description,
              sellingMode: mode,
              packetWeightGrams: pktWeight.toString(),
              packetPrice: pktPrice.toString(),
              stockPackets: pktStock.toString(),
              pricePerKg: p.price_per_kg.toString(),
              stockKg: (p.stock_grams / 1000).toString(),
              minOrderGrams: p.min_order_grams.toString(),
              imageUrl: p.image_url,
              isAvailable: Boolean(p.is_available)
            });
            if (p.image_url) {
              setPreviewImage(getImageUrl(p.image_url));
            }
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to load form data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Upload file to server
  const uploadFile = async (file) => {
    if (!file) return;

    // Check file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setUploadError('Please select a valid image file (JPEG, PNG, or WebP).');
      return;
    }

    // Check size limit (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image size exceeds 5MB limit. Please choose a smaller photo.');
      return;
    }

    setUploadError(null);
    setUploadingImage(true);

    // Instant local preview
    const localUrl = URL.createObjectURL(file);
    setPreviewImage(localUrl);

    try {
      const data = new FormData();
      data.append('image', file);

      const res = await api.post('/admin/upload', data);
      if (res.success && res.data?.url) {
        setFormData((prev) => ({ ...prev, imageUrl: res.data.url }));
        setPreviewImage(getImageUrl(res.data.url));
      } else {
        throw new Error(res.message || 'Upload failed');
      }
    } catch (err) {
      setUploadError(err.message || 'Failed to upload pepper picture. Please retry.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const handleRemoveImage = () => {
    setPreviewImage(null);
    setFormData((prev) => ({ ...prev, imageUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.imageUrl) {
      setError('Please upload a picture of the pepper before saving.');
      return;
    }

    const isPacketMode = formData.sellingMode === 'PACKET';
    let payload;

    if (isPacketMode) {
      const pktWeight = parseInt(formData.packetWeightGrams, 10);
      const pktPrice = parseFloat(formData.packetPrice);
      const pktCount = parseInt(formData.stockPackets, 10);

      if (!pktWeight || pktWeight <= 0) {
        setError('Please enter a valid packet weight in grams (e.g. 50).');
        return;
      }
      if (!pktPrice || pktPrice <= 0) {
        setError('Please enter a valid price per packet.');
        return;
      }
      if (isNaN(pktCount) || pktCount < 0) {
        setError('Please enter a valid number of packets in stock (0 or more).');
        return;
      }

      const derivedPricePerKg = Math.round(((pktPrice / pktWeight) * 1000) * 100) / 100;
      const totalStockGrams = pktWeight * pktCount;

      payload = {
        name: formData.name.trim(),
        categoryId: formData.categoryId,
        variety: formData.variety.trim(),
        description: formData.description.trim(),
        sellingMode: 'PACKET',
        packetWeightGrams: pktWeight,
        packetPrice: pktPrice,
        pricePerKg: derivedPricePerKg,
        stockGrams: totalStockGrams,
        minOrderGrams: pktWeight,
        imageUrl: formData.imageUrl.trim(),
        isAvailable: formData.isAvailable
      };
    } else {
      const price = parseFloat(formData.pricePerKg);
      if (!price || price <= 0) {
        setError('Please enter a valid positive price per kilogram.');
        return;
      }

      payload = {
        name: formData.name.trim(),
        categoryId: formData.categoryId,
        variety: formData.variety.trim(),
        description: formData.description.trim(),
        sellingMode: 'CUSTOM_WEIGHT',
        packetWeightGrams: null,
        packetPrice: null,
        pricePerKg: price,
        stockGrams: Math.round(parseFloat(formData.stockKg) * 1000),
        minOrderGrams: parseInt(formData.minOrderGrams, 10) || 100,
        imageUrl: formData.imageUrl.trim(),
        isAvailable: formData.isAvailable
      };
    }

    setSubmitting(true);
    try {
      if (isEditing) {
        await api.put(`/admin/products/${id}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }

      setSuccess(true);
      setTimeout(() => navigate('/admin/products'), 1000);
    } catch (err) {
      setError(err.message || 'Failed to save pepper product. Please check fields.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="card skeleton" style={{ height: '450px' }} />;
  }

  const currentPricePerKg = parseFloat(formData.pricePerKg) || 0;

  return (
    <div style={{ maxWidth: '850px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/admin/products" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
          <ArrowLeft size={16} />
          <span>Back to Product Inventory</span>
        </Link>
      </div>

      <div className="card" style={{ padding: 'clamp(1.25rem, 3vw, 2.5rem)', backgroundColor: '#fff', boxShadow: 'var(--shadow-md)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <span style={{ fontSize: '1.5rem' }}>🌿</span>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--green-900)' }}>
            {isEditing
              ? 'Edit Pepper Product'
              : formData.sellingMode === 'PACKET'
                ? 'Add Pre-Packed Packet Product'
                : 'Add Whole Stock Pepper (Per Kg)'}
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem', marginBottom: '1.75rem' }}>
          First select whether you are posting Whole Stock (customizable grams/kg) or Pre-Packed Packets, then fill in your pepper details.
        </p>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} />
            <span>Product saved successfully! Redirecting to inventory...</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* STEP 1 (AT VERY TOP): WHOLE STOCK VS PRE-PACKED PACKETS */}
          <div style={{
            border: '2px solid #86efac',
            borderRadius: 'var(--radius-lg)',
            padding: '1.35rem',
            backgroundColor: '#f0fdf4',
            marginBottom: '2rem'
          }}>
            <h3 style={{ fontSize: '1.1rem', color: 'var(--green-900)', marginBottom: '0.35rem', fontWeight: 700 }}>
              1. Choose Product Selling Type (Before Posting) *
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--earth-700)', marginBottom: '1rem' }}>
              Select how this pepper is stocked and sold to customers:
            </p>

            <div className="grid grid-cols-1 grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, sellingMode: 'CUSTOM_WEIGHT' }))}
                style={{
                  textAlign: 'left',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: formData.sellingMode === 'CUSTOM_WEIGHT' ? '2px solid var(--green-800)' : '1px solid var(--border)',
                  backgroundColor: formData.sellingMode === 'CUSTOM_WEIGHT' ? '#ffffff' : '#f8fafc',
                  boxShadow: formData.sellingMode === 'CUSTOM_WEIGHT' ? '0 4px 12px rgba(27, 67, 50, 0.12)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div className="flex items-center justify-between" style={{ marginBottom: '0.35rem' }}>
                  <div className="flex items-center gap-2">
                    <Scale size={18} color={formData.sellingMode === 'CUSTOM_WEIGHT' ? 'var(--green-800)' : 'var(--earth-500)'} />
                    <strong style={{ color: 'var(--green-900)', fontSize: '0.95rem' }}>Whole Stock (Per Kg • Customizable)</strong>
                  </div>
                  {formData.sellingMode === 'CUSTOM_WEIGHT' && (
                    <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Selected</span>
                  )}
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--earth-600)', margin: 0, lineHeight: 1.4 }}>
                  Post total harvest weight (kg) and rate per 1 kg. Customers can customize grams/kg (250g, 500g, 1kg, etc.).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, sellingMode: 'PACKET' }))}
                style={{
                  textAlign: 'left',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  border: formData.sellingMode === 'PACKET' ? '2px solid var(--green-800)' : '1px solid var(--border)',
                  backgroundColor: formData.sellingMode === 'PACKET' ? '#ffffff' : '#f8fafc',
                  boxShadow: formData.sellingMode === 'PACKET' ? '0 4px 12px rgba(27, 67, 50, 0.12)' : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div className="flex items-center justify-between" style={{ marginBottom: '0.35rem' }}>
                  <div className="flex items-center gap-2">
                    <Package size={18} color={formData.sellingMode === 'PACKET' ? 'var(--green-800)' : 'var(--earth-500)'} />
                    <strong style={{ color: 'var(--green-900)', fontSize: '0.95rem' }}>Pre-Packed Packets (Fixed Weight)</strong>
                  </div>
                  {formData.sellingMode === 'PACKET' && (
                    <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>Selected</span>
                  )}
                </div>
                <p style={{ fontSize: '0.78rem', color: 'var(--earth-600)', margin: 0, lineHeight: 1.4 }}>
                  Post fixed packets (e.g., 50g pack, 10 packets in stock). Customers only choose how many packets to buy — no custom option.
                </p>
              </button>
            </div>
          </div>

          {/* SECTION 2: PEPPER PICTURE UPLOAD */}
          <div style={{
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            backgroundColor: '#fafaf8',
            marginBottom: '2rem'
          }}>
            <h3 style={{ fontSize: '1.15rem', color: 'var(--green-900)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ImageIcon size={20} color="var(--green-700)" />
              <span>2. Picture of the Pepper *</span>
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--earth-600)', marginBottom: '1.25rem' }}>
              Upload an authentic photo of your pepper harvest directly from your device (phone or computer).
            </p>

            {/* Picture Upload Area */}
            {previewImage ? (
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '1.5rem',
                padding: '1.25rem',
                backgroundColor: '#fff',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)'
              }}>
                <img
                  src={previewImage}
                  alt="Pepper preview"
                  style={{
                    width: '140px',
                    height: '140px',
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-md)',
                    border: '2px solid var(--green-600)'
                  }}
                />
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--green-800)', fontWeight: 600 }}>
                    <CheckCircle2 size={18} />
                    <span>Photo Ready & Saved</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--earth-500)', marginTop: '4px' }}>
                    This picture will be displayed on the store catalog and product details page.
                  </p>
                  <div className="flex gap-2" style={{ marginTop: '1rem' }}>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="btn btn-outline btn-sm"
                    >
                      <Upload size={14} />
                      <span>Change Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="btn btn-danger btn-sm"
                    >
                      <Trash2 size={14} />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: `2px dashed ${isDragging ? 'var(--green-600)' : '#cbd5e1'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '2.5rem 1.5rem',
                  textAlign: 'center',
                  backgroundColor: isDragging ? 'var(--green-50)' : '#fff',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--green-100)',
                  color: 'var(--green-800)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem'
                }}>
                  <Upload size={24} />
                </div>
                <h4 style={{ color: 'var(--green-900)', marginBottom: '0.25rem' }}>
                  {uploadingImage ? 'Uploading Picture...' : 'Click to Upload or Drag & Drop Pepper Picture'}
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Supports JPEG, PNG, or WebP up to 5MB. Real photos build customer trust!
                </p>
              </div>
            )}

            {uploadError && (
              <div className="form-error" style={{ marginTop: '0.75rem' }}>
                {uploadError}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/jpg"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />
          </div>

          {/* SECTION 2: PRODUCT IDENTITY */}
          <div className="grid grid-cols-1 grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label" htmlFor="name">Pepper Product Name *</label>
              <input
                id="name"
                name="name"
                required
                className="form-input"
                placeholder="e.g. Tellicherry Garbled Extra Bold (TGEB)"
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="variety">Variety / Cultivar *</label>
              <input
                id="variety"
                name="variety"
                required
                className="form-input"
                placeholder="e.g. Tellicherry 4.25mm or Malabar Bold"
                value={formData.variety}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="categoryId">Spice Category *</label>
            <select
              id="categoryId"
              name="categoryId"
              required
              className="form-select"
              value={formData.categoryId}
              onChange={handleChange}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* SECTION 4: RATE & STOCK CONFIGURATION */}
          <div style={{
            border: '1px solid #bbf7d0',
            borderRadius: 'var(--radius-lg)',
            padding: '1.5rem',
            backgroundColor: '#f0fdf4',
            margin: '1.5rem 0'
          }}>
            <div className="flex flex-wrap items-center justify-between gap-2" style={{ marginBottom: '0.75rem' }}>
              <div className="flex items-center gap-2">
                {formData.sellingMode === 'PACKET' ? (
                  <Package size={22} color="var(--green-700)" />
                ) : (
                  <Calculator size={22} color="var(--green-700)" />
                )}
                <h3 style={{ fontSize: '1.2rem', color: 'var(--green-900)' }}>
                  {formData.sellingMode === 'PACKET'
                    ? '3. Fixed Packet Size, Price & Packet Count'
                    : '3. Whole Stock Rate per Kg & Total Kg'}
                </h3>
              </div>
              <span className="badge badge-success">
                {formData.sellingMode === 'PACKET' ? 'Pre-Packed Packets' : 'Whole Stock (Custom Weight)'}
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--earth-700)', marginBottom: '1.25rem' }}>
              {formData.sellingMode === 'PACKET'
                ? 'Set the exact gram weight of each packet, the price per packet, and how many packets you have in stock.'
                : 'Post your rate for 1 Kilogram and your total harvest weight in kg. Customers can customize grams/kg automatically.'}
            </p>

            {formData.sellingMode === 'PACKET' ? (
              <div>
                <div className="grid grid-cols-1 grid-cols-3 gap-4">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="packetWeightGrams" style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                      Packet Weight (Grams) *
                    </label>
                    <input
                      id="packetWeightGrams"
                      name="packetWeightGrams"
                      type="number"
                      step="1"
                      min="1"
                      required
                      className="form-input"
                      placeholder="e.g. 50"
                      value={formData.packetWeightGrams}
                      onChange={handleChange}
                      style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}
                    />
                    <div className="flex flex-wrap gap-1" style={{ marginTop: '0.45rem' }}>
                      {[50, 100, 250, 500].map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, packetWeightGrams: g.toString() }))}
                          style={{
                            border: '1px solid #86efac',
                            backgroundColor: Number(formData.packetWeightGrams) === g ? 'var(--green-800)' : '#fff',
                            color: Number(formData.packetWeightGrams) === g ? '#fff' : 'var(--green-900)',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            padding: '0.2rem 0.5rem',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          {g}g
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="packetPrice" style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                      Price per Packet (₹) *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '10px', fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-800)' }}>
                        ₹
                      </span>
                      <input
                        id="packetPrice"
                        name="packetPrice"
                        type="number"
                        step="1"
                        min="1"
                        required
                        className="form-input"
                        placeholder="e.g. 60"
                        value={formData.packetPrice}
                        onChange={handleChange}
                        style={{ paddingLeft: '2rem', fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}
                      />
                    </div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--earth-600)', marginTop: '4px', display: 'block' }}>
                      Price for one {formData.packetWeightGrams || 0}g packet
                    </span>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="stockPackets" style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                      Packets in Stock *
                    </label>
                    <input
                      id="stockPackets"
                      name="stockPackets"
                      type="number"
                      step="1"
                      min="0"
                      required
                      className="form-input"
                      placeholder="e.g. 10"
                      value={formData.stockPackets}
                      onChange={handleChange}
                      style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}
                    />
                    <span style={{ fontSize: '0.78rem', color: 'var(--earth-600)', marginTop: '4px', display: 'block' }}>
                      = {formatWeight((parseInt(formData.packetWeightGrams, 10) || 0) * (parseInt(formData.stockPackets, 10) || 0))} total stock
                    </span>
                  </div>
                </div>

                {/* Live Packet Customer Preview */}
                <div style={{
                  marginTop: '1.25rem',
                  backgroundColor: '#fff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #86efac',
                  padding: '1.15rem'
                }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--green-900)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Customer Storefront Preview (No Custom Weight Option):
                  </span>
                  <div style={{
                    marginTop: '0.65rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    backgroundColor: 'var(--green-50)',
                    padding: '0.85rem 1rem',
                    borderRadius: 'var(--radius-md)'
                  }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--green-900)' }}>
                        {formatWeight(parseInt(formData.packetWeightGrams, 10) || 0)} Fixed Packet — {formatCurrency(parseFloat(formData.packetPrice) || 0)} / packet
                      </div>
                      <div style={{ fontSize: '0.825rem', color: 'var(--earth-700)', marginTop: '2px' }}>
                        Customers can buy <strong>1 to {parseInt(formData.stockPackets, 10) || 0} packets</strong> ({parseInt(formData.stockPackets, 10) || 0} available in stock)
                      </div>
                    </div>
                    <span className="badge badge-success">
                      Fixed Pack Only
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-1 grid-cols-2 gap-4">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="pricePerKg" style={{ fontWeight: 700, color: 'var(--green-900)' }}>
                      Rate for 1 Kilogram (₹ / kg) *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <span style={{ position: 'absolute', left: '12px', top: '10px', fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-800)' }}>
                        ₹
                      </span>
                      <input
                        id="pricePerKg"
                        name="pricePerKg"
                        type="number"
                        step="1"
                        min="1"
                        required
                        className="form-input"
                        placeholder="e.g. 900"
                        value={formData.pricePerKg}
                        onChange={handleChange}
                        style={{ paddingLeft: '2rem', fontSize: '1.15rem', fontWeight: 700, color: 'var(--green-900)' }}
                      />
                    </div>
                    <span style={{ fontSize: '0.8rem', color: 'var(--green-800)', marginTop: '4px', display: 'block' }}>
                      = {formatCurrency(currentPricePerKg / 1000)} per single gram
                    </span>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="stockKg">
                      Available Harvest Stock (Kilograms) *
                    </label>
                    <input
                      id="stockKg"
                      name="stockKg"
                      type="number"
                      step="0.5"
                      min="0"
                      required
                      className="form-input"
                      placeholder="e.g. 25"
                      value={formData.stockKg}
                      onChange={handleChange}
                    />
                    <span style={{ fontSize: '0.8rem', color: 'var(--earth-600)', marginTop: '4px', display: 'block' }}>
                      = {(Math.round(Number(formData.stockKg) * 1000) || 0).toLocaleString()} base grams in stock
                    </span>
                  </div>
                </div>

                {/* LIVE AUTOMATIC PRICE BREAKDOWN TABLE */}
                <div style={{
                  marginTop: '1.5rem',
                  backgroundColor: '#fff',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid #86efac',
                  padding: '1.25rem'
                }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--green-900)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Live Customer Price Preview (Automatically Computed from ₹{currentPricePerKg || 0}/kg):
                  </span>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                    gap: '0.75rem',
                    marginTop: '0.85rem'
                  }}>
                    <div style={{ padding: '0.65rem', backgroundColor: 'var(--green-50)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--earth-600)' }}>100 grams</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, 100))}
                      </div>
                    </div>

                    <div style={{ padding: '0.65rem', backgroundColor: '#dcfce7', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid #86efac' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--earth-700)', fontWeight: 600 }}>250g (Quarter kg)</div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--green-900)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, 250))}
                      </div>
                    </div>

                    <div style={{ padding: '0.65rem', backgroundColor: '#bbf7d0', borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid #4ade80' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--green-900)', fontWeight: 700 }}>500g (Half kg)</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--green-900)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, 500))}
                      </div>
                    </div>

                    <div style={{ padding: '0.65rem', backgroundColor: 'var(--green-50)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--earth-600)' }}>750 grams</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, 750))}
                      </div>
                    </div>

                    <div style={{ padding: '0.65rem', backgroundColor: 'var(--green-100)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--green-900)', fontWeight: 700 }}>1 Kilogram</div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--green-900)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, 1000))}
                      </div>
                    </div>

                    <div style={{ padding: '0.65rem', backgroundColor: 'var(--green-50)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--earth-600)' }}>2 Kilograms</div>
                      <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-900)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, 2000))}
                      </div>
                    </div>
                  </div>

                  {/* Quick Admin Test Input */}
                  <div style={{
                    marginTop: '1rem',
                    paddingTop: '0.85rem',
                    borderTop: '1px dashed #bbf7d0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem'
                  }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--earth-700)' }}>
                      Test custom weight calculation:
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="10"
                        step="10"
                        value={testGrams}
                        onChange={(e) => setTestGrams(Math.max(0, Number(e.target.value)))}
                        className="form-input"
                        style={{ width: '90px', padding: '0.35rem 0.5rem', minHeight: '36px', textAlign: 'center' }}
                      />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>grams =</span>
                      <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--green-800)' }}>
                        {formatCurrency(calculatePrice(currentPricePerKg, testGrams))}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Pepper Harvest & Flavor Description *</label>
            <textarea
              id="description"
              name="description"
              required
              className="form-textarea"
              style={{ minHeight: '110px' }}
              placeholder="Aroma notes, processing (sun-dried on bamboo), berry diameter, piperine level..."
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          {/* Availability Toggle */}
          <div style={{ margin: '1.5rem 0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                name="isAvailable"
                checked={formData.isAvailable}
                onChange={handleChange}
                style={{ width: '20px', height: '20px' }}
              />
              <span style={{ fontWeight: 600, color: 'var(--green-900)' }}>
                Active & Immediately Available for Customer Online Ordering
              </span>
            </label>
          </div>

          <div className="flex justify-end gap-3" style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
            <Link to="/admin/products" className="btn btn-outline">
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="btn btn-primary btn-lg"
              style={{ gap: '0.5rem' }}
            >
              <Save size={18} />
              <span>{submitting ? 'Saving Pepper Product...' : isEditing ? 'Update Pepper Product' : 'Publish Pepper for Sale'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
