const BASE_URL = "https://api.spoonacular.com";
const API_KEY = import.meta.env.VITE_SPOONACULAR_API_KEY;

function getApiKey() {
  const key = API_KEY;
  if (!key || key === "undefined") {
    throw new Error(
      "Missing API key. Add VITE_SPOONACULAR_API_KEY to your .env file. Get a key at spoonacular.com/food-api/console"
    );
  }
  return key;
}

async function handleResponse(response, defaultMessage) {
  const data = await response.json().catch(() => ({}));
  if (response.ok) return data;
  const message = data.message || data.error || data.status || defaultMessage;
  throw new Error(typeof message === "string" ? message : defaultMessage);
}

export async function searchRecipes(query, cuisine, offset = 0) {
  const url = new URL(`${BASE_URL}/recipes/complexSearch`);
  url.searchParams.append("apiKey", getApiKey());
  url.searchParams.append("query", query);
  url.searchParams.append("number", 5);
  url.searchParams.append("offset", offset);
  if (cuisine) url.searchParams.append("cuisine", cuisine);

  const response = await fetch(url);
  return handleResponse(response, "Failed to fetch recipes");
}

export async function getRecipeById(id) {
  const url = new URL(`${BASE_URL}/recipes/${id}/information`);
  url.searchParams.append("apiKey", getApiKey());
  url.searchParams.append("includeNutrition", "false");
  const response = await fetch(url);
  return handleResponse(response, "Failed to fetch recipe details");
}