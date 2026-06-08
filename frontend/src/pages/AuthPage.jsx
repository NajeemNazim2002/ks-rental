import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ mode, setPage, notify }) {
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name:"", email:"", password:"", phone:"", license:"" });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const isLogin = mode === "login";

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const user = await login(form.email, form.password);
        notify(`Welcome back, ${user.name}!`);
        setPage(user.role === "admin" ? "admin" : "customer");
      } else {
        const user = await register(form);
        notify(`Welcome to KS Rental, ${user.name}!`);
        setPage("customer");
      }
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:"var(--dark)", display:"flex", alignItems:"center", justifyContent:"center", padding:20, position:"relative", overflow:"hidden" }}>
      {/* Background decoration */}
      <div style={{ position:"absolute", top:-200, right:-200, width:500, height:500, borderRadius:"50%", background:"rgba(245,166,35,0.04)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", bottom:-150, left:-150, width:400, height:400, borderRadius:"50%", background:"rgba(245,166,35,0.03)", pointerEvents:"none" }} />

      <div style={{ width:"100%", maxWidth:420, position:"relative" }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <div onClick={() => setPage("landing")} style={{ display:"inline-flex", alignItems:"center", gap:12, cursor:"pointer", marginBottom:6 }}>
            <img src="/logo.jpg" alt="KS Rent Service" style={{ height:56, width:56, objectFit:"contain", borderRadius:10 }} />
            <div style={{ textAlign:"left" }}>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:26, letterSpacing:3, color:"#fff", lineHeight:1 }}>KS RENTAL</div>
              <div style={{ fontSize:10, color:"var(--gold)", fontWeight:600, letterSpacing:2 }}>UNLOCK YOUR JOURNEY</div>
            </div>
          </div>
        </div>

        <form onSubmit={submit} style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:20, padding:32 }}>
          <h2 style={{ fontSize:22, fontWeight:800, color:"#fff", marginBottom:6, textAlign:"center" }}>
            {isLogin ? "Welcome Back 👋" : "Create Account 🚀"}
          </h2>
          <p style={{ fontSize:13, color:"var(--muted)", textAlign:"center", marginBottom:24 }}>
            {isLogin ? "Sign in to manage your rentals" : "Join KS Rental today"}
          </p>

          {!isLogin && (
            <div style={{ marginBottom:16 }}>
              <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>FULL NAME</label>
              <input className="input-dark" value={form.name} onChange={set("name")} placeholder="John Doe" required />
            </div>
          )}

          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>EMAIL ADDRESS</label>
            <input className="input-dark" type="email" value={form.email} onChange={set("email")} placeholder="you@email.com" required />
          </div>

          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>PASSWORD</label>
            <div style={{ position:"relative" }}>
              <input className="input-dark" type={showPw ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="••••••••" required minLength={6} style={{ paddingRight:44 }} />
              <button type="button" onClick={() => setShowPw(s => !s)} style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"var(--muted)", fontSize:16, cursor:"pointer" }}>
                {showPw ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {!isLogin && (
            <>
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>PHONE NUMBER</label>
                <input className="input-dark" value={form.phone} onChange={set("phone")} placeholder="+94 77X XXX XXX" />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>DRIVER'S LICENSE</label>
                <input className="input-dark" value={form.license} onChange={set("license")} placeholder="License number" />
              </div>
            </>
          )}

          <button type="submit" disabled={loading} style={{ width:"100%", padding:"14px", background:loading?"rgba(245,166,35,0.5)":"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:12, color:"#0A0E1A", fontWeight:800, fontSize:16, marginTop:8, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
            {loading
              ? <><span className="spinner" style={{width:18,height:18}} /> Processing...</>
              : isLogin ? "Sign In →" : "Create Account →"}
          </button>

          <p style={{ textAlign:"center", marginTop:20, fontSize:14, color:"var(--muted)" }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button type="button" onClick={() => setPage(isLogin ? "register" : "login")} style={{ background:"none", border:"none", color:"var(--gold)", fontWeight:700, cursor:"pointer", fontSize:14 }}>
              {isLogin ? "Sign up free" : "Sign in"}
            </button>
          </p>
        </form>

        <p style={{ textAlign:"center", marginTop:16, fontSize:12, color:"rgba(148,163,184,0.5)" }}>
          © 2026 KS Rent Service · Unlock Your Journey
        </p>
      </div>
    </div>
  );
}
