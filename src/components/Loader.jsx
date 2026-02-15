function Loader({ message = "Loading…" }) {
  return (
    <div
      className="loader"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="loader__spinner" aria-hidden="true"></span>
      <span className="loader__message">{message}</span>
    </div>
  );
}

export default Loader;
