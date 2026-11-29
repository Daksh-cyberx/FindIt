import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { loading, isAuthenticated, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="container">
        <div className="card">Restoring session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="container">
        <div className="alert alert-error">
          Access Denied: Only campus security staff (Admin) can view this page.
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
