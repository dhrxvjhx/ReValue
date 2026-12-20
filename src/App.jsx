import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import Layout from "./components/Layout";
import Landing from "./pages/Landing";

import ProtectedRoute from "./routes/ProtectedRoute";
import RoleProtectedRoute from "./routes/RoleProtectedRoute";
import RoleRedirect from "./routes/RoleRedirect";

// Each page loads on first visit, so students never download agent or admin screens
const Dashboard = lazy(() => import("./pages/Dashboard"));
const History = lazy(() => import("./pages/History"));
const SubmitWaste = lazy(() => import("./pages/SubmitWaste"));
const Rewards = lazy(() => import("./pages/Rewards"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const AdminPanel = lazy(() => import("./pages/AdminPanel"));
const Schedule = lazy(() => import("./pages/Schedule"));
const Profile = lazy(() => import("./pages/Profile"));
const RewardHistory = lazy(() => import("./pages/RewardHistory"));
const Tips = lazy(() => import("./pages/Tips"));
const Auth = lazy(() => import("./pages/Auth"));
const Settings = lazy(() => import("./pages/Settings"));
const AgentDashboard = lazy(() => import("./pages/AgentDashboard"));
const AdminPickups = lazy(() => import("./pages/AdminPickups"));
const AgentHistory = lazy(() => import("./pages/AgentHistory"));
const AgentEarnings = lazy(() => import("./pages/AgentEarnings"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const AdminRewards = lazy(() => import("./pages/AdminRewards"));
const AdminOverview = lazy(() => import("./pages/AdminOverview"));

// V1 served pages at the root (/dashboard), so send old links to /app/*.
function LegacyRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={`/app${pathname}${search}`} replace />;
}

function App() {
  return (
    // Layout has its own boundary; this one covers sign-in and onboarding
    <Suspense fallback={null}>
    <Routes>
      {/* LANDING */}
      <Route path="/" element={<Landing />} />

      {/* AUTH */}
      <Route path="/auth" element={<Auth />} />

      {/* ONBOARDING */}
      <Route
        path="/onboarding"
        element={
          <ProtectedRoute>
            <Onboarding />
          </ProtectedRoute>
        }
      />

      {/* APP */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        {/* ROLE ENTRY */}
        <Route index element={<RoleRedirect />} />

        {/* USER */}
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="submit" element={<SubmitWaste />} />
        <Route path="rewards" element={<Rewards />} />
        <Route path="leaderboard" element={<Leaderboard />} />
        <Route path="history" element={<History />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="reward-history" element={<RewardHistory />} />
        <Route path="tips" element={<Tips />} />
        <Route path="notifications" element={<Notifications />} />

        {/* AGENT */}
        <Route
          path="agent"
          element={
            <RoleProtectedRoute allowedRole="agent">
              <AgentDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="agent/history"
          element={
            <RoleProtectedRoute allowedRole="agent">
              <AgentHistory />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="agent/earnings"
          element={
            <RoleProtectedRoute allowedRole="agent">
              <AgentEarnings />
            </RoleProtectedRoute>
          }
        />

        {/* ADMIN */}
        <Route
          path="admin"
          element={
            <RoleProtectedRoute allowedRole="admin">
              <AdminPanel />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="admin/overview"
          element={
            <RoleProtectedRoute allowedRole="admin">
              <AdminOverview />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="admin/pickups"
          element={
            <RoleProtectedRoute allowedRole="admin">
              <AdminPickups />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="admin/rewards"
          element={
            <RoleProtectedRoute allowedRole="admin">
              <AdminRewards />
            </RoleProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/app" replace />} />
      </Route>

      <Route path="*" element={<LegacyRedirect />} />
    </Routes>
    </Suspense>
  );
}

export default App;