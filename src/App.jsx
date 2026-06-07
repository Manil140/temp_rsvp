import { useState, useEffect } from "react";
import { db } from "./firebase";
import { ref, onValue, push, remove } from "firebase/database";

// ── Botanical Corner Decoration ────────────────────────────────────────────
function CornerDeco({ pos }) {
  const base = { position: "absolute", width: 128, height: 128, opacity: 0.62, pointerEvents: "none" };
  const placement = {
    tl: { top: 0, left: 0, transform: "none" },
    tr: { top: 0, right: 0, transform: "scaleX(-1)" },
    bl: { bottom: 0, left: 0, transform: "scaleY(-1)" },
    br: { bottom: 0, right: 0, transform: "scale(-1,-1)" },
  }[pos];
  return (
    <svg style={{ ...base, ...placement }} viewBox="0 0 130 130" fill="none">
      <path d="M8 122 Q8 8 122 8" stroke="#C4714A" strokeWidth="0.8" opacity="0.28" />
      <ellipse cx="16" cy="96" rx="11" ry="20" fill="#7A8C6E" opacity="0.52" transform="rotate(-42 16 96)" />
      <ellipse cx="30" cy="73" rx="9"  ry="16" fill="#7A8C6E" opacity="0.42" transform="rotate(-22 30 73)" />
      <ellipse cx="50" cy="52" rx="10" ry="17" fill="#C5D4BC" opacity="0.52" transform="rotate(8 50 52)" />
      <ellipse cx="74" cy="32" rx="8"  ry="14" fill="#7A8C6E" opacity="0.48" transform="rotate(28 74 32)" />
      <ellipse cx="98" cy="16" rx="7"  ry="12" fill="#7A8C6E" opacity="0.38" transform="rotate(48 98 16)" />
      <circle cx="10" cy="110" r="5"   fill="#D4A0A0" opacity="0.68" />
      <circle cx="10" cy="110" r="2.2" fill="#C4714A" opacity="0.72" />
      <circle cx="65" cy="42" r="3.5"  fill="#C9A84C" opacity="0.52" />
      <circle cx="65" cy="42" r="1.5"  fill="#C4714A" opacity="0.62" />
      <circle cx="30" cy="58" r="2.5"  fill="#D4A0A0" opacity="0.38" />
    </svg>
  );
}

// ── Stat Card ──────────────────────────────────────────────────────────────
function StatCard({ value, label, color }) {
  return (
    <div style={{ flex: 1, minWidth: 100, background: "#FFFDF7", border: "1.5px solid #E2D5C5", borderRadius: 12, padding: "20px 14px", textAlign: "center", boxShadow: "0 4px 16px rgba(92,61,46,0.07)" }}>
      <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 42, fontWeight: 300, color, lineHeight: 1, marginBottom: 4 }}>{value}</div>
      <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 9, letterSpacing: "2px", textTransform: "uppercase", color: "#9A8070" }}>{label}</div>
    </div>
  );
}

// ── Live Indicator ─────────────────────────────────────────────────────────
function LiveBadge() {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", background: "#7A8C6E15", border: "1px solid #7A8C6E40", borderRadius: 20, fontFamily: "'Jost',sans-serif", fontSize: 9, letterSpacing: "2px", textTransform: "uppercase", color: "#7A8C6E" }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7A8C6E", display: "inline-block", animation: "pulse 1.8s ease-in-out infinite" }} />
      Live
    </span>
  );
}

