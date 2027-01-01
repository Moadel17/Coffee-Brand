import { useEffect, useRef, useContext, useState } from "react";
import { api } from "../../api";
import lottie from "lottie-web";
import "./signin.css";
import sign from "../../assets/animations/Login and Sign up.json";
import { Window } from "../../Context/windowWidth";

export default function SignIn() {
  const isWindow = useContext(Window);
  const animationRef = useRef(null);

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  async function subscribe(e) {
    e.preventDefault();
    try {
      await api("/subscribe", "POST", { email });
      setEmail("");
      setMessage("Done! Use the same email for your account to get the discount.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    const anim = lottie.loadAnimation({
      container: animationRef.current,
      animationData: sign,
      loop: true,
    });
    return () => anim.destroy();
  }, []);

  return (
    <section className="signin-section">
      <div
        className="sign-left"
        style={{ display: isWindow > 800 ? "block" : "none" }}>
        <div ref={animationRef} className="lottie" />
      </div>

      <div
        className="sign-right"
        style={{ width: isWindow > 800 ? "50%" : "100%" }}>
        <h3>Sign Up For An Instant</h3>
        <h5>%15 Discount</h5>
        <p>on your first order</p>
        <form className="form-fill" onSubmit={subscribe}>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter Your Email"
          />
          <button>Subscribe</button>
          {message && <p>{message}</p>}
        </form>
      </div>
    </section>
  );
}
