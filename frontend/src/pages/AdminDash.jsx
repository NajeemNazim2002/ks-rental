import { useState, useEffect } from "react";
import { api } from "../api/client";
import { Badge, Stars, VEHICLE_IMAGES, FALLBACK_IMG } from "../components/ui";

const SIDEBAR = [
  { id:"overview",  icon:"📊", label:"Overview"    },
  { id:"fleet",     icon:"🚗", label:"Fleet"        },
  { id:"bookings",  icon:"📋", label:"Bookings"     },
  { id:"customers", icon:"👥", label:"Customers"    },
  { id:"reviews",   icon:"⭐", label:"Reviews"      },
  { id:"gps",       icon:"📍", label:"GPS Tracking" },
];

export default function AdminDash({ user, notify, logout }) {
  const [section, setSection] = useState("overview");
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [v, b, c, r, s] = await Promise.all([
        api.getVehicles(), api.getBookings(), api.getUsers(), api.getAllReviews(), api.getStats()
      ]);
      setVehicles(Array.isArray(v) ? v : []);
      setBookings(Array.isArray(b) ? b : []);
      setCustomers(Array.isArray(c) ? c : []);
      setReviews(Array.isArray(r) ? r : []);
      setStats(s && typeof s === "object" ? s : null);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  return (
    <div style={{ minHeight:"100vh", display:"flex", background:"var(--dark)" }}>
      {/* SIDEBAR */}
      <div style={{ width:240, background:"var(--dark2)", borderRight:"1px solid var(--border)", display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh" }}>
        <div style={{ padding:"20px 16px 16px", borderBottom:"1px solid var(--border)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
            <img src="/logo.jpg" alt="KS Rent Service" style={{ height:40, width:40, objectFit:"contain", borderRadius:8 }} />
            <div>
              <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:18, letterSpacing:3, color:"#fff", lineHeight:1 }}>KS RENTAL</div>
              <div style={{ fontSize:9, color:"var(--gold)", fontWeight:600, letterSpacing:1.5 }}>UNLOCK YOUR JOURNEY</div>
            </div>
          </div>
          <div style={{ fontSize:11, color:"var(--muted)", fontWeight:600, letterSpacing:1, marginTop:6 }}>ADMIN PANEL</div>
        </div>
        <nav style={{ flex:1, padding:"16px 12px", overflowY:"auto" }}>
          {SIDEBAR.map(s => (
            <button key={s.id} onClick={() => setSection(s.id)} className="sidebar-link"
              style={{ width:"100%", display:"flex", alignItems:"center", gap:10, padding:"11px 12px", borderRadius:10, border:"none", background:section===s.id?"rgba(245,166,35,0.15)":"transparent", color:section===s.id?"var(--gold)":"var(--muted)", fontWeight:section===s.id?700:500, fontSize:14, textAlign:"left", marginBottom:4, borderLeft:section===s.id?"3px solid var(--gold)":"3px solid transparent" }}>
              <span style={{ fontSize:16 }}>{s.icon}</span>{s.label}
            </button>
          ))}
        </nav>
        <div style={{ padding:"16px 12px", borderTop:"1px solid var(--border)" }}>
          <div style={{ fontSize:12, color:"var(--muted)", marginBottom:8 }}>Signed in as <strong style={{ color:"#fff" }}>{user.name}</strong></div>
          <button onClick={logout} style={{ width:"100%", padding:"9px", background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:9, color:"#EF4444", fontWeight:600, fontSize:13 }}>Logout</button>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ flex:1, overflow:"auto", padding:"32px 36px" }}>
        {loading && section === "overview" ? (
          <div style={{ textAlign:"center", padding:80 }}><span className="spinner" style={{width:40,height:40,margin:"0 auto",display:"block"}} /></div>
        ) : (
          <>
            {section === "overview"  && <Overview stats={stats} bookings={bookings} vehicles={vehicles} />}
            {section === "fleet"     && <Fleet vehicles={vehicles} setVehicles={setVehicles} notify={notify} reload={loadAll} />}
            {section === "bookings"  && <Bookings bookings={bookings} setBookings={setBookings} notify={notify} reload={loadAll} />}
            {section === "customers" && <Customers customers={customers} bookings={bookings} />}
            {section === "reviews"   && <Reviews reviews={reviews} setReviews={setReviews} notify={notify} reload={loadAll} />}
            {section === "gps"       && <GPS bookings={bookings} />}
          </>
        )}
      </div>
    </div>
  );
}

