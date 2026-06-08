import { useState, useEffect } from "react";
import { api } from "../api/client";
import { Badge, Stars, VEHICLE_IMAGES, FALLBACK_IMG } from "../components/ui";

const BANNER_IMG = "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1400&h=700&fit=crop";

export default function Landing({ setPage }) {
  const [vehicles, setVehicles] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    api.getVehicles({ status:"available" }).then(d => setVehicles(Array.isArray(d) ? d : [])).catch(() => {});
    api.getReviews().then(d => setReviews(Array.isArray(d) ? d : [])).catch(() => {});
    const h = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  const stats = [
    { num:"500+", label:"Happy Customers" },
    { num:"50+",  label:"Premium Vehicles" },
    { num:"5★",   label:"Average Rating" },
    { num:"24/7", label:"Support" },
  ];

  return (
    <div style={{ background:"var(--dark)" }}>
      {/* NAV */}
      <nav style={{ position:"fixed", top:0, left:0, right:0, zIndex:1000, transition:"all 0.3s", background:scrollY>50?"rgba(10,14,26,0.95)":"transparent", backdropFilter:scrollY>50?"blur(20px)":"none", borderBottom:scrollY>50?"1px solid rgba(255,255,255,0.08)":"none", padding:"0 40px", height:70, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <img src="/logo.jpg" alt="KS Rent Service" style={{ height:46, width:46, objectFit:"contain", borderRadius:8 }} />
          <div>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:22, letterSpacing:3, color:"#fff", lineHeight:1 }}>KS RENTAL</div>
            <div style={{ fontSize:9, color:"var(--gold)", fontWeight:600, letterSpacing:1.5 }}>UNLOCK YOUR JOURNEY</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <button onClick={() => setPage("login")}   className="btn-hover" style={{ padding:"9px 20px", background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:10, color:"#fff", fontWeight:600, fontSize:14 }}>Sign In</button>
          <button onClick={() => setPage("register")} className="btn-hover glow-btn" style={{ padding:"9px 20px", background:"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:10, color:"#0A0E1A", fontWeight:700, fontSize:14 }}>Get Started</button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ position:"relative", minHeight:"100vh", display:"flex", alignItems:"center", overflow:"hidden" }}>
        <div style={{ position:"absolute", inset:0, backgroundImage:`url(${BANNER_IMG})`, backgroundSize:"cover", backgroundPosition:"center", transform:`translateY(${scrollY*0.3}px)` }} />
        <div style={{ position:"absolute", inset:0, background:"linear-gradient(135deg, rgba(10,14,26,0.92) 0%, rgba(10,14,26,0.7) 50%, rgba(10,14,26,0.85) 100%)" }} />
        <div style={{ position:"relative", maxWidth:680, padding:"0 40px", marginTop:70 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:8, background:"rgba(245,166,35,0.15)", border:"1px solid rgba(245,166,35,0.3)", borderRadius:30, padding:"6px 16px", marginBottom:24, fontSize:13, color:"var(--gold)", fontWeight:600 }}>
            🏆 Sri Lanka's #1 Rental Service
          </div>
          <h1 className="section-title" style={{ fontSize:"clamp(52px,8vw,96px)", color:"#fff", lineHeight:0.95, marginBottom:24 }}>
            DRIVE YOUR <span className="gold-gradient">DREAM</span><br />VEHICLE TODAY
          </h1>
          <p style={{ fontSize:18, color:"var(--muted)", marginBottom:40, maxWidth:520, lineHeight:1.7 }}>
            Premium cars and bikes for every journey. Transparent pricing, no hidden fees. Book in minutes.
          </p>
          <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
            <button onClick={() => setPage("register")} className="btn-hover glow-btn" style={{ padding:"16px 36px", background:"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:14, color:"#0A0E1A", fontWeight:800, fontSize:17 }}>Book Now →</button>
            <button onClick={() => setPage("login")} className="btn-hover" style={{ padding:"16px 36px", background:"rgba(255,255,255,0.08)", border:"1px solid rgba(255,255,255,0.2)", borderRadius:14, color:"#fff", fontWeight:600, fontSize:17 }}>Sign In</button>
          </div>
        </div>
      </div>

      {/* STATS */}
      <div style={{ background:"rgba(245,166,35,0.08)", borderTop:"1px solid rgba(245,166,35,0.2)", borderBottom:"1px solid rgba(245,166,35,0.2)", padding:"32px 40px" }}>
        <div style={{ maxWidth:1100, margin:"0 auto", display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:20 }}>
          {stats.map(s => (
            <div key={s.label} style={{ textAlign:"center" }}>
              <div className="section-title" style={{ fontSize:40, color:"var(--gold)" }}>{s.num}</div>
              <div style={{ fontSize:13, color:"var(--muted)", fontWeight:500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* FLEET */}
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"80px 40px" }}>
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <h2 className="section-title" style={{ fontSize:52, color:"#fff", marginBottom:12 }}>OUR FLEET</h2>
          <p style={{ color:"var(--muted)", fontSize:16 }}>Choose from our curated collection of premium vehicles</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:24 }}>
          {vehicles.slice(0,6).map(v => (
            <div key={v.id} className="vehicle-card card-hover">
              <div style={{ position:"relative", height:180, overflow:"hidden" }}>
                <img src={v.image_url || VEHICLE_IMAGES[v.name] || FALLBACK_IMG} alt={v.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top, rgba(10,14,26,0.9), transparent)" }} />
                <div style={{ position:"absolute", top:10, right:10 }}><Badge status={v.status} /></div>
                <div style={{ position:"absolute", bottom:12, left:14, fontFamily:"'Bebas Neue',sans-serif", fontSize:22, color:"#fff", letterSpacing:1 }}>{v.name}</div>
              </div>
              <div style={{ padding:16 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                  <div style={{ fontSize:11, color:"var(--muted)" }}>{v.plate} · {v.year} · {v.fuel}</div>
                  <div style={{ fontSize:11, color:"var(--muted)" }}><Stars rating={v.rating} size={11}/> {v.rating}</div>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ fontSize:22, fontWeight:800, color:"var(--gold)" }}>${v.price}<span style={{ fontSize:12, color:"var(--muted)", fontWeight:400 }}>/day</span></div>
                  <button onClick={() => setPage("register")} style={{ padding:"7px 16px", background:"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:8, color:"#0A0E1A", fontWeight:700, fontSize:13 }}>Book Now</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign:"center", marginTop:40 }}>
          <button onClick={() => setPage("register")} className="btn-hover" style={{ padding:"14px 36px", background:"rgba(245,166,35,0.1)", border:"1px solid rgba(245,166,35,0.3)", borderRadius:12, color:"var(--gold)", fontWeight:700 }}>View All Vehicles →</button>
        </div>
      </div>

      {/* REVIEWS */}
      {reviews.length > 0 && (
        <div style={{ background:"var(--dark2)", padding:"80px 40px" }}>
          <div style={{ maxWidth:1100, margin:"0 auto" }}>
            <h2 className="section-title" style={{ fontSize:52, color:"#fff", textAlign:"center", marginBottom:48 }}>WHAT CUSTOMERS SAY</h2>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:24 }}>
              {reviews.slice(0,3).map(r => (
                <div key={r.id} style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:18, padding:24 }} className="card-hover">
                  <Stars rating={r.rating} size={18} />
                  <p style={{ color:"var(--text)", fontSize:14, lineHeight:1.7, margin:"14px 0 16px", fontStyle:"italic" }}>"{r.comment}"</p>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:36, height:36, borderRadius:"50%", background:"rgba(245,166,35,0.2)", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--gold)", fontWeight:800 }}>{r.customer_name[0]}</div>
                    <div>
                      <div style={{ fontWeight:700, fontSize:13, color:"#fff" }}>{r.customer_name}</div>
                      <div style={{ fontSize:11, color:"var(--muted)" }}>{r.vehicle_name}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CTA */}
      <div style={{ padding:"80px 40px", textAlign:"center" }}>
        <h2 className="section-title" style={{ fontSize:56, color:"#fff", marginBottom:16 }}>READY TO RIDE?</h2>
        <p style={{ color:"var(--muted)", fontSize:16, marginBottom:36 }}>Join thousands of satisfied customers today</p>
        <button onClick={() => setPage("register")} className="btn-hover glow-btn" style={{ padding:"18px 48px", background:"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:14, color:"#0A0E1A", fontWeight:800, fontSize:18 }}>Start Your Journey →</button>
      </div>

      {/* FOOTER */}
      <div style={{ background:"var(--dark2)", borderTop:"1px solid var(--border)", padding:"30px 40px", textAlign:"center", color:"var(--muted)", fontSize:13 }}>
        © 2026 KS Rental Service · Premium Vehicle Rentals in Sri Lanka
      </div>
    </div>
  );
}
