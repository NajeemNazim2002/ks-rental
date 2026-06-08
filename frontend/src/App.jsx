import { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Toast } from "./components/ui";
import Landing from "./pages/Landing";
import AuthPage from "./pages/AuthPage";
import CustomerDash from "./pages/CustomerDash";
import AdminDash from "./pages/AdminDash";

function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };
  return { toast, notify };
}

function AppInner() {
  const { user, loading, logout } = useAuth();
  const [page, setPage] = useState("landing");
  const { toast, notify } = useToast();

  // Auto-route when user logs in/out
  useEffect(() => {
    if (loading) return;
    if (!user) {
      setPage(p => ["admin","customer"].includes(p) ? "landing" : p);
    } else {
      setPage(user.role === "admin" ? "admin" : "customer");
    }
  }, [user, loading]);

  if (loading) {
    return (
      <div style={{ minHeight:"100vh", background:"#0A0E1A", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div>
          <div className="spinner" style={{ width:48, height:48, margin:"0 auto 16px" }} />
          <div style={{ color:"#94A3B8", fontSize:14, textAlign:"center", fontFamily:"'Outfit',sans-serif" }}>Loading KS Rental...</div>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    setPage("landing");
    notify("Logged out successfully", "info");
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--dark)", color:"var(--text)" }}>
      <Toast toast={toast} />
      {page === "landing"  && <Landing setPage={setPage} />}
      {page === "login"    && <AuthPage mode="login"    setPage={setPage} notify={notify} />}
      {page === "register" && <AuthPage mode="register" setPage={setPage} notify={notify} />}
      {page === "admin"    && user?.role === "admin"    && <AdminDash    user={user} notify={notify} logout={handleLogout} />}
      {page === "customer" && user?.role === "customer" && <CustomerDash user={user} notify={notify} logout={handleLogout} setPage={setPage} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}
