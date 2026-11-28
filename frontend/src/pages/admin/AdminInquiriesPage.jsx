import { useState, useEffect } from 'react';
import { Mail, Phone, Clock, MessageSquare, CheckCircle, Archive, Trash2, Search, Filter, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api.js';
import { formatDate } from '../../utils/formatters.js';

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const loadInquiries = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/inquiries');
      if (res.success && res.data?.inquiries) {
        setInquiries(res.data.inquiries);
      }
    } catch (err) {
      setError(err.message || 'Failed to load customer inquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInquiries();
  }, []);

  const handleStatusUpdate = async (id, newStatus) => {
    setActionLoading(id);
    try {
      const res = await api.patch(`/admin/inquiries/${id}/status`, { status: newStatus });
      if (res.success && res.data?.inquiry) {
        setInquiries((prev) =>
          prev.map((inq) => (inq.id === id ? res.data.inquiry : inq))
        );
      }
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this customer inquiry?')) return;
    setActionLoading(id);
    try {
      const res = await api.delete(`/admin/inquiries/${id}`);
      if (res.success) {
        setInquiries((prev) => prev.filter((inq) => inq.id !== id));
      }
    } catch (err) {
      alert(err.message || 'Failed to delete inquiry');
    } finally {
      setActionLoading(null);
    }
  };

  // Filter & Search
  const filtered = inquiries.filter((inq) => {
    if (filterStatus !== 'ALL' && inq.status !== filterStatus) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = inq.name?.toLowerCase().includes(q);
      const matchEmail = inq.email?.toLowerCase().includes(q);
      const matchPhone = inq.phone?.toLowerCase().includes(q);
      const matchMsg = inq.message?.toLowerCase().includes(q);
      const matchSub = inq.subject?.toLowerCase().includes(q);
      return matchName || matchEmail || matchPhone || matchMsg || matchSub;
    }
    return true;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'NEW':
        return <span className="badge badge-warning">NEW INQUIRY</span>;
      case 'READ':
        return <span className="badge badge-info">READ</span>;
      case 'REPLIED':
        return <span className="badge badge-success">REPLIED</span>;
      case 'ARCHIVED':
        return <span className="badge" style={{ backgroundColor: '#94a3b8', color: '#fff' }}>ARCHIVED</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 style={{ color: 'var(--green-900)', fontSize: '1.75rem', fontWeight: 700 }}>
            Customer Inquiries & Messages
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Live messages submitted by prospective buyers, bulk orders, and farm visitors.
          </p>
        </div>

        <button
          type="button"
          onClick={loadInquiries}
          disabled={loading}
          className="btn btn-outline btn-sm"
          style={{ gap: '0.4rem' }}
        >
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={{ padding: '1.25rem' }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Status Tabs */}
          <div className="flex flex-wrap gap-2">
            {['ALL', 'NEW', 'READ', 'REPLIED', 'ARCHIVED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`btn btn-sm ${filterStatus === st ? 'btn-primary' : 'btn-outline'}`}
                style={{ fontSize: '0.825rem' }}
              >
                {st}
                {st === 'NEW' && inquiries.filter((i) => i.status === 'NEW').length > 0 && (
                  <span style={{
                    marginLeft: '0.35rem',
                    backgroundColor: 'var(--spice-red)',
                    color: '#fff',
                    borderRadius: '10px',
                    padding: '0.1rem 0.45rem',
                    fontSize: '0.7rem',
                    fontWeight: 700
                  }}>
                    {inquiries.filter((i) => i.status === 'NEW').length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '320px' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
            />
            <input
              type="text"
              placeholder="Search by name, email, text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-input"
              style={{ paddingLeft: '2.25rem', height: '38px', fontSize: '0.875rem' }}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Inquiry List */}
      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card skeleton" style={{ height: '140px' }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card" style={{ padding: '3.5rem 2rem', textAlign: 'center' }}>
          <MessageSquare size={36} color="var(--green-700)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ color: 'var(--green-900)', marginBottom: '0.5rem' }}>No Inquiries Found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {filterStatus === 'ALL'
              ? 'No messages have been submitted yet.'
              : `No inquiries with status '${filterStatus}'.`}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map((inq) => (
            <div
              key={inq.id}
              className="card"
              style={{
                padding: '1.5rem',
                borderLeft: inq.status === 'NEW' ? '4px solid var(--spice-red)' : inq.status === 'REPLIED' ? '4px solid var(--green-600)' : '4px solid #94a3b8'
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3" style={{ marginBottom: '0.75rem' }}>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 style={{ fontSize: '1.15rem', color: 'var(--green-900)', fontWeight: 700 }}>
                      {inq.name}
                    </h3>
                    {getStatusBadge(inq.status)}
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      • {formatDate(inq.created_at)}
                    </span>
                  </div>
                  {inq.subject && (
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--earth-800)' }}>
                      Subject: {inq.subject}
                    </span>
                  )}
                </div>

                {/* Status action buttons */}
                <div className="flex items-center gap-2 flex-wrap">
                  {inq.status === 'NEW' && (
                    <button
                      type="button"
                      disabled={actionLoading === inq.id}
                      onClick={() => handleStatusUpdate(inq.id, 'READ')}
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: '0.8rem' }}
                    >
                      Mark Read
                    </button>
                  )}
                  {inq.status !== 'REPLIED' && (
                    <button
                      type="button"
                      disabled={actionLoading === inq.id}
                      onClick={() => handleStatusUpdate(inq.id, 'REPLIED')}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '0.8rem' }}
                    >
                      <CheckCircle size={14} />
                      <span>Mark Replied</span>
                    </button>
                  )}
                  {inq.status !== 'ARCHIVED' && (
                    <button
                      type="button"
                      disabled={actionLoading === inq.id}
                      onClick={() => handleStatusUpdate(inq.id, 'ARCHIVED')}
                      className="btn btn-outline btn-sm"
                      title="Archive Inquiry"
                    >
                      <Archive size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={actionLoading === inq.id}
                    onClick={() => handleDelete(inq.id)}
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--spice-red)', borderColor: '#fca5a5' }}
                    title="Delete Inquiry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {/* Message text */}
              <div style={{
                backgroundColor: '#f8fafc',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                color: 'var(--earth-900)',
                fontSize: '0.95rem',
                lineHeight: 1.6,
                marginBottom: '1rem'
              }}>
                {inq.message}
              </div>

              {/* Contact direct actions */}
              <div className="flex flex-wrap items-center gap-4 text-sm" style={{ color: 'var(--text-muted)' }}>
                <a
                  href={`mailto:${inq.email}?subject=Re: ${encodeURIComponent(inq.subject || 'Your Pepper Farm Inquiry')}`}
                  className="flex items-center gap-1.5"
                  style={{ color: 'var(--green-800)', fontWeight: 600 }}
                >
                  <Mail size={15} />
                  <span>{inq.email}</span>
                </a>

                {inq.phone && (
                  <a
                    href={`tel:${inq.phone}`}
                    className="flex items-center gap-1.5"
                    style={{ color: 'var(--green-800)', fontWeight: 600 }}
                  >
                    <Phone size={15} />
                    <span>{inq.phone}</span>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
