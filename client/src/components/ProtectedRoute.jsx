import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps any route that requires the user to be logged in.
// If they're not authenticated, they get sent to /login instead.
// The `replace` prop replaces the current history entry so the user
// can't hit Back and end up on the protected page again.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  // While we're checking localStorage, render nothing to avoid a flash
  if (loading) return null;

  if (!user) return <Navigate to="/login" replace />;

  return children;
}
