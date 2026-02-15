import { Link } from "react-router-dom";

function RecipeCard({ recipe }) {
  return (
    <article className="recipe-card">
      <Link
        to={`/recipe/${recipe.id}`}
        className="recipe-link"
        aria-label={`View details for ${recipe.title}`}
      >
        <img
          src={recipe.image}
          alt={recipe.title}
          className="recipe-image"
          loading="lazy"
        />

        <h2 className="recipe-title">
          {recipe.title}
        </h2>
      </Link>
    </article>
  );
}

export default RecipeCard;
