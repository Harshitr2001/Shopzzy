import Pagination from 'react-bootstrap/Pagination';

/** The first, last and current page with its neighbours. Gaps are shown as dots. */
const visiblePages = (page, pageCount) =>
  Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    number =>
      number === 1 || number === pageCount || Math.abs(number - page) <= 1
  );

export const Pager = ({ page, pageCount, onChange }) => {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Pages" className="d-flex justify-content-center mt-4">
      <Pagination className="mb-0">
        <Pagination.Prev
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        />
        {visiblePages(page, pageCount).flatMap((number, index, pages) => [
          index > 0 && number - pages[index - 1] > 1 && (
            <Pagination.Ellipsis key={`gap-${number}`} disabled />
          ),
          <Pagination.Item
            key={number}
            active={number === page}
            onClick={() => onChange(number)}
          >
            {number}
          </Pagination.Item>,
        ])}
        <Pagination.Next
          disabled={page >= pageCount}
          onClick={() => onChange(page + 1)}
        />
      </Pagination>
    </nav>
  );
};
