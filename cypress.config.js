const { defineConfig } = require('cypress');

module.exports = defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    charts: true,
    reportPageTitle: 'Cypress Automation Report',
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
  },

  e2e: {
    setupNodeEvents(on, config) {
      require('cypress-mochawesome-reporter/plugin')(on);

      // Dynamically set viewport based on env flag
      const viewport = config.env.viewport || 'desktop';
      if (viewport === 'mobile') {
        config.viewportWidth = 375;
        config.viewportHeight = 667;
      } else {
        config.viewportWidth = 1280;
        config.viewportHeight = 800;
      }

      return config;
    },

    baseUrl: 'https://thinking-tester-contact-list.herokuapp.com',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',

    // Retry flaky tests: 1 retry on CI, 0 locally
    retries: {
      runMode: 1,
      openMode: 0,
    },

    // Timeouts
    defaultCommandTimeout: 10000,
    requestTimeout: 15000,
    responseTimeout: 15000,

    // Video & screenshots
    video: true,
    screenshotOnRunFailure: true,

    // Environment variables
    env: {
      viewport: 'desktop',
      contactListUrl: 'https://thinking-tester-contact-list.herokuapp.com',
      pokeApiBaseUrl: 'https://pokeapi.co/api/v2',
    },
  },
});
