"use server";

import { redirect } from "next/navigation";
import { db, saveMeal } from "./meals";
import { revalidatePath } from "next/cache";
import path from "path";
import fs from "node:fs/promises";

function isInvalidText(text) {
  return !text || text.trim() === 0;
}

export async function shareMeal(prevState, formData) {
  const meal = {
    title: formData.get("title"),
    summary: formData.get("summary"),
    instructions: formData.get("instructions"),
    image: formData.get("image"),
    creator: formData.get("name"),
    creator_email: formData.get("email"),
  };

  const stringInputs = [
    meal.title,
    meal.summary,
    meal.instructions,
    meal.creator,
    meal.creator_email,
  ];

  if (
    stringInputs.some(isInvalidText) ||
    !meal.creator_email.includes("@") ||
    !meal.image ||
    meal.image.size === 0
  ) {
    return {
      message: "Invalid input. Please check all fields and try again.",
    };
  }

  await saveMeal(meal);
  revalidatePath("/meals");
  redirect("/meals");
}

export async function deleteMeal(meal) {
  let imagePath;

  const imageMeal = db
    .prepare("SELECT image FROM meals WHERE slug = ?")
    .get(meal.slug);

  if (!imageMeal) {
    return { success: false, message: "meal was not found" };
  }

  imagePath = imageMeal.image;

  const stmt = db.prepare("DELETE FROM meals WHERE slug = ?");
  const info = stmt.run(meal.slug);

  if (info.changes === 0) {
    return { success: false, message: "meal was not deleted" };
  }

  if (imagePath) {
    const fullPath = path.join(process.cwd(), "public", imagePath);

    fs.unlink(fullPath);
    console.log(`${fullPath} was deleted successfuly. ✅`)
  }

  revalidatePath("/meals");

  return { success: true };
}
