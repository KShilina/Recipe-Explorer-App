import { useState, useRef, useEffect } from "react";
import { searchRecipes } from "../api/spoonacular";
import SearchBar from "../components/SearchBar";
import RecipeCard from "../components/RecipeCard";
import Pagination from "../components/Pagination";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [lastSearchedQuery, setLastSearchedQuery] = useState(null);

  const resultsRef = useRef(null);

  useEffect(() => {
    if (recipes.length > 0) {
      resultsRef.current?.focus();
    }
  }, [recipes]);

  async function handleSearch(newPage = 1) {
    const hasQuery = query.trim().length > 0;
    const hasCuisine = cuisine.length > 0;
    if (!hasQuery && !hasCuisine) {
      setFormError("Please enter a search term or select a cuisine.");
      return;
    }

    setFormError(null);
    setLoading(true);
    setError(null);
    setLastSearchedQuery(hasQuery ? query.trim() : cuisine);

    try {
      // await new Promise((r) => setTimeout(r, 2000)); // 2 sec delay for testing screen reader
      const offset = (newPage - 1) * 5;
      const data = await searchRecipes(query.trim(), cuisine, offset);
      setRecipes(data.results);
      setTotalResults(data.totalResults);
      setPage(newPage);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const totalPages = Math.ceil(totalResults / 5);

  // Status text for screen reader announcements (persistent live region)
  const statusAnnouncement =
    loading
      ? "Loading recipes…"
      : error
        ? error
        : recipes.length > 0
          ? `${totalResults} results found.`
          : lastSearchedQuery && !loading
            ? `No recipes found for "${lastSearchedQuery}". Try different keywords or cuisine.`
            : "";

  return (
    <>
      <SearchBar
        query={query}
        onQueryChange={setQuery}
        onSearch={() => handleSearch(1)}
        cuisine={cuisine}
        onCuisineChange={setCuisine}
        formError={formError}
      />

      {/* Persistent live region for screen reader announcements */}
      <div
        className="visually-hidden"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {statusAnnouncement}
      </div>

      {loading && <Loader message="Loading recipes…" />}
      <ErrorMessage message={error} />

      <section
        className="results-section"
        ref={resultsRef}
        tabIndex="-1"
        aria-live="polite"
        aria-busy={loading}
      >
        {recipes.length > 0 && (
          <p className="results-count">{totalResults} results found.</p>
        )}

        {recipes.length === 0 && !loading && lastSearchedQuery && (query.trim() === lastSearchedQuery || cuisine === lastSearchedQuery) && (
          <p className="results-empty">{`No recipes found for "${lastSearchedQuery}". Try different keywords or cuisine.`}</p>
        )}

        <div className="results-grid">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      </section>

      {totalPages > 1 && (
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={handleSearch}
        />
      )}
    </>
  );
}