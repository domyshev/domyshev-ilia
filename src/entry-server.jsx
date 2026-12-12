import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { parseRoute } from './routes.js';
export function render(path) {
  return renderToString(<App initialRoute={parseRoute(path)} />);
}
