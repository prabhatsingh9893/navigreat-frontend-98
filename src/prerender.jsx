import React from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import HomePage from './pages/HomePage';
import MentorsPage from './pages/MentorsPage';

export function render(path) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <MotionConfig reducedMotion="user">
        <App HomePage={HomePage} MentorsPage={MentorsPage} />
      </MotionConfig>
    </MemoryRouter>
  );
}
