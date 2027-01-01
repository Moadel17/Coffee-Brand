import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";

export function About() {
  return (
    <div className="page">
      <h2 className="page-title">About Bellesmo</h2>
      <p>
        Bellesmo is a coffee shop serving coffee, tea, juices and more. Handpicked beans, crafted
        for bold flavors and a smooth experience.
      </p>
      <div className="row">
        <Link className="secondary" to="/shop">Browse the shop</Link>
        <Link className="secondary" to="/places">Visit us</Link>
      </div>
    </div>
  );
}

// Tanta branch: change these values to the real ones.
// To move the pin: right-click the spot in Google Maps and copy the two numbers.
const branch = {
  name: "Bellesmo Tanta",
  address: "El-Bahr Street, Tanta, Gharbia, Egypt",
  lat: 30.7885,
  lng: 31.0019,
  hours: "Daily 8:00 AM - 12:00 AM",
  phone: "010 0000 0000",
  services: "Dine in, takeaway and free Wi-Fi",
};

export function Places() {
  const point = `${branch.lat},${branch.lng}`;
  return (
    <div className="page">
      <h2 className="page-title">Our Places</h2>
      <div className="box">
        <h3>{branch.name}</h3>
        <p><strong>Address:</strong> {branch.address}</p>
        <p><strong>Hours:</strong> {branch.hours}</p>
        <p><strong>Phone:</strong> {branch.phone}</p>
        <p><strong>Services:</strong> {branch.services}</p>
      </div>
      <iframe
        className="map"
        title={`Map of ${branch.name}`}
        src={`https://maps.google.com/maps?q=${point}&z=16&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="row">
        <a className="primary" href={`https://www.google.com/maps/search/?api=1&query=${point}`} target="_blank" rel="noreferrer">
          Open in Google Maps
        </a>
        <a className="secondary" href={`https://www.google.com/maps/dir/?api=1&destination=${point}`} target="_blank" rel="noreferrer">
          Get directions
        </a>
      </div>
    </div>
  );
}

const empty = { name: "", email: "", body: "" };

export function Contact() {
  const [form, setForm] = useState(empty);
  const [message, setMessage] = useState({});

  const change = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      await api("/contact", "POST", form);
      setForm(empty);
      setMessage({ ok: "Your message was sent" });
    } catch (err) {
      setMessage({ error: err.message });
    }
  }

  return (
    <div className="page narrow">
      <h2 className="page-title">Contact Us</h2>
      <form className="form" onSubmit={submit}>
        <label>Name<input required minLength={2} value={form.name} onChange={change("name")} /></label>
        <label>Email<input required type="email" value={form.email} onChange={change("email")} /></label>
        <label>Message<textarea required minLength={5} rows={5} value={form.body} onChange={change("body")} /></label>
        {message.ok && <p className="success">{message.ok}</p>}
        {message.error && <p className="error">{message.error}</p>}
        <button className="primary">Send</button>
      </form>
    </div>
  );
}
