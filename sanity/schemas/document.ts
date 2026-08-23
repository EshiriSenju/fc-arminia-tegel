import { defineField, defineType } from "sanity";

export const documentSchema = defineType({
  name: "document",
  title: "Dokument",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Titel",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "file",
      title: "Datei",
      type: "file",
    }),
    defineField({
      name: "category",
      title: "Kategorie",
      type: "string",
      options: {
        list: [
          { title: "Mitgliedschaft", value: "Mitgliedschaft" },
          { title: "Satzung", value: "Satzung" },
          { title: "Formulare", value: "Formulare" },
          { title: "Sonstiges", value: "Sonstiges" },
        ],
      },
    }),
    defineField({
      name: "description",
      title: "Beschreibung",
      type: "text",
      rows: 2,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "category" },
  },
});
