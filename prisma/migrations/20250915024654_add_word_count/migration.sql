/*
  Warnings:

  - Added the required column `wordCount` to the `Book` table without a default value. This is not possible if the table is not empty.

*/
-- Add wordCount column with default value
ALTER TABLE "public"."Book" ADD COLUMN "wordCount" INTEGER DEFAULT 0;

-- Update existing records with realistic word counts
UPDATE "public"."Book" SET "wordCount" = 47000 WHERE "title" = 'The Great Gatsby';
UPDATE "public"."Book" SET "wordCount" = 99000 WHERE "title" = 'To Kill a Mockingbird';
UPDATE "public"."Book" SET "wordCount" = 89000 WHERE "title" = '1984';
UPDATE "public"."Book" SET "wordCount" = 122000 WHERE "title" = 'Pride and Prejudice';
UPDATE "public"."Book" SET "wordCount" = 73000 WHERE "title" = 'The Catcher in the Rye';
UPDATE "public"."Book" SET "wordCount" = 95000 WHERE "title" = 'The Hobbit';
UPDATE "public"."Book" SET "wordCount" = 30000 WHERE "title" = 'Animal Farm';
UPDATE "public"."Book" SET "wordCount" = 27000 WHERE "title" = 'The Old Man and the Sea';
UPDATE "public"."Book" SET "wordCount" = 35000 WHERE "title" = 'The Alchemist';
UPDATE "public"."Book" SET "wordCount" = 16000 WHERE "title" = 'The Little Prince';
UPDATE "public"."Book" SET "wordCount" = 32000 WHERE "title" = 'Siddhartha';
UPDATE "public"."Book" SET "wordCount" = 12000 WHERE "title" = 'The Metamorphosis';
UPDATE "public"."Book" SET "wordCount" = 36000 WHERE "title" = 'The Stranger';
UPDATE "public"."Book" SET "wordCount" = 78000 WHERE "title" = 'The Picture of Dorian Gray';
UPDATE "public"."Book" SET "wordCount" = 75000 WHERE "title" = 'Frankenstein';
UPDATE "public"."Book" SET "wordCount" = 160000 WHERE "title" = 'Dracula';
UPDATE "public"."Book" SET "wordCount" = 32000 WHERE "title" = 'The Time Machine';
UPDATE "public"."Book" SET "wordCount" = 59000 WHERE "title" = 'The War of the Worlds';
UPDATE "public"."Book" SET "wordCount" = 52000 WHERE "title" = 'The Invisible Man';
UPDATE "public"."Book" SET "wordCount" = 40000 WHERE "title" = 'The Island of Dr. Moreau';

-- Update reading times based on word count (275 words per minute)
UPDATE "public"."Book" SET "readingTime" = CEIL("wordCount" / 275.0);

-- Make wordCount NOT NULL now that all records have values
ALTER TABLE "public"."Book" ALTER COLUMN "wordCount" SET NOT NULL;
