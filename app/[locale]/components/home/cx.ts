import styles from './home.module.css';

/** Resolves space-separated class names of the home stylesheet: `cx('button button-light')`. */
export function cx(names: string): string {
  return names
    .split(' ')
    .map(name => styles[name])
    .filter(Boolean)
    .join(' ');
}
