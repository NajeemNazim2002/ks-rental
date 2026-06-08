import { useState } from "react";
import { api } from "../api/client";
import { VEHICLE_IMAGES, FALLBACK_IMG } from "./ui";

export function BookingModal({ vehicle, onClose, onSuccess, notify }) {
  const [form, setForm] = useState({ startDate:"", endDate:"", pickup:"Main Office", dropoff:"Main Office", notes:"" });
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const days = form.startDate && form.endDate
    ? Math.max(1, Math.floor((new Date(form.endDate) - new Date(form.startDate)) / (1000*60*60*24)))
    : 0;
  const total = days * vehicle.price;

  const submit = async () => {
    if (!form.startDate || !form.endDate) { notify("Please select dates", "error"); return; }
    if (new Date(form.endDate) <= new Date(form.startDate)) { notify("End date must be after start", "error"); return; }
    setLoading(true);
    try {
      const booking = await api.createBooking({
        vehicle_id: vehicle.id,
        start_date: form.startDate,
        end_date: form.endDate,
        pickup: form.pickup,
        dropoff: form.dropoff,
        notes: form.notes,
      });
      notify(`Booking ${booking.id} confirmed! Proceed to payment.`);
      onSuccess(booking);
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const locations = ["Main Office","Airport","City Center","Hotel Galle","Kandy Station","Negombo"];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:22 }}>
          <div>
            <h3 style={{ fontSize:20, fontWeight:800, color:"#fff" }}>Book Vehicle</h3>
            <div style={{ fontSize:13, color:"var(--muted)", marginTop:3 }}>{vehicle.name} · <span style={{ color:"var(--gold)", fontWeight:700 }}>${vehicle.price}/day</span></div>
          </div>
          <button onClick={onClose} style={{ background:"rgba(255,255,255,0.08)", border:"none", color:"var(--muted)", width:32, height:32, borderRadius:8, fontSize:18 }}>×</button>
        </div>
        <img src={VEHICLE_IMAGES[vehicle.name] || FALLBACK_IMG} alt="" style={{ width:"100%", height:140, objectFit:"cover", borderRadius:12, marginBottom:20 }} />

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
          {[["startDate","Pickup Date"],["endDate","Return Date"]].map(([k,l]) => (
            <div key={k}>
              <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>{l}</label>
              <input className="input-dark" type="date" value={form[k]} onChange={set(k)} min={new Date().toISOString().split("T")[0]} />
            </div>
          ))}
        </div>

        {["pickup","dropoff"].map(k => (
          <div key={k} style={{ marginBottom:14 }}>
            <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>{k === "pickup" ? "PICKUP LOCATION" : "DROP-OFF LOCATION"}</label>
            <select className="input-dark" value={form[k]} onChange={set(k)}>
              {locations.map(loc => <option key={loc}>{loc}</option>)}
            </select>
          </div>
        ))}

        {days > 0 && (
          <div style={{ background:"rgba(245,166,35,0.1)", border:"1px solid rgba(245,166,35,0.2)", borderRadius:12, padding:"14px 16px", marginBottom:18 }}>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:13, color:"rgba(255,255,255,0.6)", marginBottom:6 }}>
              <span>{days} day(s) × ${vehicle.price}/day</span><span>${total}</span>
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:18, fontWeight:800, color:"var(--gold)" }}>
              <span>Total</span><span>${total}</span>
            </div>
          </div>
        )}

        <button onClick={submit} disabled={loading || days === 0} style={{ width:"100%", padding:"14px", background: days===0 ? "rgba(245,166,35,0.3)" : "linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:12, color:"#0A0E1A", fontWeight:800, fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
          {loading ? <><span className="spinner" style={{width:18,height:18}} /> Processing...</> : "Confirm & Pay →"}
        </button>
      </div>
    </div>
  );
}

