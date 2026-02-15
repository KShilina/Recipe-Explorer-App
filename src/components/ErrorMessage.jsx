function ErrorMessage({ message }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="error-message"
    >
      <p className="error-message__text">{message}</p>
    </div>
  );
}

export default ErrorMessage;
