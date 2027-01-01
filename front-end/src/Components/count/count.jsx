import "./count.css";

export default function Count({ count, setCount }) {
  return (
    <div className="count-component">
      <button
        disabled={count <= 1}
        onClick={() => setCount(count - 1)}>
        -
      </button>
      <p>{count}</p>
      <button
        disabled={count >= 99}
        onClick={() => setCount(count + 1)}>
        +
      </button>
    </div>
  );
}
