import { useNavigate, useParams } from 'react-router';
import { QueryState } from '../../components/QueryState.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { ProductForm } from './ProductForm.jsx';

export const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const query = api.useGetProductQuery(id);
  const [updateProduct, isPending] = useAction(api.useUpdateProductMutation());

  const submit = async body => {
    // Sending an unchanged stock would undo sales made while this form was open.
    if (Number(body.get('stock')) === query.data.stock) body.delete('stock');
    if (await updateProduct({ id, body })) navigate('/admin/products');
  };

  return (
    <QueryState query={query}>
      {product => (
        <ProductForm
          product={product}
          title="Edit product"
          submitLabel="Save"
          isPending={isPending}
          onSubmit={submit}
        />
      )}
    </QueryState>
  );
};
