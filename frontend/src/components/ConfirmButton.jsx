import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';

/** A button that asks before it does something that cannot be undone. */
export const ConfirmButton = ({
  title,
  question,
  confirmLabel = 'Delete',
  onConfirm,
  children,
  ...button
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const close = () => setIsOpen(false);

  const confirm = async () => {
    setIsPending(true);
    await onConfirm();
    setIsPending(false);
    close();
  };

  return (
    <>
      <button type="button" {...button} onClick={() => setIsOpen(true)}>
        {children}
      </button>
      <Modal show={isOpen} onHide={close} centered aria-label={title}>
        <Modal.Header closeButton>
          <Modal.Title className="h5">{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{question}</Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={close}
          >
            Keep it
          </button>
          <button
            type="button"
            className="btn btn-danger"
            disabled={isPending}
            onClick={confirm}
          >
            {confirmLabel}
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};
