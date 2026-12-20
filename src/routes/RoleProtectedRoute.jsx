import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RoleProtectedRoute = ({ children, allowedRole }) => {
    const { userData, loading } = useAuth();

    if (loading) return <p role="status" className="p-6 text-on-surface-variant">Loading…</p>;

    if (userData?.role !== allowedRole) {
        return <Navigate to="/app" replace />;
    }

    return children;
};

export default RoleProtectedRoute;