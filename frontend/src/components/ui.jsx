export const VEHICLE_IMAGES = {
  "Toyota Camry":         "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=240&fit=crop",
  "Honda Civic":          "https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=400&h=240&fit=crop",
  "Ford Explorer":        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&h=240&fit=crop",
  "BMW X5":               "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=240&fit=crop",
  "Tesla Model 3":        "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400&h=240&fit=crop",
  "Yamaha MT-15":         "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=240&fit=crop",
  "Honda CB500":          "https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?w=400&h=240&fit=crop",
  "Royal Enfield Bullet": "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?w=400&h=240&fit=crop",
  "Kawasaki Ninja":       "https://images.unsplash.com/photo-1609630875171-b1321377ee65?w=400&h=240&fit=crop",
  "Toyota Fortuner":      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=240&fit=crop",
};
export const FALLBACK_IMG = "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?w=800&h=500&fit=crop";

export const STATUS_COLORS = {
  available:  { bg:"rgba(34,197,94,0.15)",  text:"#22C55E", border:"rgba(34,197,94,0.3)" },
  rented:     { bg:"rgba(245,166,35,0.15)", text:"#F5A623", border:"rgba(245,166,35,0.3)" },
  maintenance:{ bg:"rgba(239,68,68,0.15)",  text:"#EF4444", border:"rgba(239,68,68,0.3)" },
  active:     { bg:"rgba(59,130,246,0.15)", text:"#3B82F6", border:"rgba(59,130,246,0.3)" },
  completed:  { bg:"rgba(34,197,94,0.15)",  text:"#22C55E", border:"rgba(34,197,94,0.3)" },
  upcoming:   { bg:"rgba(139,92,246,0.15)", text:"#8B5CF6", border:"rgba(139,92,246,0.3)" },
  cancelled:  { bg:"rgba(239,68,68,0.15)",  text:"#EF4444", border:"rgba(239,68,68,0.3)" },
  paid:       { bg:"rgba(34,197,94,0.15)",  text:"#22C55E", border:"rgba(34,197,94,0.3)" },
  pending:    { bg:"rgba(245,166,35,0.15)", text:"#F5A623", border:"rgba(245,166,35,0.3)" },
};

export function Badge({ status, label }) {
  const s = STATUS_COLORS[status] || { bg:"rgba(148,163,184,0.15)", text:"#94A3B8", border:"rgba(148,163,184,0.3)" };
  return (
    <span className="badge" style={{ background:s.bg, color:s.text, border:`1px solid ${s.border}` }}>
      {(label || status).toUpperCase()}
    </span>
  );
}

export function Stars({ rating, size = 14 }) {
  return (
    <span style={{ fontSize:size }}>
      {[1,2,3,4,5].map(i => (
        <span key={i} className={i <= Math.round(rating) ? "star-active" : "star-inactive"}>★</span>
      ))}
    </span>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  const colors = { success:"#22C55E", error:"#EF4444", info:"#3B82F6" };
  return (
    <div style={{ position:"fixed", top:20, right:20, zIndex:9999, background:"#1C2333", border:`1px solid ${colors[toast.type]||colors.info}`, color:"#F1F5F9", padding:"14px 20px", borderRadius:12, fontSize:14, fontWeight:500, display:"flex", alignItems:"center", gap:10, boxShadow:"0 8px 32px rgba(0,0,0,0.4)", animation:"fadeUp 0.3s ease", maxWidth:320 }}>
      <span style={{ color:colors[toast.type]||colors.info, fontSize:18 }}>
        {toast.type==="success"?"✓":toast.type==="error"?"✕":"ℹ"}
      </span>
      {toast.msg}
    </div>
  );
}

export function Spinner({ size=20 }) {
  return <div className="spinner" style={{ width:size, height:size }} />;
}

export function useToast() {
  const [toast, setToast] = useState(null);
  const notify = (msg, type="success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };
  return { toast, notify };
}

// Re-export useState for convenience
import { useState } from "react";
