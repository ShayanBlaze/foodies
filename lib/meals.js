import fs from "node:fs";
import sql from "better-sqlite3";
import slugify from "slugify";
import xss from "xss";

export const db = sql("meals.db");

export async function getMeals() {
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return db.prepare("SELECT * FROM meals").all();
}

export function getMealBySlug(slug) {
  return db.prepare("SELECT * FROM meals WHERE slug = ?").get(slug);
}

export async function saveMeal(meal) {
  meal.slug = slugify(meal.title, { lower: true });
  meal.instructions = xss(meal.instructions);

  const extension = meal.image.name.split(".").pop();
  const randomId = Math.random().toString(36).substring(2, 15);
  const fileName = `${meal.slug}-${randomId}.${extension}`;

  const stream = fs.createWriteStream(`public/images/${fileName}`);
  const buffredImage = await meal.image.arrayBuffer();

  stream.write(
    Buffer.from(buffredImage, (error) => {
      if (error) {
        throw new Error("Failed to write image file");
      }
    })
  );

  meal.image = `/images/${fileName}`;

  db.prepare(
    `INSERT INTO meals (title, summary, instructions, image, creator, creator_email, slug) 
    VALUES (
    @title,
    @summary,
    @instructions,
    @image,
    @creator,
    @creator_email, 
    @slug
    )`
  ).run(meal);
}
