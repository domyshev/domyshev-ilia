import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { parseRoute } from './routes.js';
import './style.css';

const root = document.getElementById('root');
const application = <App initialRoute={parseRoute(window.location.pathname)} />;
if (root.hasChildNodes()) hydrateRoot(root, application);
else createRoot(root).render(application);
