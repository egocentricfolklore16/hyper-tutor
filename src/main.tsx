import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Landing } from './landing/Landing';
import './landing/landing.css';

const root = document.getElementById('root')!;
const page = <React.StrictMode><Landing /></React.StrictMode>;

// The production build already contains the page's HTML (scripts/prerender.mjs); the dev server starts empty.
if (root.firstElementChild) hydrateRoot(root, page);
else createRoot(root).render(page);
