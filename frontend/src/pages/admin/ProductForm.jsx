import { Field } from '../../components/Field.jsx';
import { FormCard } from '../../components/FormCard.jsx';
import { ImageField } from '../../components/ImageField.jsx';
import { CATEGORIES } from '../../utils/constants.js';
import { readFormData } from '../../utils/forms.js';

/** onSubmit receives the form data. Without a product the form creates a new one. */
export const ProductForm = ({ product, onSubmit, ...props }) => (
  <FormCard {...props} onSubmit={form => onSubmit(readFormData(form))}>
    <Field
      label="Name"
      name="name"
      maxLength={100}
      defaultValue={product?.name}
      required
    />
    <div className="row">
      <div className="col-6">
        <Field
          label="Price (₹)"
          name="price"
          type="number"
          min="1"
          max="1000000"
          step="0.01"
          defaultValue={product?.price}
          required
        />
      </div>
      <div className="col-6">
        <Field
          label="Stock"
          name="stock"
          type="number"
          min="0"
          max="99999"
          defaultValue={product?.stock}
          required
        />
      </div>
    </div>
    <Field
      as="textarea"
      label="Description"
      name="description"
      rows="5"
      maxLength={5000}
      defaultValue={product?.description}
      required
    />
    <Field
      as="select"
      label="Category"
      name="category"
      defaultValue={product?.category ?? ''}
      required
    >
      <option value="" disabled>
        Choose a category
      </option>
      {CATEGORIES.map(category => (
        <option key={category}>{category}</option>
      ))}
    </Field>
    <Field
      label="Seller"
      name="seller"
      maxLength={100}
      defaultValue={product?.seller}
      required
    />
    <ImageField
      label={product ? 'New images (optional)' : 'Images'}
      name="images"
      hint={
        product
          ? 'Up to 5. New images replace the current ones.'
          : 'Up to 5, at most 5 MB each.'
      }
      multiple
      required={!product}
    />
  </FormCard>
);