// ── Host Dashboard ─────────────────────────────────────────────────────────
function Dashboard({ rsvps, onDelete, onBack }) {
  const yes = rsvps.filter(r => r.attending === "yes");
  const no  = rsvps.filter(r => r.attending === "no");
  const totalGuests = yes.reduce((s, r) => s + parseInt(r.guests || 1), 0);

  const exportCSV = () => {
    const rows = [
      ["Name", "Email", "Phone", "Attending", "Guests", "Children", "Dietary", "Message", "Submitted At"],
      ...rsvps.map(r => [r.name, r.email, r.phone, r.attending, r.guests, r.children, r.dietary, r.message, r.at])
    ];
    const csv = rows.map(r => r.map(v => `"${(v||"").replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "nency-kavan-rsvps.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px 48px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 36, fontStyle: "italic", fontWeight: 400, color: "#3A2519", lineHeight: 1, margin: 0 }}>Host Dashboard</h2>
            <LiveBadge />
          </div>
          <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2px", textTransform: "uppercase", color: "#9A8070", marginTop: 4, marginBottom: 0 }}>
            Nency &amp; Kavan's Baby Shower · July 19, 2026
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {rsvps.length > 0 && (
            <button onClick={exportCSV} style={{ background: "none", border: "1.5px solid #7A8C6E", borderRadius: 8, padding: "10px 18px", fontFamily: "'Jost',sans-serif", fontSize: 11, letterSpacing: "1.5px", textTransform: "uppercase", color: "#7A8C6E", cursor: "pointer" }}>
              ↓ Export CSV
            </button>
          )}
          <button onClick={onBack} style={{ background: "none", border: "1.5px solid #D4B896", borderRadius: 8, padding: "10px 20px", fontFamily: "'Jost',sans-serif", fontSize: 11, letterSpacing: "2px", textTransform: "uppercase", color: "#9A8070", cursor: "pointer" }}>
            ← View Invite
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <StatCard value={rsvps.length} label="Total RSVPs"   color="#C4714A" />
        <StatCard value={yes.length}   label="Attending"     color="#7A8C6E" />
        <StatCard value={no.length}    label="Regrets"       color="#9A7060" />
        <StatCard value={totalGuests}  label="Total Guests"  color="#5C3D2E" />
      </div>

      {/* Guest List */}
      <div style={{ background: "#FFFDF7", border: "1.5px solid #E2D5C5", borderRadius: 12, padding: "24px 20px", boxShadow: "0 4px 20px rgba(92,61,46,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
          <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2.5px", textTransform: "uppercase", color: "#7A8C6E", fontWeight: 500 }}>
            Guest Responses ({rsvps.length}) — updates in real-time
          </div>
          {yes.length > 0 && (
            <a href={`mailto:?bcc=${yes.filter(r=>r.email).map(r=>r.email).join(",")}&subject=${encodeURIComponent("Reminder: Nency & Kavan's Baby Shower — July 19, 2026!")}&body=${encodeURIComponent("Hi everyone!\n\nJust a friendly reminder that Nency & Kavan's Baby Shower + Gender Reveal is coming up!\n\n📅 July 19, 2026 · 9:00 AM\n📍 14111 Hwy 50, Bolton\n\nWe can't wait to celebrate together! 🌿\n\n— The Patel Family")}`}
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px", background: "linear-gradient(135deg,#5C3D2E,#C4714A)", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 10, fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", color: "white", textDecoration: "none" }}>
              ✉ Send Reminder Email
            </a>
          )}
        </div>

        {rsvps.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🌿</div>
            <p style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontSize: 22, color: "#9A8070", margin: 0 }}>No RSVPs yet — share the invite!</p>
          </div>
        ) : rsvps.map(r => (
          <div key={r.id} style={{ display: "flex", alignItems: "flex-start", gap: 14, background: "#FAF7F0", border: "1px solid #EAE0D3", borderRadius: 10, padding: "14px 16px", marginBottom: 10 }}>
            <div style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond',serif", fontSize: 18, fontWeight: 600, background: r.attending === "yes" ? "#7A8C6E20" : "#C4714A15", color: r.attending === "yes" ? "#7A8C6E" : "#C4714A" }}>
              {r.name.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 15, fontWeight: 500, color: "#3A2519" }}>{r.name}</div>
              <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 12, color: "#9A8070", marginTop: 3, lineHeight: 1.6 }}>
                {r.attending === "yes" ? `✓ Attending · ${r.guests} guest(s)${r.children && r.children !== "0" ? ` · 👶 ${r.children} child${r.children === "1" ? "" : "ren"}` : ""}` : "✗ Not Attending"}
                {r.dietary ? ` · 🥗 ${r.dietary}` : ""}
                {r.email   ? ` · ${r.email}` : ""}
                {r.phone   ? ` · 📞 ${r.phone}` : ""}
              </div>
              {r.message && (
                <div style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontSize: 14, color: "#7A8C6E", marginTop: 5 }}>
                  "{r.message}"
                </div>
              )}
            </div>
            <div style={{ flexShrink: 0, textAlign: "right" }}>
              <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, color: "#B0A090", marginBottom: 6 }}>{r.at}</div>
              <button onClick={() => onDelete(r.id, r.firebaseKey)} style={{ background: "none", border: "1px solid #E8DDD0", borderRadius: 6, padding: "5px 10px", color: "#C4714A", cursor: "pointer", fontFamily: "'Jost',sans-serif", fontSize: 11 }}>Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView]             = useState("invite");
  const [rsvps, setRsvps]           = useState([]);
  const [submitted, setSubmitted]   = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw]         = useState(false);
  const [pwInput, setPwInput]       = useState("");
  const [pwError, setPwError]       = useState(false);
  const [copied, setCopied]         = useState(false);
  const [showSharePanel, setShowSharePanel] = useState(false);
  const [dbStatus, setDbStatus]     = useState("connecting"); // connecting | ok | error
  const [form, setForm] = useState({
    name: "", email: "", phone: "", attending: "",
    guests: "1", children: "0", dietary: "", message: ""
  });

  // ── Real-time Firebase listener ──────────────────────────────────────────
  useEffect(() => {
    const rsvpsRef = ref(db, "rsvps");
    const unsub = onValue(
      rsvpsRef,
      (snapshot) => {
        setDbStatus("ok");
        const data = snapshot.val();
        if (!data) { setRsvps([]); return; }
        const list = Object.entries(data).map(([key, val]) => ({ ...val, firebaseKey: key }));
        list.sort((a, b) => b.id - a.id);
        setRsvps(list);
      },
      (error) => {
        console.error("Firebase error:", error);
        setDbStatus("error");
      }
    );
    return () => unsub();
  }, []);

  // ── Submit RSVP ──────────────────────────────────────────────────────────
  const submitRsvp = async () => {
    if (!form.name || !form.email || !form.phone || !form.attending) return;
    setSubmitting(true);
    const entry = {
      ...form,
      id: Date.now(),
      at: new Date().toLocaleString("en-CA", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    };
    try {
      await push(ref(db, "rsvps"), entry);
      setSubmitted(true);
    } catch (e) {
      console.error("Submit error:", e);
      alert("Something went wrong. Please try again.");
    }
    setSubmitting(false);
  };

  // ── Delete RSVP ──────────────────────────────────────────────────────────
  const deleteRsvp = async (id, firebaseKey) => {
    if (!firebaseKey) return;
    try {
      await remove(ref(db, `rsvps/${firebaseKey}`));
    } catch (e) { console.error("Delete error:", e); }
  };

  // ── Password check ───────────────────────────────────────────────────────
  const checkPassword = () => {
    if (pwInput.trim().toLowerCase() === "thefamily") {
      setView("dashboard"); setShowPw(false); setPwInput(""); setPwError(false);
    } else { setPwError(true); }
  };

  const inviteText = `🌿 You're Invited! 🌿\n\nJoin us to celebrate Nency & Kavan's Baby Shower!\n✨ Plus a Gender Reveal — will it be a 💙 or a 💗?\n\n📅 July 19, 2026\n⏰ 9:00 AM\n📍 14111 Hwy 50, Bolton\n\nHosted by The Patel Family\n\n👇 RSVP here: ${window.location.href}\n\nKindly RSVP by July 12, 2026 💕`;

  const copyInvite = () => {
    try {
      navigator.clipboard.writeText(inviteText).catch(() => {
        const el = document.createElement("textarea");
        el.value = inviteText;
        el.style.position = "fixed"; el.style.opacity = "0";
        document.body.appendChild(el); el.focus(); el.select();
        document.execCommand("copy"); document.body.removeChild(el);
      });
    } catch {}
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const F = { width: "100%", padding: "12px 16px", border: "1px solid #D4B896", borderRadius: 8, background: "#FAF7F0", fontFamily: "'Jost',sans-serif", fontSize: 14, color: "#3A2519", outline: "none", boxSizing: "border-box" };
  const L = { display: "block", fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2.5px", textTransform: "uppercase", color: "#7A8C6E", marginBottom: 8, fontWeight: 500 };

  return (
    <div style={{ fontFamily: "'Jost',sans-serif", background: "#F5EFE4", minHeight: "100vh" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400;1,600&family=Jost:wght@300;400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        textarea, select, input { font-family: 'Jost', sans-serif !important; }
        .card-inner  { padding: 70px 52px 52px; }
        .rsvp-inner  { padding: 44px 48px; }
        .details-row { gap: 40px; }
        .share-row   { gap: 10px; }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .rsvp-card { animation: fadeIn 0.5s ease both; }
        @media (max-width: 580px) {
          .card-inner  { padding: 56px 24px 40px !important; }
          .rsvp-inner  { padding: 32px 22px !important; }
          .details-row { gap: 20px !important; }
          .share-row   { flex-direction: column !important; }
          .share-row a, .share-row button { width: 100% !important; justify-content: center !important; }
        }
      `}</style>

      {/* ── DB Status Banner ── */}
      {dbStatus === "error" && (
        <div style={{ background: "#C4714A", color: "white", padding: "10px 20px", textAlign: "center", fontFamily: "'Jost',sans-serif", fontSize: 12, letterSpacing: "1px" }}>
          ⚠ Unable to connect to the database. Please check your internet connection.
        </div>
      )}

      {/* ── Password Modal ── */}
      {showPw && (
        <div onClick={() => { setShowPw(false); setPwInput(""); setPwError(false); }}
          style={{ position: "fixed", inset: 0, background: "rgba(58,37,25,0.52)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(5px)" }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#FFFDF7", border: "1.5px solid #D4B896", borderRadius: 16, padding: "48px 40px", maxWidth: 360, width: "90%", textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 16 }}>🌿</div>
            <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 28, fontStyle: "italic", fontWeight: 400, color: "#3A2519", marginBottom: 6 }}>Host Access</h3>
            <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2px", textTransform: "uppercase", color: "#9A8070", marginBottom: 24 }}>Enter password to continue</p>
            <input
              type="password" value={pwInput}
              onChange={e => { setPwInput(e.target.value); setPwError(false); }}
              onKeyDown={e => e.key === "Enter" && checkPassword()}
              placeholder="Password"
              style={{ ...F, textAlign: "center", marginBottom: 8, borderColor: pwError ? "#C4714A" : "#D4B896" }}
            />
            {pwError && <p style={{ color: "#C4714A", fontSize: 12, fontFamily: "'Jost',sans-serif", marginBottom: 10 }}>Incorrect password. Try again.</p>}
            <button onClick={checkPassword} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg,#5C3D2E,#C4714A)", color: "white", border: "none", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "2.5px", textTransform: "uppercase", cursor: "pointer", marginTop: 4 }}>
              Enter
            </button>
            <button onClick={() => { setShowPw(false); setPwInput(""); setPwError(false); }} style={{ background: "none", border: "none", color: "#9A8070", cursor: "pointer", fontFamily: "'Jost',sans-serif", fontSize: 12, marginTop: 12 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Invite View ── */}
      {view === "invite" && (
        <div style={{ maxWidth: 640, margin: "0 auto", padding: "20px 16px 48px" }}>

          {/* Invitation Card */}
          <div className="card-inner rsvp-card" style={{ background: "#FFFDF7", border: "1.5px solid #DDCBB8", borderRadius: 16, position: "relative", overflow: "hidden", textAlign: "center", boxShadow: "0 12px 48px rgba(92,61,46,0.1)", marginBottom: 20 }}>
            <CornerDeco pos="tl" /><CornerDeco pos="tr" /><CornerDeco pos="bl" /><CornerDeco pos="br" />

            <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "5px", textTransform: "uppercase", color: "#C4714A", marginBottom: 22 }}>You are invited to celebrate</p>

            <h1 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 52, fontWeight: 300, color: "#3A2519", lineHeight: 1.15, marginBottom: 4 }}>
              <em style={{ fontStyle: "italic", color: "#7A8C6E" }}>Nency</em> &amp; <em style={{ fontStyle: "italic", color: "#7A8C6E" }}>Kavan's</em>
            </h1>
            <h2 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 44, fontWeight: 300, color: "#3A2519", marginBottom: 26 }}>Baby Shower</h2>

            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg,#C4714A10,#7A8C6E10)", border: "1px solid #C4714A30", borderRadius: 50, padding: "8px 24px", marginBottom: 32, fontFamily: "'Jost',sans-serif", fontSize: 12, letterSpacing: "1.5px", textTransform: "uppercase", color: "#5C3D2E", fontWeight: 500 }}>
              ✨ Gender Reveal Included
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
              <div style={{ flex: 1, height: 1, background: "linear-gradient(to right,transparent,#C4714A28,transparent)" }} />
              <span style={{ fontSize: 18 }}>🌿</span>
              <div style={{ flex: 1, height: 1, background: "linear-gradient(to right,transparent,#C4714A28,transparent)" }} />
            </div>

            <div className="details-row" style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", marginBottom: 24 }}>
              {[
                { label: "Date",     value: "July 19, 2026" },
                { label: "Time",     value: "9:00 AM" },
                { label: "Location", value: "14111 Hwy 50, Bolton" },
              ].map(d => (
                <div key={d.label} style={{ textAlign: "center" }}>
                  <div style={{ fontFamily: "'Jost',sans-serif", fontSize: 9, letterSpacing: "3px", textTransform: "uppercase", color: "#7A8C6E", marginBottom: 5, fontWeight: 500 }}>{d.label}</div>
                  <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 17, color: "#3A2519" }}>{d.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
              <div style={{ flex: 1, height: 1, background: "linear-gradient(to right,transparent,#C4714A28,transparent)" }} />
              <span style={{ fontSize: 16 }}>🌸</span>
              <div style={{ flex: 1, height: 1, background: "linear-gradient(to right,transparent,#C4714A28,transparent)" }} />
            </div>

            <p style={{ fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontSize: 18, color: "#7A8C6E", marginBottom: 10 }}>
              Join us as we discover if it's a 💙 or a 💗
            </p>
            <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2px", textTransform: "uppercase", color: "#B0A090", marginBottom: 28 }}>Hosted by The Patel Family</p>

            <button
              onClick={() => document.getElementById("rsvp-section")?.scrollIntoView({ behavior: "smooth" })}
              style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "14px 36px", background: "linear-gradient(135deg,#5C3D2E,#C4714A)", border: "none", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase", color: "white", cursor: "pointer", marginBottom: 28 }}>
              RSVP Now ↓
            </button>

            {/* Share Panel */}
            <div style={{ marginTop: 10 }}>
              <button onClick={() => setShowSharePanel(v => !v)}
                style={{ display: "flex", alignItems: "center", gap: 8, margin: "0 auto", padding: "12px 28px", background: "linear-gradient(135deg,#5C3D2E,#C4714A)", border: "none", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", color: "white", cursor: "pointer" }}>
                📤 Share Invitation {showSharePanel ? "▲" : "▼"}
              </button>

              {showSharePanel && (
                <div style={{ marginTop: 14, background: "#FAF7F0", border: "1.5px solid #D4B896", borderRadius: 12, padding: "20px", textAlign: "left" }}>
                  <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2px", textTransform: "uppercase", color: "#7A8C6E", marginBottom: 10, fontWeight: 500 }}>📋 Copy and share this message</p>
                  <textarea
                    readOnly value={inviteText} onFocus={e => e.target.select()} rows={10}
                    style={{ width: "100%", padding: "12px", border: "1px solid #D4B896", borderRadius: 8, background: "#FFFDF7", fontFamily: "'Jost',sans-serif", fontSize: 13, color: "#3A2519", resize: "none", lineHeight: 1.7, outline: "none" }}
                  />
                  <div className="share-row" style={{ display: "flex", marginTop: 10, flexWrap: "wrap" }}>
                    <button onClick={copyInvite}
                      style={{ flex: 1, padding: "11px 16px", background: copied ? "#7A8C6E" : "transparent", border: `1.5px solid ${copied ? "#7A8C6E" : "#D4B896"}`, borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: copied ? "white" : "#7A8C6E", cursor: "pointer", transition: "all 0.2s" }}>
                      {copied ? "✓ Copied!" : "📋 Copy Text"}
                    </button>
                    <button onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(inviteText)}`, "_blank")}
                      style={{ flex: 1, padding: "11px 16px", background: "transparent", border: "1.5px solid #25D366", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: "#25D366", cursor: "pointer" }}>
                      📱 WhatsApp
                    </button>
                    <button onClick={() => { window.location.href = `mailto:?subject=${encodeURIComponent("You're Invited! Nency & Kavan's Baby Shower 🌿")}&body=${encodeURIComponent(inviteText)}`; }}
                      style={{ flex: 1, padding: "11px 16px", background: "transparent", border: "1.5px solid #C4714A", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: "#C4714A", cursor: "pointer" }}>
                      ✉ Email
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RSVP Form */}
          <div id="rsvp-section" className="rsvp-inner rsvp-card" style={{ background: "#FFFDF7", border: "1.5px solid #DDCBB8", borderRadius: 16, boxShadow: "0 8px 40px rgba(92,61,46,0.07)" }}>
            {!submitted ? (
              <>
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                  <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 34, fontStyle: "italic", fontWeight: 400, color: "#3A2519", marginBottom: 6 }}>Kindly RSVP</h3>
                  <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, letterSpacing: "2.5px", textTransform: "uppercase", color: "#9A8070" }}>Please respond by July 12, 2026</p>
                  {dbStatus === "connecting" && (
                    <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 11, color: "#B0A090", marginTop: 8 }}>Connecting to database…</p>
                  )}
                </div>

                {[
                  { label: "Your Full Name *",  key: "name",  type: "text",  ph: "e.g. Priya Patel" },
                  { label: "Email Address *",   key: "email", type: "email", ph: "your@email.com" },
                  { label: "Phone Number *",    key: "phone", type: "tel",   ph: "e.g. 416-555-0123" },
                ].map(f => (
                  <div key={f.key} style={{ marginBottom: 18 }}>
                    <label style={L}>{f.label}</label>
                    <input type={f.type} placeholder={f.ph} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} style={F} />
                  </div>
                ))}

                <div style={{ marginBottom: 18 }}>
                  <label style={L}>Will You Be Attending? *</label>
                  <div style={{ display: "flex", gap: 12 }}>
                    {[
                      { val: "yes", label: "🎉 Joyfully Accepts",     active: "#7A8C6E" },
                      { val: "no",  label: "😢 Regretfully Declines", active: "#C4714A" },
                    ].map(o => (
                      <button key={o.val} onClick={() => setForm({ ...form, attending: o.val })}
                        style={{ flex: 1, padding: "13px 8px", border: `1.5px solid ${form.attending === o.val ? o.active : "#D4B896"}`, borderRadius: 8, background: form.attending === o.val ? o.active : "transparent", fontFamily: "'Jost',sans-serif", fontSize: 12, fontWeight: 500, color: form.attending === o.val ? "white" : "#5C3D2E", cursor: "pointer", transition: "all 0.18s" }}>
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                {form.attending === "yes" && (
                  <>
                    <div style={{ marginBottom: 18 }}>
                      <label style={L}>How Many Loved Ones Are Joining? 🌿</label>
                      <select value={form.guests} onChange={e => setForm({ ...form, guests: e.target.value })} style={F}>
                        {[1,2,3,4,5,6,7,8].map(n => <option key={n} value={n}>{n} guest{n > 1 ? "s" : ""}</option>)}
                      </select>
                    </div>
                    <div style={{ marginBottom: 18 }}>
                      <label style={L}>Little Ones Coming? 👶</label>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        {["0","1","2","3","4+"].map(n => (
                          <button key={n} onClick={() => setForm({ ...form, children: n })}
                            style={{ flex: 1, minWidth: 48, padding: "11px 6px", border: `1.5px solid ${form.children === n ? "#7A8C6E" : "#D4B896"}`, borderRadius: 8, background: form.children === n ? "#7A8C6E" : "transparent", fontFamily: "'Jost',sans-serif", fontSize: 13, fontWeight: 500, color: form.children === n ? "white" : "#5C3D2E", cursor: "pointer", transition: "all 0.18s" }}>
                            {n}
                          </button>
                        ))}
                      </div>
                      <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 10, color: "#9A8070", marginTop: 6, letterSpacing: "0.5px" }}>Number of children (under 12) attending</p>
                    </div>
                  </>
                )}

                <div style={{ marginBottom: 18 }}>
                  <label style={L}>Dietary Restrictions</label>
                  <input value={form.dietary} onChange={e => setForm({ ...form, dietary: e.target.value })} placeholder="e.g. Vegetarian, Nut allergy..." style={F} />
                </div>

                <div style={{ marginBottom: 24 }}>
                  <label style={L}>Message for Nency &amp; Kavan 💕</label>
                  <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} rows={3} placeholder="Share your love and well wishes..." style={{ ...F, resize: "vertical" }} />
                </div>

                <button
                  onClick={submitRsvp}
                  disabled={!form.name || !form.email || !form.phone || !form.attending || submitting || dbStatus === "error"}
                  style={{ width: "100%", padding: "16px", background: (!form.name || !form.email || !form.phone || !form.attending || dbStatus === "error") ? "#C5BAB0" : "linear-gradient(135deg,#5C3D2E,#C4714A)", color: "white", border: "none", borderRadius: 8, fontFamily: "'Jost',sans-serif", fontSize: 12, fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase", cursor: (!form.name || !form.email || !form.phone || !form.attending) ? "not-allowed" : "pointer" }}>
                  {submitting ? "Sending…" : "✉ Send My RSVP"}
                </button>
              </>
            ) : (
              <div style={{ textAlign: "center", padding: "32px 0" }}>
                <div style={{ fontSize: 44, marginBottom: 18 }}>🌿</div>
                <h3 style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 30, fontStyle: "italic", fontWeight: 400, color: "#3A2519", marginBottom: 10 }}>
                  {form.attending === "yes" ? "See you July 19th! 🎉" : "We'll miss you! 💕"}
                </h3>
                <p style={{ fontFamily: "'Jost',sans-serif", fontSize: 14, color: "#9A8070", lineHeight: 1.7, maxWidth: 360, margin: "0 auto 22px" }}>
                  {form.attending === "yes"
                    ? `Thank you, ${form.name}! We can't wait to celebrate with you and reveal the big news!`
                    : `Thank you, ${form.name}. We're sorry you can't make it — you'll be in our hearts.`}
                </p>
                <div style={{ padding: "16px", background: "#F5EFE4", borderRadius: 8, fontFamily: "'Cormorant Garamond',serif", fontStyle: "italic", fontSize: 15, color: "#7A8C6E" }}>
                  July 19, 2026 · 9:00 AM · 14111 Hwy 50, Bolton
                </div>
              </div>
            )}
          </div>

          {/* Host Link */}
          <button onClick={() => setShowPw(true)} style={{ display: "block", margin: "22px auto 0", background: "none", border: "none", fontFamily: "'Jost',sans-serif", fontSize: 11, letterSpacing: "2px", textTransform: "uppercase", color: "#B0A090", cursor: "pointer", padding: "8px" }}>
            🔒 Host Dashboard
          </button>
        </div>
      )}

      {/* ── Dashboard View ── */}
      {view === "dashboard" && <Dashboard rsvps={rsvps} onDelete={deleteRsvp} onBack={() => setView("invite")} />}
    </div>
  );
}
