import React, { useState } from "react";
import {
  Camera, Pencil, ShieldCheck, MapPin, Phone, Mail, Plus, Trash2,
  Check, X, Bell, Lock, LogOut, Users, AlertTriangle, ChevronRight
} from "lucide-react";

const translations = {
  en: {
    tagline: "Your safety profile",
    editProfile: "Edit profile",
    save: "Save changes",
    cancel: "Cancel",
    personalInfo: "Personal information",
    fullName: "Full name",
    phoneLabel: "Contact number",
    emailLabel: "Email",
    addressLabel: "Address / City",
    emergencyContacts: "Emergency contacts",
    emergencyContactsSub: "People we'll alert the moment something looks wrong.",
    addContact: "Add contact",
    primary: "Primary",
    makePrimary: "Make primary",
    remove: "Remove",
    namePlaceholder: "Contact name",
    phonePlaceholder: "10-digit number",
    relationPlaceholder: "Relation (e.g. Mother, Friend)",
    addContactCta: "Add contact",
    cancelCta: "Cancel",
    safetyPrefs: "Safety preferences",
    liveLocation: "Live location sharing",
    liveLocationDesc: "Trusted contacts can see your live location during a trip.",
    autoSOS: "Auto SOS on route deviation",
    autoSOSDesc: "Alert your circle automatically if you stray far from your planned route.",
    checkIn: "Check-in reminders",
    checkInDesc: "Get a nudge to check in if you've been inactive for a while.",
    security: "Account & security",
    changePassword: "Change password",
    twoFactor: "Two-factor authentication",
    twoFactorDesc: "Add an extra layer of security to your account.",
    dangerZone: "Danger zone",
    deleteAccount: "Delete account",
    deleteAccountDesc: "This permanently removes your profile and safety data.",
    memberSince: "Member since",
    tripsTracked: "Trips tracked",
    trustedContacts: "Trusted contacts",
    statusSafe: "Marked safe",
    verified: "Verified",
    logout: "Log out",
    toastSaved: "Profile updated successfully.",
    toastContactAdded: "Emergency contact added.",
    toastContactRemoved: "Contact removed.",
  },
  hi: {
    tagline: "आपकी सुरक्षा प्रोफ़ाइल",
    editProfile: "प्रोफ़ाइल बदलें",
    save: "बदलाव सेव करें",
    cancel: "रद्द करें",
    personalInfo: "व्यक्तिगत जानकारी",
    fullName: "पूरा नाम",
    phoneLabel: "संपर्क नंबर",
    emailLabel: "ईमेल",
    addressLabel: "पता / शहर",
    emergencyContacts: "इमरजेंसी संपर्क",
    emergencyContactsSub: "कुछ गड़बड़ लगते ही जिन्हें हम तुरंत सूचित करेंगे।",
    addContact: "संपर्क जोड़ें",
    primary: "प्राथमिक",
    makePrimary: "प्राथमिक बनाएं",
    remove: "हटाएं",
    namePlaceholder: "संपर्क का नाम",
    phonePlaceholder: "10 अंकों का नंबर",
    relationPlaceholder: "रिश्ता (जैसे माँ, दोस्त)",
    addContactCta: "संपर्क जोड़ें",
    cancelCta: "रद्द करें",
    safetyPrefs: "सुरक्षा प्राथमिकताएं",
    liveLocation: "लाइव लोकेशन शेयरिंग",
    liveLocationDesc: "यात्रा के दौरान भरोसेमंद संपर्क आपकी लाइव लोकेशन देख सकते हैं।",
    autoSOS: "रूट बदलने पर ऑटो SOS",
    autoSOSDesc: "अगर आप तय रूट से बहुत दूर हट जाएं, तो अपने आप आपके सर्कल को अलर्ट भेजें।",
    checkIn: "चेक-इन रिमाइंडर",
    checkInDesc: "अगर आप कुछ समय से निष्क्रिय हैं, तो चेक-इन करने की याद दिलाई जाएगी।",
    security: "खाता व सुरक्षा",
    changePassword: "पासवर्ड बदलें",
    twoFactor: "टू-फैक्टर ऑथेंटिकेशन",
    twoFactorDesc: "अपने खाते में सुरक्षा की एक और परत जोड़ें।",
    dangerZone: "डेंजर ज़ोन",
    deleteAccount: "खाता हटाएं",
    deleteAccountDesc: "इससे आपकी प्रोफ़ाइल और सुरक्षा डेटा हमेशा के लिए हट जाएगा।",
    memberSince: "सदस्य बने",
    tripsTracked: "ट्रैक की गई यात्राएं",
    trustedContacts: "भरोसेमंद संपर्क",
    statusSafe: "सुरक्षित चिह्नित",
    verified: "सत्यापित",
    logout: "लॉगआउट",
    toastSaved: "प्रोफ़ाइल सफलतापूर्वक अपडेट हुई।",
    toastContactAdded: "इमरजेंसी संपर्क जोड़ा गया।",
    toastContactRemoved: "संपर्क हटा दिया गया।",
  },
};

