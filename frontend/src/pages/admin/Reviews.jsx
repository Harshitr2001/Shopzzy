import { useSearchParams } from 'react-router';
import { DataTable } from '../../components/DataTable.jsx';
import { Field } from '../../components/Field.jsx';
import { PageTitle } from '../../components/PageTitle.jsx';
import { QueryState } from '../../components/QueryState.jsx';
import { Rating } from '../../components/Rating.jsx';
import { RowActions } from '../../components/RowActions.jsx';
import { useAction } from '../../hooks/useAction.js';
import { api } from '../../store/api.js';

const columns = [
  {
    label: 'Rating',
    value: review => review.rating,
    render: review => <Rating value={review.rating} />,
  },
  { label: 'Comment', value: review => review.comment },
  { label: 'User', value: review => review.name },
];

const ProductReviews = ({ productId }) => {
  const [deleteReview] = useAction(api.useDeleteReviewMutation());

  return (
    <QueryState query={api.useGetProductQuery(productId)}>
      {product => (
        <DataTable
          columns={columns}
          rows={product.reviews}
          emptyText="This product has no reviews."
          actions={review => (
            <RowActions
              name={`the review by ${review.name}`}
              warning="The review will be removed and the average rating recalculated."
              onDelete={() => deleteReview({ productId, reviewId: review._id })}
            />
          )}
        />
      )}
    </QueryState>
  );
};

export const Reviews = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const productId = searchParams.get('product') ?? '';

  return (
    <>
      <PageTitle>Product reviews</PageTitle>
      <QueryState query={api.useGetAdminProductsQuery()}>
        {products => (
          <Field
            as="select"
            label="Product"
            value={productId}
            onChange={event => setSearchParams({ product: event.target.value })}
          >
            <option value="" disabled>
              Choose a product
            </option>
            {products.map(product => (
              <option key={product._id} value={product._id}>
                {product.name} ({product.numOfReviews})
              </option>
            ))}
          </Field>
        )}
      </QueryState>
      {productId && <ProductReviews key={productId} productId={productId} />}
    </>
  );
};
