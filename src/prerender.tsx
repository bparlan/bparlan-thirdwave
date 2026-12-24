import {renderToString} from 'react-dom/server';
import App from './App.tsx';

/** Used at build time by content/plugin.ts to put each page's text into its HTML file. */
export const render = (path: string) => renderToString(<App initialPath={path} />);
