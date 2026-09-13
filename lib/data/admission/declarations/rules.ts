/** Vereins- und Teamregeln — Source: Eintrittsmappe p.21–22 */

export const TEAM_RULES = [
  {
    title: "Pünktlichkeit",
    text: "Sei pünktlich! 10 Minuten vor der angegebenen Trainingszeit bist du fertig angezogen auf dem Trainingsplatz. Bei Auswärtsspielen bist du ebenfalls 10 Minuten vor Abfahrt am Treffpunkt oder 1 Stunde vor Spielstart auf dem Fußballplatz.",
  },
  {
    title: "Abmeldung",
    text: "Wenn du zum Training oder zum Spiel krank bist oder einen anderen wichtigen Termin hast, sag rechtzeitig einem deiner Trainer Bescheid und melde dich ab.",
  },
  {
    title: "Ausrüstung",
    text: "Schienbeinschoner nicht vergessen. Fußballschuhe mit Multinocken oder glatter Sohle, immer mit Doppelknoten festgebunden. Stollenschuhe sind auf unserem Sportplatz verboten! Bei Regen Regenjacke mitbringen. Mannschaftstrainingsanzug bei Spielen und wenn möglich auch beim Training.",
  },
  {
    title: "Getränke",
    text: "Bring zum Training und zum Spiel etwas zu Trinken mit — ohne Zucker und Kohlensäure in Plastikflaschen.",
  },
  {
    title: "Aufmerksamkeit",
    text: "Wenn beim Training oder vor dem Spiel etwas erklärt wird, schau die Trainer an, sei leise und pass auf.",
  },
  {
    title: "Fairplay",
    text: "Schlagen, Spucken, Ärgern, Beleidigen und in der Warteschlange Drängeln gehört sich nicht. Wir spielen fair — bei einem Foul entschuldigst du dich beim Gefoulten.",
  },
  {
    title: "Teamgeist",
    text: "Wir sind ein Team! Wir gewinnen zusammen und verlieren zusammen. Jeder in der Mannschaft ist wichtig.",
  },
  {
    title: "Respekt",
    text: "Wir sind fair und freundlich zu Gästen und Gastgebern. Wir ärgern und beleidigen gegnerische Spieler, Trainer, Zuschauer und Schiedsrichter nicht.",
  },
  {
    title: "Schiedsrichter",
    text: "Entscheidungen des Schiedsrichters akzeptieren wir — auch Fehlentscheidungen. Wichtiger als das Ergebnis ist, dass du Gelerntes anwendest und Spaß am Fußball hast.",
  },
  {
    title: "Spielzeit",
    text: "Alle sollen möglichst viel spielen. Jeder sitzt auch mal auf der Bank. Wer unentschuldigt beim Training fehlt, muss mit weniger Spielzeit rechnen.",
  },
  {
    title: "Nach Training/Spiel",
    text: "Hilf den Trainern beim Aufräumen. Prüfe, ob du alles dabei hast. Wirf deinen Müll in den Papierkorb.",
  },
  {
    title: "Training zu Hause",
    text: "Übe auch zu Hause weiter — alleine oder mit Freunden an geeigneten Plätzen.",
  },
] as const;

export const TEAM_RULES_ACKNOWLEDGMENT = {
  id: "team-rules-ack",
  required: true,
  label:
    "Ich habe die Hinweise und Vereinsregeln für Teammitglieder gelesen und werde sie beachten. (Bei Minderjährigen bestätigt der/die Erziehungsberechtigte.)",
};
