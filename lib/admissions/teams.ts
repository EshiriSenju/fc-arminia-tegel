export function configuredTeamRoles(): string[] {
  const raw =
    process.env.ADMISSIONS_TEAM_ROLES ||
    "G1,G2,G3,F1,F2,E1,E2,D1,D2,C1,B1,A1,Herren,Frauen";
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isConfiguredTeamRole(name: string): boolean {
  return configuredTeamRoles().includes(name);
}
