import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getRecipeById } from "../api/spoonacular";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

export default function RecipeDetailPage() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setError(null);
    async function fetchRecipe() {
      try {
        const data = await getRecipeById(id);
        setRecipe(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchRecipe();
  }, [id]);

  if (loading) return <Loader message="Loading recipe…" />;
  if (error) return <ErrorMessage message={error} />;
  if (!recipe) return <p className="recipe-detail__not-found">No recipe found.</p>;

  //Health tags
  const healthTags = [
    recipe.vegetarian && "Vegetarian",
    recipe.vegan && "Vegan",
    recipe.dairyFree && "Dairy Free",
  ].filter(Boolean);

  // Ingredients: name + measure from API (amount/unit, measures.us, or original)
  // Doc: extendedIngredients have name, amount, unit, original, measures.us (amount, unitShort, unitLong)
  const ingredients = recipe.extendedIngredients || [];

  function getIngredientMeasure(ing) {
    const us = ing.measures?.us;
    if (us && (us.amount != null || us.unitShort)) {
      const part = [us.amount, us.unitShort].filter(Boolean).join(" ").trim();
      if (part) return part;
    }
    if (ing.amount != null && ing.unit) return `${ing.amount} ${ing.unit}`.trim();
    if (ing.amount != null && !ing.unit && ing.original) return ing.original;
    if (ing.amount != null) return String(ing.amount);
    return ing.original || "";
  }

  //Split into steps
  function parseInstructionsIntoSteps(html) {
    if (!html?.trim()) return null;
    const hasList = /<ol>|<li\b/i.test(html);
    if (hasList) return null;
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const stepParts = text.split(/\s*(?=\d+[.)]\s*)/).map((s) => s.trim()).filter(Boolean);
    if (stepParts.length >= 2) {
      return stepParts.map((part) => part.replace(/^\d+[.)]\s*/, "").trim()).filter(Boolean);
    }
    return null;
  }

  return (
    <article className="recipe-detail">
      <Link to="/" className="recipe-detail__back">← Back to search</Link>
      <header className="recipe-detail__hero">
        <h1 className="recipe-detail__title">{recipe.title}</h1>
        <img
          className="recipe-detail__image"
          src={recipe.image}
          alt=""
          loading="lazy"
        />
      </header>

      <section className="recipe-detail__section" aria-labelledby="health-heading">
        <h2 id="health-heading" className="recipe-detail__heading">Health information</h2>
        {healthTags.length > 0 ? (
          <ul className="recipe-detail__tags">
            {healthTags.map((tag) => (
              <li key={tag} className="recipe-detail__tag">{tag}</li>
            ))}
          </ul>
        ) : (
          <p className="recipe-detail__no-restrictions">No diet or health restrictions.</p>
        )}
      </section>

      <section className="recipe-detail__section" aria-labelledby="ingredients-heading">
        <h2 id="ingredients-heading" className="recipe-detail__heading">Ingredients</h2>
        <ul className="recipe-detail__ingredients">
          {ingredients.map((ing) => {
            const measure = getIngredientMeasure(ing);
            return (
              <li key={ing.id} className="recipe-detail__ingredient">
                <span className="recipe-detail__ingredient-name">{ing.name}</span>
                {measure && <span className="recipe-detail__ingredient-measure">{measure}</span>}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="recipe-detail__section" aria-labelledby="instructions-heading">
        <h2 id="instructions-heading" className="recipe-detail__heading">Cooking instructions</h2>
        <div className="recipe-detail__instructions">
          {(() => {
            const steps = recipe.analyzedInstructions?.flatMap((section) => section.steps || []) ?? [];
            if (steps.length > 0) {
              return (
                <ol className="recipe-detail__steps" aria-label="Steps">
                  {steps.map((s) => (
                    <li key={s.number} className="recipe-detail__step">
                      <span className="recipe-detail__step-number" aria-hidden="true">{s.number}.</span>
                      <span className="recipe-detail__step-text">{s.step}</span>
                    </li>
                  ))}
                </ol>
              );
            }
            if (recipe.instructions?.trim()) {
              const parsedSteps = parseInstructionsIntoSteps(recipe.instructions);
              if (parsedSteps?.length > 0) {
                return (
                  <ol className="recipe-detail__steps" aria-label="Steps">
                    {parsedSteps.map((step, index) => (
                      <li key={index} className="recipe-detail__step">
                        <span className="recipe-detail__step-number" aria-hidden="true">{index + 1}.</span>
                        <span className="recipe-detail__step-text">{step}</span>
                      </li>
                    ))}
                  </ol>
                );
              }
              return (
                <div
                  className="recipe-detail__instructions-html"
                  dangerouslySetInnerHTML={{ __html: recipe.instructions }}
                />
              );
            }
            return (
              <p className="recipe-detail__instructions-empty">No instructions available.</p>
            );
          })()}
        </div>
      </section>
    </article>
  );
}