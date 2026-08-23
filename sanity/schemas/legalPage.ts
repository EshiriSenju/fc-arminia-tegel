import { defineField, defineType } from "sanity";

export const legalPage = defineType({
  name: "legalPage",
  title: "Rechtliche Seite",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Titel",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL-Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
        slugify: (input) => input.toLowerCase().replace(/\s+/g, "-"),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "content",
      title: "Inhalt",
      type: "array",
      of: [{ type: "block" }],
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "slug.current" },
  },
});
