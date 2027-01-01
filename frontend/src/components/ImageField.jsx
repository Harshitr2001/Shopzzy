import { useEffect, useState } from 'react';
import { Field } from './Field.jsx';

/** A file input that shows what has been picked. */
export const ImageField = props => {
  const [previews, setPreviews] = useState([]);

  useEffect(
    () => () => previews.forEach(preview => URL.revokeObjectURL(preview)),
    [previews]
  );

  const showPreviews = event =>
    setPreviews(
      Array.from(event.target.files, file => URL.createObjectURL(file))
    );

  return (
    <>
      <Field
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={showPreviews}
        {...props}
      />
      {previews.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-3">
          {previews.map(preview => (
            <img
              key={preview}
              src={preview}
              alt="Chosen file"
              className="image-preview"
            />
          ))}
        </div>
      )}
    </>
  );
};
