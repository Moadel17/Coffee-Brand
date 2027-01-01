import { useContext, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Auth } from "../../Context/auth";
import { api } from "../../api";
import { FaCamera, FaUserCircle, FaTrashAlt } from "react-icons/fa";

export default function Profile() {
  const { user, setUser, logout } = useContext(Auth);
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [form, setForm] = useState({ name: user.name || "", email: user.email || "", phone: user.phone || "", city: user.city || "", address: user.address || "", avatar: user.avatar || "" });
  const [pass, setPass] = useState({ current: "", password: "" });
  const [deletePassword, setDeletePassword] = useState("");
  const [message, setMessage] = useState({});
  const [busy, setBusy] = useState(false);

  const input = (state, set, name, label, props = {}) => (
    <label>{label}<input value={state[name] ?? ""} onChange={(e) => set({ ...state, [name]: e.target.value })} {...props} /></label>
  );

  async function saveProfile(e) {
    e.preventDefault(); setBusy(true); setMessage({});
    try { const updated = await api("/auth/me", "PUT", form); setUser(updated); setForm({ ...form, ...updated }); setMessage({ ok: "Your profile has been updated." }); }
    catch (err) { setMessage({ error: err.message }); }
    finally { setBusy(false); }
  }

  async function changePhoto(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) { setMessage({ error: "Please choose an image file." }); return; }
    if (file.size > 5 * 1024 * 1024) { setMessage({ error: "Choose an image smaller than 5 MB." }); return; }
    const image = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      image.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = Math.min(1, 320 / Math.max(image.width, image.height));
        canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        const avatar = canvas.toDataURL("image/jpeg", 0.78);
        setForm((old) => ({ ...old, avatar })); setMessage({ ok: "Photo selected. Save your profile to apply it." });
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  async function changePassword(e) {
    e.preventDefault(); setBusy(true); setMessage({});
    try { await api("/auth/password", "PUT", pass); setPass({ current: "", password: "" }); setMessage({ ok: "Password changed successfully." }); }
    catch (err) { setMessage({ error: err.message }); }
    finally { setBusy(false); }
  }

  async function deleteAccount(e) {
    e.preventDefault();
    if (!window.confirm("Permanently delete your account and personal account data? This cannot be undone.")) return;
    setBusy(true); setMessage({});
    try { await api("/auth/me", "DELETE", { password: deletePassword }); await logout(); navigate("/", { replace: true }); }
    catch (err) { setMessage({ error: err.message }); setBusy(false); }
  }

  return (
    <main className="page account-page">
      <div className="account-heading"><span className="eyebrow">BELLESMO MEMBER</span><h2 className="page-title">My Account</h2><p>Manage your personal details and account preferences.</p></div>
      <section className="profile-hero">
        <button type="button" className="avatar-upload" onClick={() => fileRef.current?.click()} aria-label="Change profile photo">
          {form.avatar ? <img src={form.avatar} alt="Profile" /> : <FaUserCircle />}
          <span><FaCamera /></span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => changePhoto(e.target.files?.[0])} />
        <div><h3>{user.name}</h3><p>{user.email}</p><small>Click the photo to upload a profile picture</small></div>
        <div className="account-actions"><Link className="secondary" to="/orders">My Orders</Link>{user.role === "admin" && <Link className="secondary" to="/admin">Admin Dashboard</Link>}<button type="button" className="secondary" onClick={async () => { await logout(); navigate("/", { replace: true }); }}>Log out</button></div>
      </section>
      {message.ok && <p className="success account-message">{message.ok}</p>}{message.error && <p className="error account-message">{message.error}</p>}
      <form className="form account-form" onSubmit={saveProfile}>
        <h3>Personal information</h3><div className="account-fields">
          {input(form, setForm, "name", "Full name", { required: true, minLength: 2, autoComplete: "name" })}
          {input(form, setForm, "email", "Email address", { required: true, type: "email", autoComplete: "email" })}
          {input(form, setForm, "phone", "Phone number", { autoComplete: "tel" })}
          {input(form, setForm, "city", "City", { autoComplete: "address-level2" })}
          <label className="full-field">Delivery address<input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} autoComplete="street-address" /></label>
        </div><button className="primary" disabled={busy}>Save changes</button>
      </form>
      <form className="form account-form" onSubmit={changePassword}>
        <h3>Security</h3><p className="section-hint">For your security, your current password is never displayed.</p>
        {input(pass, setPass, "current", "Current password", { type: "password", required: true, autoComplete: "current-password" })}
        {input(pass, setPass, "password", "New password", { type: "password", required: true, minLength: 8, autoComplete: "new-password" })}
        <button className="primary" disabled={busy}>Update password</button>
      </form>
      <form className="delete-account" onSubmit={deleteAccount}>
        <div><h3>Delete account</h3><p>Permanently remove your account, email address, profile and associated personal data from Bellesmo.</p></div>
        <label>Confirm your password<input type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required autoComplete="current-password" /></label>
        <button className="danger-button" disabled={busy}><FaTrashAlt /> Delete my account permanently</button>
      </form>
    </main>
  );
}
