import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const RoleRedirect = () => {
    const { userData, loading } = useAuth();

    if (loading) return null;

    // 🚨 ONBOARDING CHECK
    if (!userData?.hasOnboarded) {
        return <Navigate to="/onboarding" replace />;
    }

    switch (userData?.role) {
        case "admin":
            return <Navigate to="/app/admin/overview" replace />;
        case "agent":
            return <Navigate to="/app/agent" replace />;
        default:
            return <Navigate to="/app/dashboard" replace />;
    }
};

export default RoleRedirect;