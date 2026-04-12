// =============================================================================
// Custom Cypress Commands
// Reusable, chainable helpers shared across all specs
// =============================================================================

/**
 * Registers a new user via the UI signup form.
 * @param {Object} user - { firstName, lastName, email, password }
 */
Cypress.Commands.add('signUp', (user) => {
  cy.visit('/addUser');
  cy.get('#firstName').clear();
  if (typeof user.firstName === 'string' && user.firstName.length > 0) {
    cy.get('#firstName').type(user.firstName);
  }

  cy.get('#lastName').clear();
  if (typeof user.lastName === 'string' && user.lastName.length > 0) {
    cy.get('#lastName').type(user.lastName);
  }

  cy.get('#email').clear();
  if (typeof user.email === 'string' && user.email.length > 0) {
    cy.get('#email').type(user.email);
  }

  cy.get('#password').clear();
  if (typeof user.password === 'string' && user.password.length > 0) {
    cy.get('#password').type(user.password);
  }

  cy.get('#submit').click();
});

/**
 * Logs in via the UI login form.
 * @param {string} email
 * @param {string} password
 */
Cypress.Commands.add('loginUI', (email, password) => {
  cy.visit('/');
  cy.get('#email').clear().type(email);
  cy.get('#password').clear().type(password);
  cy.get('#submit').click();
});

/**
 * Logs in via API (bypasses UI) and sets auth token in localStorage.
 * Dramatically speeds up tests that need an authenticated state.
 * @param {string} email
 * @param {string} password
 */
Cypress.Commands.add('loginViaAPI', (email, password) => {
  cy.clearCookies();
  cy.clearLocalStorage();

  cy.request({
    method: 'POST',
    url: `${Cypress.env('contactListUrl')}/users/login`,
    body: { email, password },
    headers: { 'Content-Type': 'application/json' },
    jar: false,
    failOnStatusCode: false,
  }).then((response) => {
    expect(response.status).to.eq(200);
    window.localStorage.setItem('token', response.body.token);
  });
});

/**
 * Creates a contact via API (fast test setup without UI interaction).
 * Requires prior loginViaAPI call or a token in localStorage.
 * @param {Object} contact - contact details object
 */
Cypress.Commands.add('createContactViaAPI', (contact) => {
  const token = window.localStorage.getItem('token');
  cy.request({
    method: 'POST',
    url: `${Cypress.env('contactListUrl')}/contacts`,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: {
      firstName: contact.firstName,
      lastName: contact.lastName,
      birthdate: contact.birthdate,
      email: contact.email,
      phone: contact.phone,
      street1: contact.street1,
      street2: contact.street2,
      city: contact.city,
      stateProvince: contact.stateProvince,
      postalCode: contact.postalCode,
      country: contact.country,
    },
  }).then((response) => {
    expect(response.status).to.eq(201);
    return response.body;
  });
});

/**
 * Deletes all contacts for the logged-in user via API.
 * Useful for test cleanup / beforeEach state resets.
 */
Cypress.Commands.add('deleteAllContactsViaAPI', () => {
  const token = window.localStorage.getItem('token');
  cy.request({
    method: 'GET',
    url: `${Cypress.env('contactListUrl')}/contacts`,
    headers: { Authorization: `Bearer ${token}` },
  }).then((response) => {
    const contacts = response.body;
    contacts.forEach((contact) => {
      cy.request({
        method: 'DELETE',
        url: `${Cypress.env('contactListUrl')}/contacts/${contact._id}`,
        headers: { Authorization: `Bearer ${token}` },
      });
    });
  });
});

/**
 * Navigates to the Contact List page and waits for it to be visible.
 */
Cypress.Commands.add('goToContactList', () => {
  cy.visit('/contactList');
  cy.get('.contactTable', { timeout: 10000 }).should('be.visible');
});

/**
 * Generates a unique email to prevent signup collisions across test runs.
 * @param {string} base - base prefix for email
 * @returns {string} unique email
 */
Cypress.Commands.add('generateUniqueEmail', (base = 'user') => {
  const timestamp = Date.now();
  return `${base}.${timestamp}@testautomation.com`;
});
