import { DataTable } from '../../components/DataTable.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { ProductImage } from '../../components/ProductImage.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { RowActions } from '../../components/RowActions.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';
import { formatPrice } from '../../utils/format.js';

const columns = [
  {
    label: 'Name',
    value: product => product.name,
    render: product => (
      <span className="d-flex align-items-center gap-3">
        <ProductImage
          url={product.images[0]?.url}
          className="table-thumbnail"
        />
        {product.name}
      </span>
    ),
  },
  { label: 'Category', value: product => product.category },
  {
    label: 'Price',
    value: product => product.price,
    render: product => formatPrice(product.price),
  },
  {
    label: 'Stock',
    value: product => product.stock,
    render: product => (
      <span className={product.stock === 0 ? 'text-danger' : undefined}>
        {product.stock}
      </span>
    ),
  },
];

export const Products = () => {
  const [deleteProduct] = useAction(api.useDeleteProductMutation());

  return (
    <>
      <PageTitle>All products</PageTitle>
      <QueryState query={api.useGetAdminProductsQuery()}>
        {products => (
          <DataTable
            columns={columns}
            rows={products}
            emptyText="There are no products yet."
            actions={product => (
              <RowActions
                name={product.name}
                editPath={`/admin/product/${product._id}`}
                warning="The product, its pictures and its reviews will be removed. Past orders stay."
                onDelete={() => deleteProduct(product._id)}
              />
            )}
          />
        )}
      </QueryState>
    </>
  );
};
