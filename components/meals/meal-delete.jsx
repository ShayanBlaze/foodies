import { deleteMeal } from "@/lib/actions";

function MealDelete({ meal }) {
  const deleteMealWithProp = deleteMeal.bind(null, meal);

  return (
    <form action={deleteMealWithProp}>
      <button>Delete</button>
    </form>
  );
}

export default MealDelete;
