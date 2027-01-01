import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page narrow">
      <h2 className="page-title">404</h2>
      <p className="hint">This page does not exist.</p>
      <Link className="primary" to="/">Back to Home</Link>
    </div>
  );
}
