import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { InvitationProvider } from './store/InvitationStore';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <InvitationProvider>
        <App />
      </InvitationProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
