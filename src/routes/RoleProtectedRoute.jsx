import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RoleProtectedRoute = ({ children, allowedRole }) => {
    const { userData, loading } = useAuth();

    if (loading) return <div className="p-6 text-on-surface-variant">Loading...</div>;

    if (userData?.role !== allowedRole) {
        return <Navigate to="/app" replace />;
    }

    return children;
};

export default RoleProtectedRoute;