import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import SkeletonCard from "../components/ui/SkeletonCard";

const ProtectedRoute = ({ children }) => {
    const { currentUser, loading, failed } = useAuth();
    const location = useLocation();

    if (loading) return <p role="status" className="p-6 text-on-surface-variant">Loading…</p>;

    if (!currentUser) {
        return <Navigate to="/auth" state={{ from: location }} replace />;
    }

    // Without the account document, role and onboarding checks would guess wrong
    if (failed) return <div className="max-w-lg mx-auto p-6"><SkeletonCard failed what="your account" /></div>;

    return children;
};

export default ProtectedRoute;