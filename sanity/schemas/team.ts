import { defineField, defineType } from "sanity";

export const team = defineType({
  name: "team",
  title: "Mannschaft",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "URL-Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "image",
      title: "Mannschaftsfoto",
      type: "image",
      options: { hotspot: true },
      fields: [{ name: "alt", title: "Alt-Text", type: "string" }],
    }),
    defineField({
      name: "description",
      title: "Beschreibung",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "trainingInfo",
      title: "Trainingszeiten",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "coaches",
      title: "Trainer / Ansprechpartner",
      type: "array",
      of: [{ type: "reference", to: [{ type: "person" }] }],
    }),
    defineField({
      name: "sortOrder",
      title: "Sortierung",
      type: "number",
      initialValue: 0,
    }),
  ],
  preview: {
    select: { title: "name", media: "image" },
  },
});
