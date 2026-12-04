import { useEffect } from "react";
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { getToken } from "./api/client";
import { AppShell } from "./components/AppShell";
import { CollectionDetailPage } from "./pages/CollectionDetailPage";
import { CollectionsPage } from "./pages/CollectionsPage";
import { LoginPage } from "./pages/LoginPage";
import { PostsPage } from "./pages/PostsPage";

function ProtectedRoute() {
  const location = useLocation();
  return getToken()
    ? <Outlet />
    : <Navigate to="/login" replace state={{ from: location.pathname }} />;
}

function AuthExpiryHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const onExpired = () => navigate("/login", { replace: true });
    window.addEventListener("zyaku:auth-expired", onExpired);
    return () => window.removeEventListener("zyaku:auth-expired", onExpired);
  }, [navigate]);

  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthExpiryHandler />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/posts" element={<PostsPage />} />
            <Route path="/collections" element={<CollectionsPage />} />
            <Route path="/collections/:collectionId" element={<CollectionDetailPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={getToken() ? "/posts" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
