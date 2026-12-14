import en from './en.json';
import es from './es.json';
import pt from './pt.json';

export interface SectorContent {
  /** Title for search results, with the words people search for. */
  searchTitle: string;
  title: string;
  lead: string;
  /** Examples of what is possible, not past projects. */
  examples: {title: string; text: string}[];
}

/** Sector pages, in the order of `Home.sectors.items`, with the DATAWISE OS modules that fit each one. */
export const SECTORS = [
  {slug: 'turismo', photo: 'turismo', modules: ['clientes-propostas', 'assistentes']},
  {slug: 'financeiro', photo: 'financeiro', modules: ['financeiro', 'documentos']},
  {slug: 'transportes', photo: 'transportes', modules: ['operacoes', 'documentos']},
  {slug: 'administracao-publica', photo: 'publica', modules: ['documentos', 'assistentes']},
  {slug: 'construcao', photo: 'construcao', modules: ['concursos', 'documentos']},
  {slug: 'industria', photo: 'industria', modules: ['operacoes', 'documentos']},
  {slug: 'retalho', photo: 'retalho', modules: ['clientes-propostas', 'operacoes']},
  {slug: 'saude', photo: 'saude', modules: ['operacoes', 'documentos']},
  {slug: 'juridico', photo: 'juridico', modules: ['assistentes', 'documentos']}
];

const CONTENT: Record<string, Record<string, SectorContent>> = {pt, en, es};

export function getSectorContent(locale: string, slug: string): SectorContent {
  return (CONTENT[locale] ?? CONTENT.pt)[slug];
}
