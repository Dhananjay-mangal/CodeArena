import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

function ForbiddenRedirect() {
  useEffect(() => {
    toast.error("Not allowed", { id: "not-allowed" });
  }, []);

  return <Navigate to="/" replace />;
}

export function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div
        className="min-h-screen bg-background text-foreground flex items-center justify-center"
        role="status"
        aria-label="Checking session"
      >
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <ForbiddenRedirect />;
  }

  return children ?? <Outlet />;
}
