import { useParams, useSearchParams } from 'react-router';
import { Message } from '../components/Message.jsx';
import { PageTitle } from '../components/PageTitle.jsx';
import { Pager } from '../components/Pager.jsx';
import { ProductCard } from '../components/ProductCard.jsx';
import { ProductFilters } from '../components/ProductFilters.jsx';
import { QueryState } from '../components/QueryState.jsx';
import { api } from '../store/api.js';
import { formatCount } from '../utils/format.js';

const FILTERS = ['category', 'minPrice', 'maxPrice', 'rating'];

export const Home = () => {
  const { keyword } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page')) || 1;
  const filters = Object.fromEntries(
    FILTERS.map(name => [name, searchParams.get(name) || undefined])
  );
  const query = api.useGetProductsQuery({ ...filters, keyword, page });

  const changeFilters = changes =>
    setSearchParams(params => {
      for (const [name, value] of Object.entries({ ...changes, page: '' })) {
        if (value) params.set(name, value);
        else params.delete(name);
      }
      return params;
    });

  const changePage = number => {
    setSearchParams(params => {
      params.set('page', number);
      return params;
    });
    window.scrollTo(0, 0);
  };

  return (
    <div className="row g-4">
      <div className="col-lg-3">
        <ProductFilters filters={filters} onChange={changeFilters} />
      </div>
      <div className="col-lg-9">
        <PageTitle>
          {keyword ? `Results for "${keyword}"` : 'Latest products'}
        </PageTitle>
        <QueryState query={query}>
          {({ products, total, pageSize }) =>
            products.length === 0 ? (
              <Message
                title="No products found"
                text="Try another word or remove a filter."
              />
            ) : (
              <div aria-busy={query.isFetching}>
                <p className="text-secondary">
                  {formatCount(total, 'product')}
                </p>
                <div className="product-grid">
                  {products.map(product => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
                <Pager
                  page={page}
                  pageCount={Math.ceil(total / pageSize)}
                  onChange={changePage}
                />
              </div>
            )
          }
        </QueryState>
      </div>
    </div>
  );
};
