declare module "opentype.js" {
  export class Font {
    charToGlyph(char: string): { name: string; index: number; unicode?: number };
  }

  export function parse(buffer: ArrayBuffer): Font;
}
