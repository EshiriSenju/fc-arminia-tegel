import { defineField, defineType } from "sanity";

export const post = defineType({
  name: "post",
  title: "Beitrag",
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
      name: "category",
      title: "Kategorie",
      type: "string",
      options: {
        list: [
          { title: "Verein", value: "Verein" },
          { title: "Fußball", value: "Fußball" },
          { title: "Jugend", value: "Jugend" },
          { title: "Veranstaltungen", value: "Veranstaltungen" },
          { title: "Spielberichte", value: "Spielberichte" },
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "featuredImage",
      title: "Beitragsbild",
      type: "image",
      options: { hotspot: true },
      fields: [{ name: "alt", title: "Alt-Text", type: "string" }],
    }),
    defineField({
      name: "excerpt",
      title: "Kurztext",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(300),
    }),
    defineField({
      name: "body",
      title: "Inhalt",
      type: "array",
      of: [
        { type: "block" },
        {
          type: "image",
          options: { hotspot: true },
          fields: [{ name: "alt", title: "Alt-Text", type: "string" }],
        },
      ],
    }),
    defineField({
      name: "publishedAt",
      title: "Veröffentlichungsdatum",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: "author",
      title: "Autor",
      type: "reference",
      to: [{ type: "person" }],
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Entwurf", value: "draft" },
          { title: "Veröffentlicht", value: "published" },
        ],
      },
      initialValue: "draft",
    }),
  ],
  orderings: [
    {
      title: "Datum, neu zuerst",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
  ],
  preview: {
    select: { title: "title", subtitle: "category", media: "featuredImage" },
  },
});
