import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div className="card skeleton" style={{ height: '300px', width: '400px' }} />
      </div>
    );
  }

  // Reject unauthenticated visitors or non-admin customers
  if (!user || !isAdmin) {
    return <Navigate to="/login?redirect=/admin" replace />;
  }

  return children;
}

