import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import Provider from './Provider.tsx';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';
// import 'react-photo-view/dist/react-photo-view.css';
import '@mantine/dates/styles.css';
import '@mantine/core/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider>
      <App />
    </Provider>
  </StrictMode>,
);
