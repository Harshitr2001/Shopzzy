import { FaSearch } from 'react-icons/fa';
import { useMatch, useNavigate } from 'react-router';

export const SearchForm = () => {
  const navigate = useNavigate();
  const keyword = useMatch('/search/:keyword')?.params.keyword ?? '';

  const search = event => {
    event.preventDefault();
    const text = new FormData(event.currentTarget).get('keyword').trim();
    navigate(text ? `/search/${encodeURIComponent(text)}` : '/');
  };

  return (
    <form className="input-group" role="search" onSubmit={search}>
      <input
        key={keyword}
        type="search"
        name="keyword"
        className="form-control"
        placeholder="Search products"
        aria-label="Search products"
        maxLength={100}
        defaultValue={keyword}
      />
      <button type="submit" className="btn btn-primary" aria-label="Search">
        <FaSearch aria-hidden />
      </button>
    </form>
  );
};
