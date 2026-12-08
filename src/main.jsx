import React from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const name = `$$$$   $$$  $   $ $   $  $$$$ $   $ $$$$$ $   $    @@@@@ #     @@@@@  @@@ 
$   $ $   $ $$ $$  $ $  $     $   $ $     $   $      @   #       @   @   @
$   $ $   $ $ $ $   $    $$$  $$$$$ $$$$  $   $      @   #       @   @@@@@
$   $ $   $ $   $   $       $ $   $ $      $ $       @   #       @   @   @
$$$$   $$$  $   $   $   $$$$  $   $ $$$$$   $      @@@@@ ##### @@@@@ @   @`;

function App() {
  return (
    <main className="layout">
      <h1 aria-label="Domyshev Ilia"><pre aria-hidden="true">{name}</pre></h1>
      <nav aria-label="Social links">
        <a href="https://github.com/domyshev">GitHub</a>
        <a href="https://www.linkedin.com/in/domyshev-ilia/">LinkedIn</a>
      </nav>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
