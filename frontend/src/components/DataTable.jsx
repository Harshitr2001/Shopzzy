import { useState } from 'react';
import { FaSort, FaSortDown, FaSortUp } from 'react-icons/fa';
import { Pager } from './Pager.jsx';

const PAGE_SIZE = 10;

const compare = (a, b) =>
  typeof a === 'number' && typeof b === 'number'
    ? a - b
    : String(a).localeCompare(String(b), undefined, { numeric: true });

const SortIcon = ({ direction }) => {
  if (direction === 'ascending') return <FaSortUp aria-hidden />;
  if (direction === 'descending') return <FaSortDown aria-hidden />;
  return <FaSort aria-hidden className="opacity-50" />;
};

/**
 * A table with search, sorting and pages. Each column has a label and a value function, used for
 * sorting, searching and display. Columns can also have a render function for display only.
 */
export const DataTable = ({ columns, rows, actions, emptyText }) => {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);

  if (rows.length === 0) {
    return <p className="text-secondary py-4">{emptyText}</p>;
  }

  const term = search.trim().toLowerCase();
  const found = rows.filter(row =>
    columns.some(column =>
      String(column.value(row)).toLowerCase().includes(term)
    )
  );
  if (sort) {
    const { value } = columns.find(column => column.label === sort.label);
    const sign = sort.direction === 'ascending' ? 1 : -1;
    found.sort((a, b) => sign * compare(value(a), value(b)));
  }
  const pageCount = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;

  const toggleSort = label =>
    setSort(current => ({
      label,
      direction:
        current?.label === label && current.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    }));

  return (
    <>
      <input
        type="search"
        className="form-control table-search mb-3"
        placeholder="Search this list"
        aria-label="Search this list"
        value={search}
        onChange={event => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
      <table className="table align-middle data-table">
        <thead>
          <tr>
            {columns.map(({ label }) => {
              const direction =
                sort?.label === label ? sort.direction : undefined;
              return (
                <th key={label} scope="col" aria-sort={direction}>
                  <button type="button" onClick={() => toggleSort(label)}>
                    {label} <SortIcon direction={direction} />
                  </button>
                </th>
              );
            })}
            {actions && (
              <th scope="col" className="text-end">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {found.slice(start, start + PAGE_SIZE).map(row => (
            <tr key={row._id}>
              {columns.map(({ label, value, render }) => (
                <td key={label} data-label={label}>
                  {render ? render(row) : value(row)}
                </td>
              ))}
              {actions && (
                <td data-label="Actions" className="text-md-end text-nowrap">
                  {actions(row)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {found.length === 0 && (
        <p className="text-secondary">Nothing matches your search.</p>
      )}
      <Pager page={currentPage} pageCount={pageCount} onChange={setPage} />
    </>
  );
};
