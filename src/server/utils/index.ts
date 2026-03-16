import { CraftableIngredient } from "../../../game-config";

export function getMissingIngredients(
  requiredIngredients: CraftableIngredient[],
  chosenIngredients: string[]
) {
  const missingIngredients = <CraftableIngredient[]>[];
  requiredIngredients.forEach(ingredient => {
    if (ingredient.exact) {
      if (!chosenIngredients.includes(String(ingredient.exact)))
        missingIngredients.push(ingredient);
    } else if (ingredient.any) {
      let foundMatch = false;
      ingredient.any.forEach(
        i => (chosenIngredients.includes(String(i)) ? (foundMatch = true) : "")
      );
      if (!foundMatch) missingIngredients.push(ingredient);
    }
  });
  return missingIngredients;
}
