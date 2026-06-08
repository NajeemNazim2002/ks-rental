import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight:"100vh", background:"#0A0E1A", display:"flex", alignItems:"center", justifyContent:"center", flexDirection:"column", gap:16, padding:24 }}>
          <div style={{ fontSize:48 }}>⚠️</div>
          <div style={{ color:"#F5A623", fontSize:20, fontWeight:700, fontFamily:"Outfit,sans-serif" }}>Something went wrong</div>
          <div style={{ color:"#94A3B8", fontSize:14, fontFamily:"Outfit,sans-serif", textAlign:"center", maxWidth:400 }}>
            {this.state.error?.message || "An unexpected error occurred."}
          </div>
          <button onClick={() => window.location.reload()} style={{ marginTop:8, padding:"10px 28px", background:"#F5A623", border:"none", borderRadius:10, color:"#0A0E1A", fontWeight:700, fontSize:14, cursor:"pointer" }}>
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
