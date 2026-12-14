import en from './en.json';
import es from './es.json';
import pt from './pt.json';

type Cell = string | {tag: string; tone: string};

export type ScreenBlock =
  | {kind: 'kpis'; items: {label: string; value: string}[]}
  | {kind: 'chips'; items: string[]}
  | {kind: 'table'; head: string[]; rows: Cell[][]}
  | {kind: 'board'; lanes: {name: string; cards: {title: string; note: string}[]}[]}
  | {kind: 'bars'; items: {label: string; height: number}[]}
  | {kind: 'chat'; messages: {who: 'ask' | 'answer'; text: string; sources: string[]}[]};

export interface ModuleScreen {
  title: string;
  blocks: ScreenBlock[];
}

export interface OsModule {
  id: string;
  name: string;
  /** Title for search results, with the words people search for. */
  searchTitle: string;
  title: string;
  lead: string;
  checks: string[];
  screen: ModuleScreen;
  flow: {title: string; steps: {title: string; text: string}[]; screen: ModuleScreen};
}

export interface OsContent {
  ui: typeof pt.ui;
  intro: typeof pt.intro;
  shared: {title: string; text: string}[];
  modules: OsModule[];
}

/**
 * Content of the DATAWISE OS pages. It lists only capabilities found in the product code
 * (December 2026); every name and figure inside the screens is invented.
 */
const CONTENT = {pt, en, es} as unknown as Record<string, OsContent>;

export const MODULE_IDS = pt.modules.map(item => item.id);

export function getOsContent(locale: string): OsContent {
  return CONTENT[locale] ?? CONTENT.pt;
}
