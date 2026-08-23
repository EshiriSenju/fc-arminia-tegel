import { post } from "./post";
import { event } from "./event";
import { team } from "./team";
import { person } from "./person";
import { documentSchema } from "./document";
import { legalPage } from "./legalPage";
import { siteSettings } from "./siteSettings";

export const schemaTypes = [
  post,
  event,
  team,
  person,
  documentSchema,
  legalPage,
  siteSettings,
];