const styles = `
:root{
  --bg-night: #0B1622;
  --bg-panel: #10202E;
  --bg-form: #FBFAF7;
  --accent-safe: #2FDD9D;
  --accent-safe-dim: #1E9E6E;
  --accent-warm: #FFB169;
  --text-dark: #12202B;
  --text-light: #EAF2F6;
  --text-muted-dark: #6E8394;
  --text-muted-light: #9FB4C4;
  --border-light: #E4E0D6;
  --danger: #E5484D;
  --radius: 14px;
}
.sp-root{
  font-family:'Inter', sans-serif;
  background:var(--bg-form);
  color:var(--text-dark);
  min-height:100vh;
  width:100%;
}
.sp-root *{ box-sizing:border-box; }
.sp-lang-hi{ font-family:'Noto Sans Devanagari','Inter',sans-serif; }

/* Navbar */
.sp-navbar{
  background:var(--bg-night);
  color:var(--text-light);
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:16px 32px;
}
.sp-brand{ display:flex; align-items:center; gap:10px; font-family:'Space Grotesk', sans-serif; font-weight:700; font-size:19px; }
.sp-nav-right{ display:flex; align-items:center; gap:14px; }
.sp-lang-toggle{ display:flex; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.14); border-radius:999px; padding:3px; gap:2px; }
.sp-lang-btn{ border:none; background:transparent; padding:6px 13px; font-size:12.5px; font-weight:600; font-family:'Inter', sans-serif; border-radius:999px; cursor:pointer; color:var(--text-muted-light); transition:all .18s ease; }
.sp-lang-btn.active{ background:var(--accent-safe); color:var(--bg-night); }
.sp-logout-btn{ display:flex; align-items:center; gap:6px; background:transparent; border:1px solid rgba(255,255,255,0.18); color:var(--text-light); padding:8px 14px; border-radius:10px; font-size:13px; font-weight:600; font-family:'Inter', sans-serif; cursor:pointer; transition:background .15s ease; }
.sp-logout-btn:hover{ background:rgba(255,255,255,0.08); }

.sp-container{ max-width:1080px; margin:0 auto; padding:28px 24px 80px; }

/* Hero card */
.sp-hero{
  position:relative;
  background:linear-gradient(160deg,var(--bg-night) 0%, var(--bg-panel) 100%);
  color:var(--text-light);
  border-radius:20px;
  padding:36px 40px;
  overflow:hidden;
  margin-bottom:24px;
}
.sp-hero-top{ display:flex; align-items:center; gap:22px; flex-wrap:wrap; }
.sp-avatar-wrap{ position:relative; width:96px; height:96px; flex-shrink:0; }
.sp-avatar-ring{
  position:absolute; inset:-6px; border-radius:50%;
  border:2px solid var(--accent-safe);
  opacity:0.55;
}
@media (prefers-reduced-motion: no-preference){
  .sp-avatar-ring{ animation: sp-pulse 2.4s ease-in-out infinite; }
}
@keyframes sp-pulse{
  0%{ transform:scale(1); opacity:0.55; }
  70%{ transform:scale(1.18); opacity:0; }
  100%{ transform:scale(1.18); opacity:0; }
}
.sp-avatar{
  width:96px; height:96px; border-radius:50%;
  background:linear-gradient(135deg, var(--accent-safe-dim), var(--accent-safe));
  display:flex; align-items:center; justify-content:center;
  font-family:'Space Grotesk', sans-serif; font-weight:700; font-size:32px; color:var(--bg-night);
  position:relative; z-index:2;
}
.sp-avatar-cam{
  position:absolute; bottom:-2px; right:-2px; z-index:3;
  width:28px; height:28px; border-radius:50%;
  background:#fff; color:var(--text-dark);
  display:flex; align-items:center; justify-content:center;
  border:2px solid var(--bg-panel); cursor:pointer;
}
.sp-hero-info{ flex:1; min-width:200px; }
.sp-name-row{ display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.sp-name{ font-family:'Space Grotesk', sans-serif; font-size:24px; font-weight:700; }
.sp-verified-tag{ display:flex; align-items:center; gap:4px; font-size:11.5px; font-weight:600; color:var(--accent-safe); background:rgba(47,221,157,0.12); padding:3px 9px; border-radius:999px; }
.sp-status-row{ display:flex; align-items:center; gap:7px; margin-top:6px; font-size:13.5px; color:var(--text-muted-light); }
.sp-status-dot{ width:7px; height:7px; border-radius:50%; background:var(--accent-safe); box-shadow:0 0 6px var(--accent-safe); flex-shrink:0; }
.sp-contact-line{ display:flex; gap:18px; margin-top:12px; flex-wrap:wrap; font-size:13.5px; color:var(--text-muted-light); }
.sp-contact-line span{ display:flex; align-items:center; gap:6px; }

.sp-edit-btn{
  display:flex; align-items:center; gap:7px;
  background:var(--accent-safe); color:var(--bg-night);
  border:none; padding:10px 18px; border-radius:10px;
  font-family:'Inter', sans-serif; font-weight:600; font-size:13.5px; cursor:pointer;
  transition:background .15s ease, transform .1s ease;
}
.sp-edit-btn:hover{ background:#27c78d; }
.sp-edit-btn:active{ transform:scale(0.98); }

.sp-hero-stats{ display:flex; gap:32px; padding-top:22px; margin-top:22px; border-top:1px solid rgba(234,242,246,0.12); flex-wrap:wrap; }
.sp-stat-num{ font-family:'Space Grotesk', sans-serif; font-size:19px; font-weight:700; color:var(--text-light); }
.sp-stat-label{ font-size:12px; color:var(--text-muted-light); margin-top:2px; }

/* Grid */
.sp-grid{ display:grid; grid-template-columns:1.6fr 1fr; gap:24px; align-items:start; }
@media (max-width:860px){ .sp-grid{ grid-template-columns:1fr; } }

.sp-card{ background:#fff; border:1.5px solid var(--border-light); border-radius:var(--radius); padding:26px 28px; margin-bottom:24px; }
.sp-card-title{ font-family:'Space Grotesk', sans-serif; font-size:17px; font-weight:700; margin-bottom:4px; }
.sp-card-sub{ font-size:13px; color:var(--text-muted-dark); margin-bottom:18px; }

.sp-field{ display:flex; flex-direction:column; gap:6px; margin-bottom:16px; }
.sp-field label{ font-size:13px; font-weight:600; color:var(--text-dark); }
.sp-field input, .sp-field textarea{
  width:100%; font-family:'Inter', sans-serif; font-size:14.5px; padding:11px 13px;
  border:1.5px solid var(--border-light); border-radius:10px; background:#fff; color:var(--text-dark);
  transition:border-color .15s ease, box-shadow .15s ease;
}
.sp-field input:disabled, .sp-field textarea:disabled{ background:#FAF9F5; color:var(--text-muted-dark); cursor:default; }
.sp-field input:focus, .sp-field textarea:focus{ outline:none; border-color:var(--accent-safe-dim); box-shadow:0 0 0 3px rgba(47,221,157,0.18); }
.sp-field textarea{ resize:vertical; min-height:56px; }

/* Emergency contacts */
.sp-contact-item{ display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--border-light); }
.sp-contact-item:last-of-type{ border-bottom:none; }
.sp-contact-avatar{ width:38px; height:38px; border-radius:50%; background:#F0EEE6; display:flex; align-items:center; justify-content:center; font-family:'Space Grotesk', sans-serif; font-weight:700; font-size:14px; color:var(--text-dark); flex-shrink:0; }
.sp-contact-meta{ flex:1; min-width:0; }
.sp-contact-name-row{ display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.sp-contact-name{ font-weight:600; font-size:14px; }
.sp-primary-badge{ font-size:10.5px; font-weight:700; color:#8a5a1f; background:rgba(255,177,105,0.28); padding:2px 8px; border-radius:999px; text-transform:uppercase; letter-spacing:0.03em; }
.sp-contact-sub{ font-size:12.5px; color:var(--text-muted-dark); margin-top:2px; }
.sp-contact-actions{ display:flex; align-items:center; gap:6px; flex-shrink:0; }
.sp-icon-btn{ background:none; border:none; cursor:pointer; padding:6px; border-radius:8px; color:var(--text-muted-dark); display:flex; transition:background .15s ease, color .15s ease; }
.sp-icon-btn:hover{ background:#F0EEE6; }
.sp-icon-btn.danger:hover{ background:rgba(229,72,77,0.1); color:var(--danger); }
.sp-link-btn{ background:none; border:none; cursor:pointer; font-size:12px; font-weight:600; color:var(--accent-safe-dim); font-family:'Inter', sans-serif; }
.sp-link-btn:hover{ text-decoration:underline; }

.sp-add-contact-btn{
  width:100%; display:flex; align-items:center; justify-content:center; gap:7px;
  border:1.5px dashed var(--border-light); background:transparent; color:var(--text-muted-dark);
  padding:11px 0; border-radius:10px; font-weight:600; font-size:13.5px; cursor:pointer; margin-top:8px;
  transition:border-color .15s ease, color .15s ease;
}
.sp-add-contact-btn:hover{ border-color:var(--accent-safe-dim); color:var(--accent-safe-dim); }

.sp-add-contact-form{ display:flex; flex-direction:column; gap:10px; margin-top:12px; padding:14px; background:#FAF9F5; border-radius:10px; }
.sp-add-contact-row{ display:flex; gap:8px; }
.sp-add-contact-row input{ flex:1; font-family:'Inter', sans-serif; font-size:13.5px; padding:9px 11px; border:1.5px solid var(--border-light); border-radius:8px; }
.sp-add-contact-row input:focus{ outline:none; border-color:var(--accent-safe-dim); }
.sp-add-contact-actions{ display:flex; gap:8px; justify-content:flex-end; }
.sp-mini-btn{ font-size:12.5px; font-weight:600; padding:7px 14px; border-radius:8px; border:none; cursor:pointer; font-family:'Inter', sans-serif; }
.sp-mini-btn.primary{ background:var(--text-dark); color:#fff; }
.sp-mini-btn.ghost{ background:transparent; color:var(--text-muted-dark); }

/* Toggles */
.sp-toggle-row{ display:flex; align-items:flex-start; justify-content:space-between; gap:16px; padding:14px 0; border-bottom:1px solid var(--border-light); }
.sp-toggle-row:last-of-type{ border-bottom:none; padding-bottom:0; }
.sp-toggle-text{ font-size:13.5px; font-weight:600; }
.sp-toggle-desc{ font-size:12.5px; color:var(--text-muted-dark); margin-top:3px; line-height:1.45; }
.sp-switch{ position:relative; width:42px; height:24px; border-radius:999px; background:var(--border-light); border:none; cursor:pointer; flex-shrink:0; transition:background .18s ease; }
.sp-switch.on{ background:var(--accent-safe); }
.sp-switch-knob{ position:absolute; top:3px; left:3px; width:18px; height:18px; border-radius:50%; background:#fff; transition:transform .18s ease; box-shadow:0 1px 3px rgba(0,0,0,0.25); }
.sp-switch.on .sp-switch-knob{ transform:translateX(18px); }

/* Security row */
.sp-row-link{ display:flex; align-items:center; justify-content:space-between; padding:13px 0; border-bottom:1px solid var(--border-light); cursor:pointer; }
.sp-row-link:last-of-type{ border-bottom:none; }
.sp-row-link-text{ font-size:13.5px; font-weight:600; display:flex; align-items:center; gap:10px; }
.sp-row-link-desc{ font-size:12px; color:var(--text-muted-dark); margin-top:2px; margin-left:26px; }

.sp-danger-card{ border-color:rgba(229,72,77,0.35); border-left:3px solid var(--danger); }
.sp-danger-btn{ background:transparent; border:1.5px solid var(--danger); color:var(--danger); padding:9px 16px; border-radius:9px; font-weight:600; font-size:13px; cursor:pointer; font-family:'Inter', sans-serif; }
.sp-danger-btn:hover{ background:rgba(229,72,77,0.06); }

/* Sticky save bar */
.sp-save-bar{
  position:fixed; left:0; right:0; bottom:0; z-index:40;
  background:#fff; border-top:1.5px solid var(--border-light);
  padding:14px 24px; display:flex; justify-content:center; gap:12px;
  box-shadow:0 -6px 20px rgba(0,0,0,0.06);
}
.sp-save-bar-inner{ max-width:1080px; width:100%; display:flex; justify-content:flex-end; gap:10px; }
.sp-btn-cancel{ background:transparent; border:1.5px solid var(--border-light); color:var(--text-dark); padding:10px 18px; border-radius:10px; font-weight:600; font-size:13.5px; cursor:pointer; font-family:'Inter', sans-serif; }
.sp-btn-save{ background:var(--text-dark); color:#fff; border:none; padding:10px 20px; border-radius:10px; font-weight:600; font-size:13.5px; cursor:pointer; font-family:'Inter', sans-serif; display:flex; align-items:center; gap:7px; }
.sp-btn-save:hover{ background:#1c2e3d; }

/* Toast */
.sp-toast{
  position:fixed; bottom:26px; left:50%; transform:translateX(-50%) translateY(20px);
  background:var(--text-dark); color:#fff; padding:13px 22px; border-radius:10px; font-size:14px; font-weight:500;
  display:flex; align-items:center; gap:10px; opacity:0; pointer-events:none;
  transition:opacity .25s ease, transform .25s ease; z-index:60; box-shadow:0 8px 24px rgba(0,0,0,0.25);
}
.sp-toast.show{ opacity:1; transform:translateX(-50%) translateY(0); }
.sp-toast-dot{ width:8px; height:8px; border-radius:50%; background:var(--accent-safe); flex-shrink:0; }
`;

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export default function SafePathProfile() {
  const [lang, setLang] = useState("en");
  const t = translations[lang];

  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "Riya Sharma",
    phone: "98765 43210",
    email: "riya.sharma@email.com",
    address: "Malviya Nagar, Jaipur, Rajasthan",
  });
  const [draft, setDraft] = useState(profile);

  const [contacts, setContacts] = useState([
    { id: 1, name: "Anita Sharma", phone: "98123 45678", relation: "Mother", primary: true },
    { id: 2, name: "Kabir Singh", phone: "99887 65432", relation: "Friend", primary: false },
  ]);
  const [addingContact, setAddingContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone: "", relation: "" });

  const [toggles, setToggles] = useState({ liveLocation: true, autoSOS: true, checkIn: false });

  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const startEdit = () => {
    setDraft(profile);
    setIsEditing(true);
  };
  const cancelEdit = () => {
    setDraft(profile);
    setIsEditing(false);
  };
  const saveEdit = () => {
    setProfile(draft);
    setIsEditing(false);
    showToast(t.toastSaved);
  };

  const addContact = () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) return;
    setContacts((prev) => [
      ...prev,
      { id: Date.now(), name: newContact.name.trim(), phone: newContact.phone.trim(), relation: newContact.relation.trim(), primary: prev.length === 0 },
    ]);
    setNewContact({ name: "", phone: "", relation: "" });
    setAddingContact(false);
    showToast(t.toastContactAdded);
  };
  const removeContact = (id) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    showToast(t.toastContactRemoved);
  };
  const makePrimary = (id) => {
    setContacts((prev) => prev.map((c) => ({ ...c, primary: c.id === id })));
  };

  const toggleSwitch = (key) => setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className={`sp-root ${lang === "hi" ? "sp-lang-hi" : ""}`}>
      <style>{styles}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Navbar */}
      <div className="sp-navbar">
        <div className="sp-brand">
          <svg width="28" height="28" viewBox="0 0 34 34" fill="none">
            <path d="M17 2 L30 9 V19 C30 26 24 30.5 17 32 C10 30.5 4 26 4 19 V9 Z" stroke="#2FDD9D" strokeWidth="2" />
            <path d="M11 17.5 L15 21.5 L23.5 12.5" stroke="#2FDD9D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>SafePath</span>
        </div>
        <div className="sp-nav-right">
          <div className="sp-lang-toggle">
            <button className={`sp-lang-btn ${lang === "en" ? "active" : ""}`} onClick={() => setLang("en")}>EN</button>
            <button className={`sp-lang-btn ${lang === "hi" ? "active" : ""}`} onClick={() => setLang("hi")}>हिं</button>
          </div>
          <button className="sp-logout-btn">
            <LogOut size={14} /> {t.logout}
          </button>
        </div>
      </div>

      <div className="sp-container">
        {/* Hero */}
        <div className="sp-hero">
          <div className="sp-hero-top">
            <div className="sp-avatar-wrap">
              <div className="sp-avatar-ring" />
              <div className="sp-avatar">{initials(profile.name)}</div>
              <button className="sp-avatar-cam" title="Change photo">
                <Camera size={14} />
              </button>
            </div>

            <div className="sp-hero-info">
              <div className="sp-name-row">
                <span className="sp-name">{profile.name}</span>
                <span className="sp-verified-tag"><ShieldCheck size={12} /> {t.verified}</span>
              </div>
              <div className="sp-status-row">
                <span className="sp-status-dot" />
                {t.statusSafe}
              </div>
              <div className="sp-contact-line">
                <span><Phone size={13} /> {profile.phone}</span>
                <span><Mail size={13} /> {profile.email}</span>
                <span><MapPin size={13} /> {profile.address}</span>
              </div>
            </div>

            {!isEditing && (
              <button className="sp-edit-btn" onClick={startEdit}>
                <Pencil size={14} /> {t.editProfile}
              </button>
            )}
          </div>

          <div className="sp-hero-stats">
            <div>
              <div className="sp-stat-num">Mar 2024</div>
              <div className="sp-stat-label">{t.memberSince}</div>
            </div>
            <div>
              <div className="sp-stat-num">37</div>
              <div className="sp-stat-label">{t.tripsTracked}</div>
            </div>
            <div>
              <div className="sp-stat-num">{contacts.length}</div>
              <div className="sp-stat-label">{t.trustedContacts}</div>
            </div>
          </div>
        </div>

        <div className="sp-grid">
          {/* Left column */}
          <div>
            <div className="sp-card">
              <div className="sp-card-title">{t.personalInfo}</div>
              <div className="sp-field">
                <label>{t.fullName}</label>
                <input
                  value={isEditing ? draft.name : profile.name}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                />
              </div>
              <div className="sp-field">
                <label>{t.phoneLabel}</label>
                <input
                  value={isEditing ? draft.phone : profile.phone}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                />
              </div>
              <div className="sp-field">
                <label>{t.emailLabel}</label>
                <input
                  value={isEditing ? draft.email : profile.email}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                />
              </div>
              <div className="sp-field" style={{ marginBottom: 0 }}>
                <label>{t.addressLabel}</label>
                <textarea
                  value={isEditing ? draft.address : profile.address}
                  disabled={!isEditing}
                  onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                />
              </div>
            </div>

            <div className="sp-card">
              <div className="sp-card-title">{t.safetyPrefs}</div>
              <div className="sp-toggle-row">
                <div>
                  <div className="sp-toggle-text">{t.liveLocation}</div>
                  <div className="sp-toggle-desc">{t.liveLocationDesc}</div>
                </div>
                <button className={`sp-switch ${toggles.liveLocation ? "on" : ""}`} onClick={() => toggleSwitch("liveLocation")}>
                  <span className="sp-switch-knob" />
                </button>
              </div>
              <div className="sp-toggle-row">
                <div>
                  <div className="sp-toggle-text">{t.autoSOS}</div>
                  <div className="sp-toggle-desc">{t.autoSOSDesc}</div>
                </div>
                <button className={`sp-switch ${toggles.autoSOS ? "on" : ""}`} onClick={() => toggleSwitch("autoSOS")}>
                  <span className="sp-switch-knob" />
                </button>
              </div>
              <div className="sp-toggle-row">
                <div>
                  <div className="sp-toggle-text">{t.checkIn}</div>
                  <div className="sp-toggle-desc">{t.checkInDesc}</div>
                </div>
                <button className={`sp-switch ${toggles.checkIn ? "on" : ""}`} onClick={() => toggleSwitch("checkIn")}>
                  <span className="sp-switch-knob" />
                </button>
              </div>
            </div>
          </div>

          {/* Right column */}
          <div>
            <div className="sp-card">
              <div className="sp-card-title">{t.emergencyContacts}</div>
              <div className="sp-card-sub">{t.emergencyContactsSub}</div>

              {contacts.map((c) => (
                <div className="sp-contact-item" key={c.id}>
                  <div className="sp-contact-avatar">{initials(c.name)}</div>
                  <div className="sp-contact-meta">
                    <div className="sp-contact-name-row">
                      <span className="sp-contact-name">{c.name}</span>
                      {c.primary && <span className="sp-primary-badge">{t.primary}</span>}
                    </div>
                    <div className="sp-contact-sub">{c.relation ? `${c.relation} · ` : ""}{c.phone}</div>
                  </div>
                  <div className="sp-contact-actions">
                    {!c.primary && (
                      <button className="sp-link-btn" onClick={() => makePrimary(c.id)}>{t.makePrimary}</button>
                    )}
                    <button className="sp-icon-btn danger" onClick={() => removeContact(c.id)} title={t.remove}>
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}

              {!addingContact ? (
                <button className="sp-add-contact-btn" onClick={() => setAddingContact(true)}>
                  <Plus size={15} /> {t.addContact}
                </button>
              ) : (
                <div className="sp-add-contact-form">
                  <div className="sp-add-contact-row">
                    <input
                      placeholder={t.namePlaceholder}
                      value={newContact.name}
                      onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                    />
                    <input
                      placeholder={t.phonePlaceholder}
                      value={newContact.phone}
                      onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                    />
                  </div>
                  <input
                    placeholder={t.relationPlaceholder}
                    value={newContact.relation}
                    onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })}
                  />
                  <div className="sp-add-contact-actions">
                    <button className="sp-mini-btn ghost" onClick={() => { setAddingContact(false); setNewContact({ name: "", phone: "", relation: "" }); }}>
                      {t.cancelCta}
                    </button>
                    <button className="sp-mini-btn primary" onClick={addContact}>{t.addContactCta}</button>
                  </div>
                </div>
              )}
            </div>

            <div className="sp-card">
              <div className="sp-card-title">{t.security}</div>
              <div className="sp-row-link">
                <span className="sp-row-link-text"><Lock size={15} /> {t.changePassword}</span>
                <ChevronRight size={16} color="var(--text-muted-dark)" />
              </div>
              <div className="sp-row-link">
                <div>
                  <span className="sp-row-link-text"><Bell size={15} /> {t.twoFactor}</span>
                  <div className="sp-row-link-desc">{t.twoFactorDesc}</div>
                </div>
                <button className={`sp-switch ${toggles.twoFactor ? "on" : ""}`} onClick={() => toggleSwitch("twoFactor")}>
                  <span className="sp-switch-knob" />
                </button>
              </div>
            </div>

            <div className="sp-card sp-danger-card">
              <div className="sp-card-title">{t.dangerZone}</div>
              <div className="sp-toggle-desc" style={{ marginBottom: 14 }}>
                <AlertTriangle size={13} style={{ verticalAlign: "-2px", marginRight: 6 }} color="var(--danger)" />
                {t.deleteAccountDesc}
              </div>
              <button className="sp-danger-btn">{t.deleteAccount}</button>
            </div>
          </div>
        </div>
      </div>

      {isEditing && (
        <div className="sp-save-bar">
          <div className="sp-save-bar-inner">
            <button className="sp-btn-cancel" onClick={cancelEdit}>
              <X size={14} style={{ verticalAlign: "-2px", marginRight: 6 }} /> {t.cancel}
            </button>
            <button className="sp-btn-save" onClick={saveEdit}>
              <Check size={14} /> {t.save}
            </button>
          </div>
        </div>
      )}

      <div className={`sp-toast ${toast ? "show" : ""}`}>
        <span className="sp-toast-dot" />
        <span>{toast}</span>
      </div>
    </div>
  );
}
