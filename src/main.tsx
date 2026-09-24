import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App';
import '@/index.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);

// Atualiza o tema no <html> a partir da preferência salva.
try {
  const persistido = localStorage.getItem('vida-integrada-v1');
  if (persistido) {
    const tema = JSON.parse(persistido)?.state?.preferencias?.tema;
    if (tema) document.documentElement.dataset.tema = tema;
  }
} catch {
  /* preferência ainda não existe */
}