/* ── OVERVIEW ── */
function Overview({ stats, bookings, vehicles }) {
  if (!stats) return null;
  const statCards = [
    { label:"Total Vehicles",    value:stats.totalVehicles,    color:"#3B82F6", icon:"🚗" },
    { label:"Available Now",     value:stats.availableVehicles, color:"#22C55E", icon:"✅" },
    { label:"Active Rentals",    value:stats.activeBookings,    color:"#F5A623", icon:"🔑" },
    { label:"Total Revenue",     value:`$${stats.totalRevenue}`,color:"#8B5CF6", icon:"💰" },
    { label:"Total Customers",   value:stats.totalCustomers,    color:"#EC4899", icon:"👥" },
    { label:"Pending Reviews",   value:stats.pendingReviews,    color:"#F59E0B", icon:"⭐" },
  ];
  return (
    <div>
      <h2 className="section-title" style={{ fontSize:40, color:"#fff", marginBottom:8 }}>DASHBOARD OVERVIEW</h2>
      <p style={{ color:"var(--muted)", fontSize:14, marginBottom:32 }}>Real-time fleet & booking insights</p>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:18, marginBottom:32 }}>
        {statCards.map(s => (
          <div key={s.label} className="stat-card" style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ width:52, height:52, borderRadius:14, background:`${s.color}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize:28, fontWeight:800, color:s.color }}>{s.value}</div>
              <div style={{ fontSize:12, color:"var(--muted)", fontWeight:500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Bookings */}
      <h3 style={{ fontSize:16, fontWeight:700, color:"#fff", marginBottom:16 }}>Recent Bookings</h3>
      <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:16, overflow:"hidden" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr style={{ background:"rgba(255,255,255,0.03)" }}>
              {["ID","Customer","Vehicle","Amount","Status"].map(h => (
                <th key={h} style={{ padding:"12px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"var(--muted)", borderBottom:"1px solid var(--border)", letterSpacing:0.8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.slice(0,5).map(b => (
              <tr key={b.id} style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                <td style={{ padding:"12px 16px", fontWeight:700, color:"#3B82F6", fontSize:13 }}>{b.id}</td>
                <td style={{ padding:"12px 16px", fontSize:13, color:"#fff", fontWeight:600 }}>{b.customer_name}</td>
                <td style={{ padding:"12px 16px", fontSize:13, color:"var(--text)" }}>{b.vehicle_name}</td>
                <td style={{ padding:"12px 16px", fontWeight:700, color:"var(--gold)" }}>${b.total}</td>
                <td style={{ padding:"12px 16px" }}><Badge status={b.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── FLEET ── */
function Fleet({ vehicles, setVehicles, notify, reload }) {
  const [showAdd, setShowAdd] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const EMPTY = { name:"", type:"car", category:"Sedan", price:"", plate:"", fuel:"Petrol", seats:"5", year:"2024", status:"available", image_url:"" };
  const [nv, setNv] = useState(EMPTY);
  const [imgPreview, setImgPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImgPreview(ev.target.result);
      setNv(n => ({ ...n, image_url: ev.target.result }));
    };
    reader.readAsDataURL(file);
  };

  const addVehicle = async () => {
    if (!nv.name || !nv.price || !nv.plate) { notify("Fill all required fields","error"); return; }
    setLoading(true);
    try {
      await api.addVehicle({ ...nv, price:+nv.price, seats:+nv.seats, year:+nv.year });
      await reload();
      setShowAdd(false);
      setNv(EMPTY);
      setImgPreview(null);
      notify("Vehicle added to fleet!");
    } catch (e) { notify(e.message, "error"); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.updateVehicle(id, { status });
      await reload();
      notify(`Status updated to ${status}`);
    } catch (e) { notify(e.message, "error"); }
  };

  const removeVehicle = async (id) => {
    try {
      await api.deleteVehicle(id);
      await reload();
      notify("Vehicle removed", "info");
    } catch (e) { notify(e.message, "error"); }
  };

  const filtered = vehicles.filter(v =>
    (filterStatus==="all"||v.status===filterStatus) && (filterType==="all"||v.type===filterType)
  );

  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <h2 className="section-title" style={{ fontSize:34, color:"#fff" }}>FLEET MANAGEMENT</h2>
        <button onClick={() => setShowAdd(true)} style={{ padding:"11px 24px", background:"var(--gold)", border:"none", borderRadius:10, color:"#0A0E1A", fontWeight:700, fontSize:14 }}>+ Add Vehicle</button>
      </div>

      {showAdd && (
        <div style={{ background:"var(--card)", border:"1px solid rgba(245,166,35,0.3)", borderRadius:16, padding:24, marginBottom:24 }}>
          <h3 style={{ fontSize:16, fontWeight:700, marginBottom:18, color:"var(--gold)" }}>New Vehicle Details</h3>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            {[["name","Vehicle Name *","text"],["plate","License Plate *","text"],["price","Price/Day ($) *","number"],["year","Year","number"],["seats","Seats","number"]].map(([k,l,t]) => (
              <div key={k}>
                <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>{l}</label>
                <input className="input-dark" type={t} value={nv[k]} onChange={e => setNv(n => ({...n,[k]:e.target.value}))} />
              </div>
            ))}
            {[["type","Type",[["car","Car"],["bike","Bike"]]],["fuel","Fuel",[["Petrol","Petrol"],["Diesel","Diesel"],["Electric","Electric"]]],["status","Status",[["available","Available"],["maintenance","Maintenance"]]]].map(([k,l,opts]) => (
              <div key={k}>
                <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>{l}</label>
                <select className="input-dark" value={nv[k]} onChange={e => setNv(n => ({...n,[k]:e.target.value}))}>
                  {opts.map(([v,lbl]) => <option key={v} value={v}>{lbl}</option>)}
                </select>
              </div>
            ))}
            {/* Category field */}
            <div>
              <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>CATEGORY</label>
              <select className="input-dark" value={nv.category} onChange={e => setNv(n => ({...n, category:e.target.value}))}>
                {["Sedan","SUV","Electric","Sport","Cruiser","Hatchback","Van"].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* Vehicle Image Upload */}
          <div style={{ marginTop:16 }}>
            <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:8, fontWeight:600 }}>VEHICLE IMAGE</label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, alignItems:"start" }}>
              <div>
                <div style={{ border:"2px dashed rgba(245,166,35,0.3)", borderRadius:12, padding:20, textAlign:"center", background:"rgba(245,166,35,0.04)", cursor:"pointer", position:"relative" }}
                  onClick={() => document.getElementById("vehicleImgInput").click()}>
                  <input id="vehicleImgInput" type="file" accept="image/*" onChange={handleImageFile} style={{ display:"none" }} />
                  {imgPreview ? (
                    <img src={imgPreview} alt="preview" style={{ width:"100%", height:100, objectFit:"cover", borderRadius:8 }} />
                  ) : (
                    <div>
                      <div style={{ fontSize:28, marginBottom:6 }}>📷</div>
                      <div style={{ fontSize:12, color:"var(--gold)", fontWeight:600 }}>Click to upload image</div>
                      <div style={{ fontSize:11, color:"var(--muted)", marginTop:4 }}>JPG, PNG, WEBP supported</div>
                    </div>
                  )}
                </div>
                {imgPreview && (
                  <button onClick={() => { setImgPreview(null); setNv(n => ({...n, image_url:""})); }}
                    style={{ marginTop:8, width:"100%", padding:"6px", background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, color:"#EF4444", fontSize:12 }}>
                    Remove Image
                  </button>
                )}
              </div>
              <div>
                <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>OR PASTE IMAGE URL</label>
                <input className="input-dark" value={imgPreview ? "" : nv.image_url}
                  onChange={e => { setNv(n => ({...n, image_url:e.target.value})); setImgPreview(null); }}
                  placeholder="https://example.com/car.jpg"
                  disabled={!!imgPreview} />
                <div style={{ fontSize:11, color:"var(--muted)", marginTop:6 }}>Upload a photo or paste a direct image link</div>
              </div>
            </div>
          </div>

          <div style={{ display:"flex", gap:12, marginTop:20 }}>
            <button onClick={addVehicle} disabled={loading} style={{ padding:"10px 24px", background:"var(--gold)", border:"none", borderRadius:9, color:"#0A0E1A", fontWeight:700 }}>
              {loading ? "Adding..." : "Add Vehicle"}
            </button>
            <button onClick={() => { setShowAdd(false); setImgPreview(null); setNv(EMPTY); }}
              style={{ padding:"10px 24px", background:"rgba(255,255,255,0.06)", border:"1px solid var(--border)", borderRadius:9, color:"var(--muted)" }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap" }}>
        {[["all","All"],["car","Cars"],["bike","Bikes"]].map(([v,l]) => (
          <button key={v} onClick={() => setFilterType(v)} className={`tab-pill ${filterType===v?"active":""}`}>{l}</button>
        ))}
        <span style={{ width:1, background:"var(--border)", margin:"0 4px" }}/>
        {[["all","All Status"],["available","Available"],["rented","Rented"],["maintenance","Maintenance"]].map(([v,l]) => (
          <button key={v} onClick={() => setFilterStatus(v)} className={`tab-pill ${filterStatus===v?"active":""}`}>{l}</button>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))", gap:20 }}>
        {filtered.map(v => (
          <div key={v.id} className="vehicle-card">
            <div style={{ position:"relative", height:160, overflow:"hidden" }}>
              <img src={v.image_url || VEHICLE_IMAGES[v.name] || FALLBACK_IMG} alt={v.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
              <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,rgba(10,14,26,0.85),transparent)" }} />
              <div style={{ position:"absolute", top:10, right:10 }}><Badge status={v.status} /></div>
            </div>
            <div style={{ padding:16 }}>
              <div style={{ fontWeight:700, fontSize:15, color:"#fff", marginBottom:4 }}>{v.name}</div>
              <div style={{ fontSize:11, color:"var(--muted)", marginBottom:10 }}>{v.plate} · {v.year} · <Stars rating={v.rating} size={11}/> {v.rating}</div>
              <div style={{ fontSize:20, fontWeight:800, color:"var(--gold)", marginBottom:12 }}>${v.price}<span style={{ fontSize:11, color:"var(--muted)", fontWeight:400 }}>/day</span></div>
              <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                {v.status!=="available"&&<button onClick={() => updateStatus(v.id,"available")} style={{ padding:"5px 12px", background:"rgba(34,197,94,0.15)", color:"#22C55E", border:"1px solid rgba(34,197,94,0.3)", borderRadius:6, fontSize:12, fontWeight:600 }}>✓ Available</button>}
                {v.status!=="maintenance"&&<button onClick={() => updateStatus(v.id,"maintenance")} style={{ padding:"5px 12px", background:"rgba(239,68,68,0.15)", color:"#EF4444", border:"1px solid rgba(239,68,68,0.3)", borderRadius:6, fontSize:12, fontWeight:600 }}>🔧 Maintenance</button>}
                <button onClick={() => removeVehicle(v.id)} style={{ padding:"5px 12px", background:"rgba(255,255,255,0.05)", color:"var(--muted)", border:"1px solid var(--border)", borderRadius:6, fontSize:12 }}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── BOOKINGS ── */
function Bookings({ bookings, notify, reload }) {
  const update = async (id, status) => {
    try {
      await api.updateBookingStatus(id, status);
      await reload();
      notify(`Booking ${id} → ${status}`);
    } catch (e) { notify(e.message, "error"); }
  };

  return (
    <div>
      <h2 className="section-title" style={{ fontSize:34, color:"#fff", marginBottom:24 }}>BOOKING MANAGEMENT</h2>
      <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:18, overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", minWidth:800 }}>
          <thead>
            <tr style={{ background:"rgba(255,255,255,0.03)" }}>
              {["ID","Customer","Vehicle","Dates","Amount","Payment","Status","Actions"].map(h => (
                <th key={h} style={{ padding:"14px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"var(--muted)", borderBottom:"1px solid var(--border)", letterSpacing:0.8, whiteSpace:"nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b.id} style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                <td style={{ padding:"14px 16px", fontSize:13, fontWeight:700, color:"#3B82F6" }}>{b.id}</td>
                <td style={{ padding:"14px 16px" }}>
                  <div style={{ fontWeight:600, fontSize:13, color:"#fff" }}>{b.customer_name}</div>
                  <div style={{ fontSize:11, color:"var(--muted)" }}>{b.pickup}</div>
                </td>
                <td style={{ padding:"14px 16px", fontSize:13, color:"var(--text)", whiteSpace:"nowrap" }}>{b.vehicle_name}</td>
                <td style={{ padding:"14px 16px" }}>
                  <div style={{ fontSize:12, color:"var(--text)", whiteSpace:"nowrap" }}>{b.start_date}</div>
                  <div style={{ fontSize:11, color:"var(--muted)" }}>{b.days}d</div>
                </td>
                <td style={{ padding:"14px 16px", fontSize:14, fontWeight:700, color:"var(--gold)" }}>${b.total}</td>
                <td style={{ padding:"14px 16px" }}><Badge status={b.payment_status||"pending"} /></td>
                <td style={{ padding:"14px 16px" }}><Badge status={b.status} /></td>
                <td style={{ padding:"14px 16px" }}>
                  <div style={{ display:"flex", gap:5 }}>
                    {b.status==="active"&&<button onClick={() => update(b.id,"completed")} style={{ padding:"4px 10px", background:"rgba(34,197,94,0.15)", color:"#22C55E", border:"1px solid rgba(34,197,94,0.3)", borderRadius:6, fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>Complete</button>}
                    {b.status==="upcoming"&&<button onClick={() => update(b.id,"active")} style={{ padding:"4px 10px", background:"rgba(59,130,246,0.15)", color:"#3B82F6", border:"1px solid rgba(59,130,246,0.3)", borderRadius:6, fontSize:11, fontWeight:700, whiteSpace:"nowrap" }}>Activate</button>}
                    {b.status!=="completed"&&b.status!=="cancelled"&&<button onClick={() => update(b.id,"cancelled")} style={{ padding:"4px 10px", background:"rgba(239,68,68,0.1)", color:"#EF4444", border:"1px solid rgba(239,68,68,0.2)", borderRadius:6, fontSize:11 }}>Cancel</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── CUSTOMERS ── */
function Customers({ customers, bookings }) {
  return (
    <div>
      <h2 className="section-title" style={{ fontSize:34, color:"#fff", marginBottom:24 }}>CUSTOMERS</h2>
      <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:18, overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse", minWidth:700 }}>
          <thead>
            <tr style={{ background:"rgba(255,255,255,0.03)" }}>
              {["Customer","Contact","License","Joined","Bookings","Spent","Status"].map(h => (
                <th key={h} style={{ padding:"14px 16px", textAlign:"left", fontSize:11, fontWeight:700, color:"var(--muted)", borderBottom:"1px solid var(--border)", letterSpacing:0.8 }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {customers.filter(c => c.role === "customer").map(c => {
              const cbs = bookings.filter(b => b.customer_id === c.id);
              const spent = cbs.filter(b => b.status === "completed").reduce((a,b) => a+b.total, 0);
              return (
                <tr key={c.id} style={{ borderBottom:"1px solid rgba(255,255,255,0.04)" }}>
                  <td style={{ padding:"14px 16px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:36, height:36, borderRadius:"50%", background:"rgba(59,130,246,0.2)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#3B82F6" }}>{c.name.split(" ").map(n=>n[0]).join("").slice(0,2)}</div>
                      <span style={{ fontWeight:600, fontSize:14, color:"#fff" }}>{c.name}</span>
                    </div>
                  </td>
                  <td style={{ padding:"14px 16px" }}>
                    <div style={{ fontSize:12, color:"var(--text)" }}>{c.email}</div>
                    <div style={{ fontSize:11, color:"var(--muted)" }}>{c.phone}</div>
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:12, fontFamily:"monospace", color:"var(--muted)" }}>{c.license || "N/A"}</td>
                  <td style={{ padding:"14px 16px", fontSize:12, color:"var(--muted)" }}>{c.joined}</td>
                  <td style={{ padding:"14px 16px", fontSize:15, fontWeight:700, color:"#fff", textAlign:"center" }}>{cbs.length}</td>
                  <td style={{ padding:"14px 16px", fontSize:14, fontWeight:700, color:"#22C55E" }}>${spent}</td>
                  <td style={{ padding:"14px 16px" }}><Badge status={c.verified?"active":"pending"} label={c.verified?"Verified":"Pending"} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── REVIEWS ── */
function Reviews({ reviews, notify, reload }) {
  const approve = async (id) => {
    try { await api.approveReview(id); await reload(); notify("Review approved!"); }
    catch (e) { notify(e.message, "error"); }
  };
  const remove = async (id) => {
    try { await api.deleteReview(id); await reload(); notify("Review deleted", "info"); }
    catch (e) { notify(e.message, "error"); }
  };

  return (
    <div>
      <h2 className="section-title" style={{ fontSize:34, color:"#fff", marginBottom:24 }}>REVIEWS</h2>
      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {reviews.map(r => (
          <div key={r.id} style={{ background:"var(--card)", border:`1px solid ${r.approved ? "var(--border)" : "rgba(245,166,35,0.3)"}`, borderRadius:16, padding:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:10 }}>
              <div>
                <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                  <span style={{ fontWeight:700, color:"#fff" }}>{r.customer_name}</span>
                  <span style={{ fontSize:13, color:"var(--muted)" }}>on {r.vehicle_name}</span>
                  <Stars rating={r.rating} size={13} />
                  <Badge status={r.approved?"active":"pending"} label={r.approved?"Approved":"Pending"} />
                </div>
                <p style={{ color:"var(--text)", fontSize:14, fontStyle:"italic" }}>"{r.comment}"</p>
                <div style={{ fontSize:11, color:"var(--muted)", marginTop:6 }}>{r.date}</div>
              </div>
              <div style={{ display:"flex", gap:8 }}>
                {!r.approved && <button onClick={() => approve(r.id)} style={{ padding:"6px 16px", background:"rgba(34,197,94,0.15)", color:"#22C55E", border:"1px solid rgba(34,197,94,0.3)", borderRadius:8, fontSize:12, fontWeight:700 }}>Approve</button>}
                <button onClick={() => remove(r.id)} style={{ padding:"6px 14px", background:"rgba(239,68,68,0.1)", color:"#EF4444", border:"1px solid rgba(239,68,68,0.2)", borderRadius:8, fontSize:12 }}>Delete</button>
              </div>
            </div>
          </div>
        ))}
        {reviews.length === 0 && <div style={{ textAlign:"center", padding:60, color:"var(--muted)" }}>No reviews yet</div>}
      </div>
    </div>
  );
}

/* ── GPS ── */
function GPS({ bookings }) {
  const active = bookings.filter(b => b.status === "active" && b.gps_location);
  const [selected, setSelected] = useState(active[0]?.id || null);
  const sel = active.find(b => b.id === selected);

  const locations = [
    { name:"Colombo Fort", lat:6.934, lng:79.850 },
    { name:"Galle Road",   lat:6.897, lng:79.861 },
    { name:"Kandy City",   lat:7.291, lng:80.636 },
    { name:"Airport",      lat:7.180, lng:79.884 },
  ];

  return (
    <div>
      <h2 className="section-title" style={{ fontSize:34, color:"#fff", marginBottom:8 }}>GPS TRACKING</h2>
      <p style={{ color:"var(--muted)", fontSize:14, marginBottom:24 }}>Live location of all active rentals</p>
      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:24 }}>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {active.map(b => (
            <div key={b.id} onClick={() => setSelected(b.id)}
              style={{ background:selected===b.id?"rgba(245,166,35,0.12)":"var(--card)", border:`1px solid ${selected===b.id?"rgba(245,166,35,0.4)":"var(--border)"}`, borderRadius:14, padding:16, cursor:"pointer", transition:"all 0.2s" }}>
              <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8 }}>
                <span className="gps-dot"></span>
                <span style={{ fontWeight:700, fontSize:14, color:"#fff" }}>{b.id}</span>
              </div>
              <div style={{ fontWeight:600, fontSize:13, color:selected===b.id?"var(--gold)":"var(--text)" }}>{b.vehicle_name}</div>
              <div style={{ fontSize:12, color:"var(--muted)", marginTop:4 }}>👤 {b.customer_name}</div>
              <div style={{ fontSize:12, color:"var(--muted)" }}>📍 {b.gps_location}</div>
            </div>
          ))}
          {active.length === 0 && <div style={{ color:"var(--muted)", fontSize:14, padding:16, textAlign:"center" }}>No active GPS-tracked vehicles</div>}
        </div>

        <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:18, overflow:"hidden" }}>
          <div style={{ position:"relative", height:340, background:"linear-gradient(135deg,#0d1b2a 0%,#1a2b3c 100%)", overflow:"hidden" }}>
            {[...Array(8)].map((_,i) => (
              <div key={i} style={{ position:"absolute", left:0, right:0, top:`${i*14.3}%`, height:"1px", background:"rgba(255,255,255,0.04)" }}/>
            ))}
            {[...Array(10)].map((_,i) => (
              <div key={i} style={{ position:"absolute", top:0, bottom:0, left:`${i*11.1}%`, width:"1px", background:"rgba(255,255,255,0.04)" }}/>
            ))}
            <div style={{ position:"absolute", top:"40%", left:0, right:0, height:2, background:"rgba(255,255,255,0.06)" }}/>
            <div style={{ position:"absolute", left:"30%", top:0, bottom:0, width:2, background:"rgba(255,255,255,0.06)" }}/>
            <div style={{ position:"absolute", top:12, left:16, fontSize:11, color:"rgba(255,255,255,0.3)", fontWeight:600, letterSpacing:1 }}>SRI LANKA · WESTERN PROVINCE</div>

            {locations.map((loc,i) => {
              const x = ((loc.lng - 79.8) / 0.9) * 80 + 10;
              const y = ((7.3 - loc.lat) / 0.5) * 70 + 10;
              const isActive = sel?.gps_location === loc.name;
              return (
                <div key={i} style={{ position:"absolute", left:`${x}%`, top:`${y}%`, transform:"translate(-50%,-100%)" }}>
                  <div style={{ width:isActive?16:10, height:isActive?16:10, borderRadius:"50%", background:isActive?"#F5A623":"rgba(34,197,94,0.6)", border:`2px solid ${isActive?"#FFD166":"rgba(34,197,94,0.8)"}`, boxShadow:isActive?"0 0 15px rgba(245,166,35,0.6)":"none", transition:"all 0.3s" }}/>
                  {isActive && <div style={{ fontSize:10, color:"var(--gold)", fontWeight:700, whiteSpace:"nowrap", marginTop:2, textShadow:"0 0 10px rgba(245,166,35,0.8)" }}>{loc.name}</div>}
                </div>
              );
            })}
          </div>
          {sel && (
            <div style={{ padding:20 }}>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
                {[["Vehicle",sel.vehicle_name],["Customer",sel.customer_name],["Location",sel.gps_location]].map(([l,v]) => (
                  <div key={l} style={{ background:"rgba(255,255,255,0.04)", borderRadius:10, padding:"12px 14px" }}>
                    <div style={{ fontSize:11, color:"var(--muted)", marginBottom:4 }}>{l}</div>
                    <div style={{ fontSize:14, fontWeight:700, color:"#fff" }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
