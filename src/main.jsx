import React from 'react';
import ReactDOM from 'react-dom/client';
import AppLoader from './components/loading/AppLoader.jsx';
import './index.css';
import { installErrorCapture } from './utils/errorLog';

installErrorCapture();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppLoader />
  </React.StrictMode>,
);
