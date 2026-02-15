import { CUISINES } from "../constants/cuisines";

export default function   SearchBar({
  query,
  onQueryChange,
  onSearch,
  cuisine,
  onCuisineChange,
  formError,
}) {
  function handleSubmit(e) {
    e.preventDefault();
    onSearch();
  }

  return (
    <form className="search-form" onSubmit={handleSubmit} aria-label="Recipe search form">
      <div className="search-form__row">
        <div className="search-form__field">
          <label className="search-form__label" htmlFor="search-input">Search Recipe</label>
          <input
            id="search-input"
            type="text"
            className="search-form__input"
            placeholder="e.g. pasta, soup..."
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-describedby={formError ? "search-error" : undefined}
          />
        </div>

        <div className="search-form__field">
          <label className="search-form__label" htmlFor="cuisine-select">Cuisine</label>
          <select
            id="cuisine-select"
            className="search-form__select"
            value={cuisine}
            onChange={(e) => onCuisineChange(e.target.value)}
          >
            <option value="">All Cuisines</option>
            {CUISINES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" className="search-form__submit">Search</button>
      </div>

      <div className="search-form__error-wrap">
        {formError && (
          <p id="search-error" className="search-form__error" role="alert">
            {formError}
          </p>
        )}
      </div>
    </form>
  );
}
