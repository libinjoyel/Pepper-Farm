export const formatCurrency = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(num);
};

export const formatWeight = (grams) => {
  const g = Number(grams) || 0;
  if (g >= 1000) {
    const kg = (g / 1000).toFixed(g % 1000 === 0 ? 0 : 2);
    return `${kg} kg`;
  }
  return `${g} g`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(dateStr));
};

/**
 * Calculates exact pepper price for any given weight in grams
 * Formula: (ratePerKg * grams) / 1000
 * Example: 1kg = 900 -> 250g = 225, 500g = 450
 */
export const calculatePrice = (pricePerKg, grams) => {
  const price = Number(pricePerKg) || 0;
  const g = Number(grams) || 0;
  if (price <= 0 || g <= 0) return 0;
  return Math.round(((price * g) / 1000) * 100) / 100;
};

/**
 * Resolves image URL whether it's an uploaded local/Render file (/uploads/...)
 * or an external HTTPS image.
 */
export const getImageUrl = (url) => {
  if (!url) {
    return 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=800&q=80';
  }
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  // Local/Render backend uploads (/uploads/...)
  const backendBase = import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace(/\/+$/, '') : '';
  const cleanPath = url.startsWith('/') ? url : `/${url}`;
  return backendBase ? `${backendBase}${cleanPath}` : cleanPath;
};
