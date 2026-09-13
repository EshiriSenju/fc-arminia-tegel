import type { DocumentBlock, DocumentDefinition } from "@/lib/documents/content/types";
import { VEREINSREGELN_ICONS } from "@/lib/documents/assets/vereinsregelnIcons";

const RULES: Array<{ text: string; icon: string }> = [
  {
    icon: VEREINSREGELN_ICONS.clock,
    text: "Sei pünktlich! 10 Minuten vor der angegebenen Trainingszeit bist Du fertig angezogen auf dem Trainingsplatz. Bei Auswärtsspielen bist Du ebenfalls 10 Minuten vor Abfahrt am Treffpunkt, sofern eine Fahrgemeinschaft organisiert wurde oder 1 Stunde vor Spielstart auf dem zu spielenden Fußballplatz.",
  },
  {
    icon: VEREINSREGELN_ICONS.phone,
    text: "Wenn Du zum Training oder zum Spiel krank bist oder einen anderen wichtigen Termin hast, sag rechtzeitg einem Deiner Trainer Bescheid und melde Dich ab.",
  },
  {
    icon: VEREINSREGELN_ICONS.boots,
    text: "Achte darauf, dass Du richtig angezogen bist. Schienbeinschoner nicht vergessen und die Fußballschuhe (Sohle mit Multinocken oder glatter Sohle!) sollten immer mit einem Doppelknoten fest zugebunden sein. Stollenschuhe sind auf unserem Sportplatz verboten! Bei Regen nimm dir bitte eine Regenjacke mit.",
  },
  {
    icon: VEREINSREGELN_ICONS.water,
    text: "Bring Dir zum Training und zum Spiel was zu Trinken mit. Achte darauf, dass Du Getränke ohne Zucker und Kohlensäure in Plastikflaschen mitbringst.",
  },
  {
    icon: VEREINSREGELN_ICONS.listen,
    text: "Wenn beim Training oder vor dem Spiel etwas erklärt wird, schau die Trainer an, sei mucksmäuschenstill, spitz die Ohren und pass auf.",
  },
  {
    icon: VEREINSREGELN_ICONS.noFight,
    text: "Schlagen, Spucken, Ärgern, Beleidigen und in der Warteschlange drängeln gehört sich nicht! Das möchten wir beim Fußball nicht erleben.",
  },
  {
    icon: VEREINSREGELN_ICONS.fairPlay,
    text: "Wir spielen fair! Ein Foul kann trotzdem passieren. Du gehst dann zum Gefoulten und entschuldigst Dich!",
  },
  {
    icon: VEREINSREGELN_ICONS.team,
    text: "Wir sind ein Team! Du und die anderen Spieler, Ihr seid eine Mannschaft. Wir gewinnen zusammen und wir verlieren zusammen.",
  },
  {
    icon: VEREINSREGELN_ICONS.handshake,
    text: "Wir sind fair und freundlich zu unseren Gästen und Gastgebern! Wir ärgern und beleidigen die gegnerischen Spieler, Trainer und Zuschauer ebenso wenig wie den Schiedsrichter.",
  },
  {
    icon: VEREINSREGELN_ICONS.referee,
    text: "Entscheidungen des Schiedsrichters akzeptieren wir. Auch Fehlentscheidungen! Jedoch viel wichtiger als das Spielergebnis ist, dass Du die erlernten Dinge aus dem Training auch im Spiel anwendest.",
  },
  {
    icon: VEREINSREGELN_ICONS.bench,
    text: "Alle Spieler möchten und sollen möglichst viel spielen. Wer unentschuldigt bei Training fehlt, muss mit weniger Spielzeit rechnen!",
  },
  {
    icon: VEREINSREGELN_ICONS.cleanup,
    text: "Nach dem Training oder Spiel: Hilf den Trainern das Trainingsmaterial aufzuräumen. Schau immer nach, ob Du alles bei Dir hast. Wirf Deinen Müll in den Papierkorb.",
  },
  {
    icon: VEREINSREGELN_ICONS.practice,
    text: "Versuche auch zu Hause in deiner Freizeit weiter Fußball zu spielen und zu trainieren.",
  },
];

function buildBlocks(): DocumentBlock[] {
  const blocks: DocumentBlock[] = [
    { type: "crest", centered: true },
    {
      type: "title",
      text: "Hinweise und Vereinsregeln für Teammitglieder",
      style: "titleMd",
      align: "center",
      underline: true,
    },
    {
      type: "subtitle",
      text: "Fairplay, Teamgeist und Respekt — so macht Fußball bei Arminia Tegel Spaß.",
    },
  ];

  RULES.slice(0, 9).forEach((rule) => {
    blocks.push({ type: "ruleCard", text: rule.text, icon: rule.icon });
  });

  blocks.push({ type: "sectionBar", text: "Vereinsregeln — Fortsetzung" });

  RULES.slice(9).forEach((rule) => {
    blocks.push({ type: "ruleCard", text: rule.text, icon: rule.icon });
  });

  blocks.push({
    type: "footerNote",
    text: "F.C. Arminia Tegel 1977 e.V. · Gemeinsam fair spielen, zusammen wachsen.",
  });

  return blocks;
}

export const vereinsregelnDefinition: DocumentDefinition = {
  id: "vereinsregeln",
  showCrest: false,
  footerLeft: "F.C. Arminia Tegel 1977 e.V. — Vereinsregeln",
  getBlocks: () => buildBlocks(),
};
