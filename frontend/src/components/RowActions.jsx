import { FaEdit, FaTrash } from 'react-icons/fa';
import { Link } from 'react-router';
import { ConfirmButton } from './ConfirmButton.jsx';

/** Edit and delete buttons for one row of an admin table. */
export const RowActions = ({ editPath, name, warning, onDelete }) => (
  <div className="d-inline-flex gap-2">
    {editPath && (
      <Link
        to={editPath}
        className="btn btn-outline-secondary btn-sm"
        aria-label={`Open ${name}`}
      >
        <FaEdit aria-hidden />
      </Link>
    )}
    {onDelete && (
      <ConfirmButton
        className="btn btn-outline-danger btn-sm"
        aria-label={`Delete ${name}`}
        title={`Delete ${name}?`}
        question={warning}
        onConfirm={onDelete}
      >
        <FaTrash aria-hidden />
      </ConfirmButton>
    )}
  </div>
);
