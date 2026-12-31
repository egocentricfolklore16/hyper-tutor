import React from 'react';
import { renderToString } from 'react-dom/server';
import { Landing } from './landing/Landing';

/** Used only at build time, by scripts/prerender.mjs. */
export const render = () => renderToString(<React.StrictMode><Landing /></React.StrictMode>);
