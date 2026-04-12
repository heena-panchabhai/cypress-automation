// =============================================================================
// Global Support File
// Imported before every spec file
// =============================================================================

import './commands';

// Suppress known third-party errors that don't affect test integrity
Cypress.on('uncaught:exception', (err) => {
  // Ignore Heroku app errors unrelated to the test flow
  if (
    err.message.includes('ResizeObserver loop') ||
    err.message.includes('Non-Error promise rejection')
  ) {
    return false;
  }
});

// Attach viewport info to each test for traceability
beforeEach(() => {
  const viewport = Cypress.env('viewport') || 'desktop';
  Cypress.log({
    name: 'Viewport',
    message: `Running on: ${viewport} (${Cypress.config('viewportWidth')}x${Cypress.config('viewportHeight')})`,
  });
});