export function PaymentModal({ booking, onClose, onSuccess, notify }) {
  const [method, setMethod] = useState("card");
  const [card, setCard] = useState({ number:"", name:"", expiry:"", cvv:"" });
  const [paypal, setPaypal] = useState({ email:"" });
  const [step, setStep] = useState(1);
  const [processing, setProcessing] = useState(false);

  const pay = async () => {
    if (method === "card" && (!card.number || !card.name || !card.expiry || !card.cvv)) {
      notify("Fill all card details", "error"); return;
    }
    if (method === "paypal" && !paypal.email) {
      notify("Enter PayPal email", "error"); return;
    }
    setProcessing(true);
    // Simulate payment processing delay
    await new Promise(r => setTimeout(r, 2000));
    try {
      await api.payBooking(booking.id, method);
      setStep(2);
      onSuccess && onSuccess();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && !processing && onClose()}>
      <div className="modal-box" style={{ maxWidth:440 }}>
        {step === 2 ? (
          <div style={{ textAlign:"center", padding:"20px 0" }}>
            <div style={{ fontSize:60, marginBottom:16 }}>✅</div>
            <h3 style={{ fontSize:22, fontWeight:800, color:"#22C55E", marginBottom:8 }}>Payment Successful!</h3>
            <p style={{ color:"var(--muted)", marginBottom:8 }}>Booking <strong style={{ color:"#fff" }}>{booking.id}</strong> confirmed.</p>
            <p style={{ fontSize:24, fontWeight:800, color:"var(--gold)", marginBottom:24 }}>${booking.total} paid via {method}</p>
            <div style={{ background:"rgba(34,197,94,0.1)", border:"1px solid rgba(34,197,94,0.2)", borderRadius:12, padding:16, marginBottom:24, fontSize:13, color:"rgba(255,255,255,0.7)" }}>
              📧 Confirmation sent to your registered address
            </div>
            <button onClick={onClose} style={{ padding:"12px 32px", background:"var(--gold)", border:"none", borderRadius:10, color:"#0A0E1A", fontWeight:800 }}>Done</button>
          </div>
        ) : (
          <>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:22 }}>
              <h3 style={{ fontSize:18, fontWeight:800, color:"#fff" }}>💳 Secure Payment</h3>
              <button onClick={onClose} style={{ background:"rgba(255,255,255,0.08)", border:"none", color:"var(--muted)", width:32, height:32, borderRadius:8, fontSize:18 }}>×</button>
            </div>
            <div style={{ background:"rgba(245,166,35,0.1)", border:"1px solid rgba(245,166,35,0.2)", borderRadius:12, padding:"12px 16px", marginBottom:20 }}>
              <div style={{ fontSize:12, color:"var(--muted)" }}>{booking.vehicle_name} · {booking.days} day(s)</div>
              <div style={{ fontSize:22, fontWeight:800, color:"var(--gold)" }}>${booking.total}</div>
            </div>
            <div style={{ display:"flex", gap:10, marginBottom:20 }}>
              {[["card","💳 Card"],["paypal","🔵 PayPal"]].map(([v,l]) => (
                <button key={v} onClick={() => setMethod(v)} style={{ flex:1, padding:"11px", border:`1px solid ${method===v?"var(--gold)":"var(--border)"}`, background:method===v?"rgba(245,166,35,0.1)":"transparent", borderRadius:10, color:method===v?"var(--gold)":"var(--muted)", fontWeight:method===v?700:400, fontSize:14 }}>{l}</button>
              ))}
            </div>
            {method === "card" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {[["number","CARD NUMBER","1234 5678 9012 3456",19],["name","CARDHOLDER NAME","John Doe",null]].map(([k,l,ph,max]) => (
                  <div key={k}>
                    <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>{l}</label>
                    <input className="input-dark" value={card[k]} onChange={e => setCard(c => ({...c,[k]:e.target.value}))} placeholder={ph} maxLength={max} />
                  </div>
                ))}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                  <div>
                    <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>EXPIRY</label>
                    <input className="input-dark" value={card.expiry} onChange={e => setCard(c => ({...c,expiry:e.target.value}))} placeholder="MM/YY" maxLength={5} />
                  </div>
                  <div>
                    <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>CVV</label>
                    <input className="input-dark" type="password" value={card.cvv} onChange={e => setCard(c => ({...c,cvv:e.target.value}))} placeholder="•••" maxLength={4} />
                  </div>
                </div>
              </div>
            )}
            {method === "paypal" && (
              <div>
                <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:5, fontWeight:600 }}>PAYPAL EMAIL</label>
                <input className="input-dark" type="email" value={paypal.email} onChange={e => setPaypal({email:e.target.value})} placeholder="you@paypal.com" />
              </div>
            )}
            <button onClick={pay} disabled={processing} style={{ marginTop:20, width:"100%", padding:"14px", background:processing?"rgba(245,166,35,0.4)":"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:12, color:"#0A0E1A", fontWeight:800, fontSize:16, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
              {processing ? <><span className="spinner" style={{width:18,height:18}} /> Processing...</> : `Pay $${booking.total}`}
            </button>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:6, marginTop:12, fontSize:11, color:"var(--muted)" }}>
              🔒 SSL Encrypted · PCI-DSS Compliant
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function ReviewModal({ booking, onClose, notify, onSuccess }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!comment.trim()) { notify("Please write a comment","error"); return; }
    setLoading(true);
    try {
      await api.addReview({ vehicle_id: booking.vehicle_id, vehicle_name: booking.vehicle_name, rating, comment });
      notify("Review submitted! Pending approval.");
      onSuccess && onSuccess();
      onClose();
    } catch (e) {
      notify(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth:400 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:20 }}>
          <h3 style={{ fontSize:18, fontWeight:800, color:"#fff" }}>Rate Your Experience</h3>
          <button onClick={onClose} style={{ background:"rgba(255,255,255,0.08)", border:"none", color:"var(--muted)", width:32, height:32, borderRadius:8, fontSize:18 }}>×</button>
        </div>
        <div style={{ fontSize:14, color:"var(--muted)", marginBottom:18 }}>Reviewing: <strong style={{ color:"var(--gold)" }}>{booking.vehicle_name}</strong></div>
        <div style={{ display:"flex", justifyContent:"center", gap:6, marginBottom:20 }}>
          {[1,2,3,4,5].map(s => (
            <button key={s} onMouseEnter={() => setHover(s)} onMouseLeave={() => setHover(0)} onClick={() => setRating(s)}
              style={{ background:"none", border:"none", fontSize:36, cursor:"pointer", color:(hover||rating)>=s?"#F5A623":"#374151", transition:"all 0.15s", transform:(hover||rating)>=s?"scale(1.15)":"scale(1)" }}>★</button>
          ))}
        </div>
        <div style={{ textAlign:"center", fontSize:14, color:"var(--gold)", fontWeight:600, marginBottom:16 }}>
          {["","Terrible","Poor","Average","Good","Excellent!"][hover||rating]}
        </div>
        <div style={{ marginBottom:18 }}>
          <label style={{ fontSize:12, color:"var(--muted)", display:"block", marginBottom:6, fontWeight:600 }}>YOUR REVIEW</label>
          <textarea className="input-dark" value={comment} onChange={e => setComment(e.target.value)} rows={4} placeholder="Share your experience..." style={{ resize:"none" }} />
        </div>
        <button onClick={submit} disabled={loading} style={{ width:"100%", padding:"13px", background:"linear-gradient(135deg,#F5A623,#FFD166)", border:"none", borderRadius:12, color:"#0A0E1A", fontWeight:800, fontSize:15, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
          {loading ? <><span className="spinner" style={{width:18,height:18}} /> Submitting...</> : "Submit Review ⭐"}
        </button>
      </div>
    </div>
  );
}
