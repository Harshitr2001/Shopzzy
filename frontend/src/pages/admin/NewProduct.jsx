import { useNavigate } from 'react-router';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { ProductForm } from './ProductForm.jsx';

export const NewProduct = () => {
  const navigate = useNavigate();
  const [createProduct, isPending] = useAction(api.useCreateProductMutation());

  const submit = async body => {
    if (await createProduct(body)) navigate('/admin/products');
  };

  return (
    <ProductForm
      title="New product"
      submitLabel="Create"
      isPending={isPending}
      onSubmit={submit}
    />
  );
};
