/** UI-Texte (en, de, fr, es, nl, it, pl, pt). Platzhalter: {name}. Begründungen kommen fertig vom Server. */
import { DE } from './strings-de';
import { EN } from './strings-en';
import { ES } from './strings-es';
import { FR } from './strings-fr';
import { IT } from './strings-it';
import { NL } from './strings-nl';
import { PL } from './strings-pl';
import { PT } from './strings-pt';

export type StringKey = keyof typeof EN;

const TABLES: Record<string, Record<StringKey, string>> = {
  de: DE,
  fr: FR,
  es: ES,
  nl: NL,
  it: IT,
  pl: PL,
  pt: PT,
};

export function t(
  language: string,
  key: StringKey,
  vars: Record<string, string | number> = {}
): string {
  const table = TABLES[language.slice(0, 2).toLowerCase()] ?? EN;
  return table[key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}
