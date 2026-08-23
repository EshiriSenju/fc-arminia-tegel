import { defineField, defineType } from "sanity";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Seiteneinstellungen",
  type: "document",
  fields: [
    defineField({
      name: "clubName",
      title: "Vereinsname",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slogan",
      title: "Slogan",
      type: "string",
    }),
    defineField({
      name: "identityLine",
      title: "Identitätszeile",
      type: "string",
      description: 'z.B. "BERLIN · TEGEL · SEIT 1977"',
    }),
    defineField({
      name: "address",
      title: "Straße",
      type: "string",
    }),
    defineField({
      name: "postalCode",
      title: "PLZ",
      type: "string",
    }),
    defineField({
      name: "city",
      title: "Stadt",
      type: "string",
    }),
    defineField({
      name: "phone",
      title: "Telefon",
      type: "string",
    }),
    defineField({
      name: "email",
      title: "E-Mail",
      type: "string",
    }),
    defineField({
      name: "contactName",
      title: "Ansprechpartner",
      type: "string",
    }),
    defineField({
      name: "heroHeadline",
      title: "Hero-Überschrift",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "heroSubheadline",
      title: "Hero-Unterüberschrift",
      type: "string",
    }),
    defineField({
      name: "heroIntro",
      title: "Hero-Einleitung",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "instagram",
      title: "Instagram URL",
      type: "url",
    }),
    defineField({
      name: "facebook",
      title: "Facebook URL",
      type: "url",
    }),
    defineField({
      name: "shopUrl",
      title: "Shop URL",
      type: "url",
    }),
    defineField({
      name: "officeLabel",
      title: "Geschäftsstelle Bezeichnung",
      type: "string",
    }),
    defineField({
      name: "openingHours",
      title: "Öffnungszeiten",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "maintenanceMode",
      title: "Wartungsmodus aktiv",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "maintenanceMessage",
      title: "Wartungsmodus-Nachricht",
      type: "text",
      rows: 3,
    }),
    defineField({
      name: "seoTitle",
      title: "SEO-Titel",
      type: "string",
    }),
    defineField({
      name: "seoDescription",
      title: "SEO-Beschreibung",
      type: "text",
      rows: 2,
    }),
    defineField({
      name: "aboutContent",
      title: "Über uns Inhalt",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "membershipContent",
      title: "Mitgliedschaft Inhalt",
      type: "array",
      of: [{ type: "block" }],
    }),
  ],
  preview: {
    prepare() {
      return { title: "Seiteneinstellungen" };
    },
  },
});
