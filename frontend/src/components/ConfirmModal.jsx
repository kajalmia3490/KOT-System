import "./ConfirmModal.css";

export default function ConfirmModal({
  show,
  title = "Are you sure?",
  message,
  onConfirm,
  onCancel,
}) {
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-box">
        <h3>{title}</h3>
        <p>{message}</p>

        <div className="modal-actions">
          <button className="btn cancel" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn ok" onClick={onConfirm}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
