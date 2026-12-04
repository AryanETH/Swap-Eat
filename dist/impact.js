// U.S. EPA WARM v16, Exhibit 1-10. Net landfill factors converted from
// metric tons CO2e per US short ton to milligrams CO2e per gram of food.
export const impactSource = 'https://www.epa.gov/system/files/documents/2023-12/warm_organic_materials_v16_dec.pdf#page=10';
export const landfillFactors = Object.freeze({Meals:551, Bakery:1091, Produce:254});
export const maxFoodGrams = 10000000;

export function listedFoodGrams(listing) {
  if (!['kg','g'].includes(listing?.unit)) return null;
  const grams = Math.round(Number(listing.servings) * (listing.unit === 'kg' ? 1000 : 1));
  return grams >= 1 && grams <= maxFoodGrams ? grams : null;
}

export function landfillImpactMg(category, grams) {
  const factor = Object.hasOwn(landfillFactors, category) ? landfillFactors[category] : 0;
  if (!factor || !Number.isInteger(grams) || grams < 1 || grams > maxFoodGrams)
    throw new Error('Enter the food weight between 1 g and 10,000 kg.');
  return grams * factor;
}
