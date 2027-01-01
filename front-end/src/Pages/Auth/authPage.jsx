import { useContext, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { Auth } from "../../Context/auth";
import { FaCoffee } from "react-icons/fa";

export default function AuthPage({ signup = false }) {
  const { user, signIn } = useContext(Auth);
  const { state } = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={state?.from || "/profile"} replace />;
  const field = (name, label, props = {}) => <label>{label}<input required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...props} /></label>;
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await signIn(signup ? "/auth/register" : "/auth/login", form); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  return <main className="auth-shell"><section className="auth-card">
    <div className="auth-mark"><FaCoffee /></div><span className="eyebrow">WELCOME TO BELLESMO</span>
    <h2>{signup ? "Create your account" : "Welcome back"}</h2><p>{signup ? "Join us and make every coffee moment special." : "Sign in to continue your coffee journey."}</p>
    <form className="form" onSubmit={submit}>
      {signup && field("name", "Full name", { minLength: 2, autoComplete: "name", placeholder: "Your name" })}
      {field("email", "Email address", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
      {field("password", "Password", { type: "password", minLength: signup ? 8 : undefined, autoComplete: signup ? "new-password" : "current-password", placeholder: "••••••••" })}
      {error && <p className="error">{error}</p>}
      <button className="primary" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
    </form>
    <p className="hint">{signup ? "Already have an account? " : "New to Bellesmo? "}<Link to={signup ? "/login" : "/signup"} state={state}>{signup ? "Sign in" : "Create an account"}</Link></p>
  </section></main>;
}
