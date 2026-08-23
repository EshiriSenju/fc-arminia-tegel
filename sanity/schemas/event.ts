import { defineField, defineType } from "sanity";

export const event = defineType({
  name: "event",
  title: "Termin",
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
      options: { source: "title", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "date",
      title: "Datum",
      type: "date",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "time",
      title: "Uhrzeit",
      type: "string",
      description: "z.B. 19:00",
    }),
    defineField({
      name: "location",
      title: "Ort",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Beschreibung",
      type: "text",
      rows: 4,
    }),
    defineField({
      name: "category",
      title: "Kategorie",
      type: "string",
      options: {
        list: [
          { title: "Spiel", value: "Spiel" },
          { title: "Training", value: "Training" },
          { title: "Veranstaltung", value: "Veranstaltung" },
          { title: "Verein", value: "Verein" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "team",
      title: "Mannschaft",
      type: "reference",
      to: [{ type: "team" }],
    }),
  ],
  orderings: [
    {
      title: "Datum, aufsteigend",
      name: "dateAsc",
      by: [{ field: "date", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "date", description: "location" },
  },
});
