import { Suspense } from "react";
import Link from "next/link";

import { getMeals } from "@/lib/meals";
import MealsGrid from "@/components/meals/meals-grid";
import classes from "./page.module.css";

export const metadata = {
  title: "All Meals",
  description:
    "Browse through a variety of delicious meals shared by our community.",
};

export default async function MealsPage() {
  const loading = <p className={classes.loading}>Loading meals...</p>;

  return (
    <>
      <header className={classes.header}>
        <h1>
          Delicious meals, created{" "}
          <span className={classes.highlight}>by you</span>
        </h1>
        <p>
          Choose your favorite recipe and cook it yourself. It is easy and fun!
        </p>
        <p className={classes.cta}>
          <Link href="/meals/share">Share Your Favorite Recipe</Link>
        </p>
      </header>
      <main>
        <Suspense fallback={loading}>
          <Meals />
        </Suspense>
      </main>
    </>
  );
}

async function Meals() {
  const meals = await getMeals();

  return <MealsGrid meals={meals} />;
}
