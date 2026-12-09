import React from 'react';
import ReactDOM from 'react-dom/client';

// Tailwind CSS v4 (theme + utilities only, Preflight omitted)
import './styles/tailwind.css';

// Existing CSS files imported in exact cascade order from frontend/index.html
import './styles/main.css';
import './styles/components.css';
import './styles/animations.css';
import './styles/landing.css';
import './styles/auth.css';

import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
