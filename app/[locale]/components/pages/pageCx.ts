import home from '../home/home.module.css';
import pages from './pages.module.css';

/** Like `cx`, for the inner pages: each name resolves in both the base and the page stylesheet. */
export function pageCx(names: string): string {
  return names
    .split(' ')
    .flatMap(name => [home[name], pages[name]])
    .filter(Boolean)
    .join(' ');
}
