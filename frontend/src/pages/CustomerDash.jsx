import { useState, useEffect } from "react";
import { api } from "../api/client";
import { Badge, Stars, VEHICLE_IMAGES, FALLBACK_IMG } from "../components/ui";
import { BookingModal, PaymentModal, ReviewModal } from "../components/Modals";

const TABS = ["Browse Vehicles","My Bookings","My Reviews","My Profile"];

export default function CustomerDash({ user, notify, logout, setPage }) {
  const [tab, setTab] = useState(0);
  const [vehicles, setVehicles] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [bookingModal, setBookingModal] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [v, b, r] = await Promise.all([api.getVehicles(), api.getBookings(), api.getMyReviews()]);
      setVehicles(Array.isArray(v) ? v : []);
      setBookings(Array.isArray(b) ? b : []);
      setMyReviews(Array.isArray(r) ? r : []);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const filteredVehicles = vehicles.filter(v =>
    (filterType === "all" || v.type === filterType) && v.status === "available"
  );

  const myBookings = bookings.filter(b => b.customer_id === user.id);

  return (
    <div style={{ minHeight:"100vh", background:"var(--dark)" }}>
      {/* TOP NAV */}
      <nav style={{ background:"var(--dark2)", borderBottom:"1px solid var(--border)", padding:"0 32px", height:66, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <img src="/logo.jpg" alt="KS Rent Service" style={{ height:42, width:42, objectFit:"contain", borderRadius:8 }} />
          <div>
            <div style={{ fontFamily:"'Bebas Neue',sans-serif", fontSize:20, letterSpacing:3, color:"#fff", lineHeight:1 }}>KS RENTAL</div>
            <div style={{ fontSize:9, color:"var(--gold)", fontWeight:600, letterSpacing:1.5 }}>UNLOCK YOUR JOURNEY</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:20 }}>
          <span style={{ fontSize:13, color:"var(--muted)" }}>👤 {user.name}</span>
          <button onClick={logout} style={{ padding:"7px 18px", background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.3)", borderRadius:8, color:"#EF4444", fontWeight:600, fontSize:13 }}>Logout</button>
        </div>
      </nav>

      <div style={{ maxWidth:1200, margin:"0 auto", padding:"32px 24px" }}>
        {/* TABS */}
        <div style={{ display:"flex", gap:10, marginBottom:32, flexWrap:"wrap" }}>
          {TABS.map((t, i) => (
            <button key={t} onClick={() => setTab(i)} className={`tab-pill ${tab===i?"active":""}`}>{t}</button>
          ))}
        </div>

        {/* ── BROWSE VEHICLES ── */}
        {tab === 0 && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24, flexWrap:"wrap", gap:12 }}>
              <h2 className="section-title" style={{ fontSize:34, color:"#fff" }}>AVAILABLE VEHICLES</h2>
              <div style={{ display:"flex", gap:8 }}>
                {[["all","All"],["car","Cars"],["bike","Bikes"]].map(([v,l]) => (
                  <button key={v} onClick={() => setFilterType(v)} className={`tab-pill ${filterType===v?"active":""}`}>{l}</button>
                ))}
              </div>
            </div>
            {loading ? (
              <div style={{ textAlign:"center", padding:60 }}><span className="spinner" style={{width:40,height:40,margin:"0 auto",display:"block"}} /></div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(270px,1fr))", gap:22 }}>
                {filteredVehicles.map(v => (
                  <div key={v.id} className="vehicle-card">
                    <div style={{ position:"relative", height:165, overflow:"hidden" }}>
                      <img src={v.image_url || VEHICLE_IMAGES[v.name] || FALLBACK_IMG} alt={v.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                      <div style={{ position:"absolute", inset:0, background:"linear-gradient(to top,rgba(10,14,26,0.85),transparent)" }} />
                      <div style={{ position:"absolute", top:10, right:10 }}><Badge status={v.status} /></div>
                    </div>
                    <div style={{ padding:16 }}>
                      <div style={{ fontWeight:700, fontSize:15, color:"#fff", marginBottom:4 }}>{v.name}</div>
                      <div style={{ fontSize:11, color:"var(--muted)", marginBottom:10 }}>{v.plate} · {v.year} · {v.category} · <Stars rating={v.rating} size={11}/> {v.rating}</div>
                      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:6, marginBottom:14 }}>
                        {[["⛽",v.fuel],["💺",`${v.seats} seats`],["🗓️",v.year]].map(([icon,val]) => (
                          <div key={val} style={{ background:"rgba(255,255,255,0.04)", borderRadius:7, padding:"6px 8px", fontSize:11, color:"var(--muted)", textAlign:"center" }}>{icon} {val}</div>
                        ))}
                      </div>
                      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                        <div style={{ fontSize:22, fontWeight:800, color:"var(--gold)" }}>${v.price}<span style={{ fontSize:11, color:"var(--muted)", fontWeight:400 }}>/day</span></div>
                        <button onClick={() => setBookingModal(v)} style={{ padding:"9px 18px", background:"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:9, color:"#0A0E1A", fontWeight:700, fontSize:13 }}>Book Now</button>
                      </div>
                    </div>
                  </div>
                ))}
                {filteredVehicles.length === 0 && (
                  <div style={{ gridColumn:"1/-1", textAlign:"center", padding:60, color:"var(--muted)" }}>No available vehicles in this category</div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── MY BOOKINGS ── */}
        {tab === 1 && (
          <div>
            <h2 className="section-title" style={{ fontSize:34, color:"#fff", marginBottom:24 }}>MY BOOKINGS</h2>
            {myBookings.length === 0 ? (
              <div style={{ textAlign:"center", padding:60, color:"var(--muted)" }}>
                <div style={{ fontSize:48, marginBottom:16 }}>🚗</div>
                <p>No bookings yet. Browse vehicles to get started!</p>
                <button onClick={() => setTab(0)} style={{ marginTop:16, padding:"10px 24px", background:"var(--gold)", border:"none", borderRadius:10, color:"#0A0E1A", fontWeight:700 }}>Browse Vehicles</button>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {myBookings.map(b => (
                  <div key={b.id} style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:16, padding:22 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                      <div>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:6 }}>
                          <span style={{ fontWeight:800, fontSize:16, color:"var(--gold)" }}>{b.id}</span>
                          <Badge status={b.status} />
                          <Badge status={b.payment_status || "pending"} />
                        </div>
                        <div style={{ fontWeight:700, fontSize:17, color:"#fff", marginBottom:4 }}>{b.vehicle_name}</div>
                        <div style={{ fontSize:13, color:"var(--muted)" }}>📅 {b.start_date} → {b.end_date} · {b.days} day(s)</div>
                        <div style={{ fontSize:13, color:"var(--muted)" }}>📍 {b.pickup} → {b.dropoff}</div>
                      </div>
                      <div style={{ textAlign:"right" }}>
                        <div style={{ fontSize:26, fontWeight:800, color:"var(--gold)" }}>${b.total}</div>
                        <div style={{ fontSize:12, color:"var(--muted)" }}>{b.payment_method || "Unpaid"}</div>
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:8, marginTop:16, flexWrap:"wrap" }}>
                      {b.payment_status === "pending" && (
                        <button onClick={() => setPayModal(b)} style={{ padding:"7px 16px", background:"rgba(245,166,35,0.15)", border:"1px solid rgba(245,166,35,0.3)", borderRadius:8, color:"var(--gold)", fontWeight:700, fontSize:13 }}>💳 Pay Now</button>
                      )}
                      {b.status === "completed" && (
                        <button onClick={() => setReviewModal(b)} style={{ padding:"7px 16px", background:"rgba(139,92,246,0.15)", border:"1px solid rgba(139,92,246,0.3)", borderRadius:8, color:"#8B5CF6", fontWeight:700, fontSize:13 }}>⭐ Leave Review</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MY REVIEWS ── */}
        {tab === 2 && (
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24, flexWrap:"wrap", gap:12 }}>
              <h2 className="section-title" style={{ fontSize:34, color:"#fff" }}>MY REVIEWS</h2>
              <div style={{ fontSize:13, color:"var(--muted)" }}>{myReviews.length} review{myReviews.length !== 1 ? "s" : ""} submitted</div>
            </div>
            {loading ? (
              <div style={{ textAlign:"center", padding:60 }}><span className="spinner" style={{width:40,height:40,margin:"0 auto",display:"block"}} /></div>
            ) : myReviews.length === 0 ? (
              <div style={{ textAlign:"center", padding:60, color:"var(--muted)" }}>
                <div style={{ fontSize:48, marginBottom:16 }}>⭐</div>
                <p style={{ marginBottom:8 }}>No reviews yet.</p>
                <p style={{ fontSize:13 }}>Complete a booking to leave a review.</p>
                <button onClick={() => setTab(1)} style={{ marginTop:16, padding:"10px 24px", background:"var(--gold)", border:"none", borderRadius:10, color:"#0A0E1A", fontWeight:700 }}>View My Bookings</button>
              </div>
            ) : (
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {myReviews.map(r => (
                  <div key={r.id} style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:16, padding:22 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                      <div style={{ flex:1 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:8 }}>
                          <span style={{ fontWeight:800, fontSize:16, color:"var(--gold)" }}>{r.vehicle_name}</span>
                          <span style={{ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
                            background: r.approved ? "rgba(34,197,94,0.15)" : "rgba(245,166,35,0.15)",
                            color: r.approved ? "#22C55E" : "#F5A623",
                            border: `1px solid ${r.approved ? "rgba(34,197,94,0.3)" : "rgba(245,166,35,0.3)"}` }}>
                            {r.approved ? "✓ Approved" : "⏳ Pending"}
                          </span>
                        </div>
                        <div style={{ display:"flex", gap:2, marginBottom:10 }}>
                          {[1,2,3,4,5].map(s => (
                            <span key={s} style={{ fontSize:18, color: s <= r.rating ? "#F5A623" : "#374151" }}>★</span>
                          ))}
                          <span style={{ marginLeft:6, fontSize:13, color:"var(--muted)", alignSelf:"center" }}>{r.rating}/5</span>
                        </div>
                        <p style={{ fontSize:14, color:"rgba(255,255,255,0.8)", lineHeight:1.6, margin:0 }}>{r.comment}</p>
                      </div>
                      <div style={{ textAlign:"right", minWidth:80 }}>
                        <div style={{ fontSize:12, color:"var(--muted)" }}>📅 {r.date}</div>
                      </div>
                    </div>
                    {!r.approved && (
                      <div style={{ marginTop:14, padding:"10px 14px", background:"rgba(245,166,35,0.07)", borderRadius:10, fontSize:12, color:"var(--muted)", borderLeft:"3px solid rgba(245,166,35,0.4)" }}>
                        Your review is awaiting admin approval before it appears publicly.
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── MY PROFILE ── */}
        {tab === 3 && (
          <div>
            <h2 className="section-title" style={{ fontSize:34, color:"#fff", marginBottom:24 }}>MY PROFILE</h2>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24 }}>
              <div style={{ background:"var(--card)", border:"1px solid var(--border)", borderRadius:18, padding:28 }}>
                <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:24 }}>
                  <div style={{ width:70, height:70, borderRadius:"50%", background:"linear-gradient(135deg,#F5A623,#FFD166)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, fontWeight:800, color:"#0A0E1A" }}>{user.name[0]}</div>
                  <div>
                    <div style={{ fontWeight:800, fontSize:20, color:"#fff" }}>{user.name}</div>
                    <div style={{ fontSize:13, color:"var(--muted)" }}>Customer Account</div>
                    <Badge status={user.verified?"active":"pending"} label={user.verified?"✓ Verified":"Pending Verification"} />
                  </div>
                </div>
                {[["📧","Email",user.email],["📱","Phone",user.phone||"Not set"],["🪪","License",user.license||"Not set"],["📅","Member Since",user.joined]].map(([icon,l,v]) => (
                  <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"12px 0", borderBottom:"1px solid var(--border)" }}>
                    <span style={{ fontSize:14, color:"var(--muted)" }}>{icon} {l}</span>
                    <span style={{ fontSize:14, fontWeight:600, color:"#fff" }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
                {[
                  ["Total Bookings", myBookings.length, "#3B82F6"],
                  ["Active / Upcoming", myBookings.filter(b=>b.status==="active"||b.status==="upcoming").length, "#F5A623"],
                  ["Completed", myBookings.filter(b=>b.status==="completed").length, "#22C55E"],
                  ["Total Spent", `$${myBookings.filter(b=>b.status==="completed").reduce((a,b)=>a+b.total,0)}`, "#8B5CF6"],
                ].map(([l,v,c]) => (
                  <div key={l} className="stat-card" style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontSize:14, color:"var(--muted)" }}>{l}</span>
                    <span style={{ fontSize:22, fontWeight:800, color:c }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      {bookingModal && (
        <BookingModal vehicle={bookingModal} notify={notify} onClose={() => setBookingModal(null)}
          onSuccess={b => { setBookingModal(null); setPayModal(b); loadData(); }} />
      )}
      {payModal && (
        <PaymentModal booking={payModal} notify={notify} onClose={() => setPayModal(null)}
          onSuccess={() => { loadData(); }} />
      )}
      {reviewModal && (
        <ReviewModal booking={reviewModal} notify={notify} onClose={() => setReviewModal(null)}
          onSuccess={() => { loadData(); setTab(2); }} />
      )}
    </div>
  );
}
