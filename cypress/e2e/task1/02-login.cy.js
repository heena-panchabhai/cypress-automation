// =============================================================================
// Task 1 | Feature: Login
// Covers: successful login, invalid credentials, empty fields, logout flow.
// =============================================================================

import LoginPage from '../../support/page-objects/LoginPage';

describe('Login', () => {
  // We register a dedicated user once for all login tests via API
  const testUser = {
    firstName: 'Login',
    lastName:  'Tester',
    email:     `login.test.${Date.now()}@testautomation.com`,
    password:  'Login1234!',
  };

  before(() => {
    // Register the user via UI only once before this suite
    cy.signUp(testUser);
    cy.url().should('include', '/contactList');
    cy.get('#logout').click();
  });

  context('Successful Login', () => {
    it('should login with valid credentials and show Contact List', () => {
      LoginPage.login(testUser.email, testUser.password);
      cy.url().should('include', '/contactList');
      cy.get('h1').should('contain', 'Contact List');
    });

    it('should persist the session across a page reload', () => {
      LoginPage.login(testUser.email, testUser.password);
      cy.url().should('include', '/contactList');
      cy.reload();
      cy.url().should('include', '/contactList');
      cy.get('h1').should('contain', 'Contact List');
    });
  });

  context('Failed Login', () => {
    beforeEach(() => {
      LoginPage.visit();
    });

    it('should show error for incorrect password', () => {
      LoginPage.login(testUser.email, 'WrongPassword99!');
      LoginPage.assertErrorVisible('Incorrect username or password');
    });

    it('should show error for non-existent email', () => {
      LoginPage.login('nobody@nowhere.com', 'AnyPass123!');
      LoginPage.assertErrorVisible('Incorrect username or password');
    });

    it('should show error when email is empty', () => {
      LoginPage.login('', testUser.password);
      LoginPage.assertErrorVisible('Incorrect username or password');
    });

    it('should show error when password is empty', () => {
      LoginPage.login(testUser.email, '');
      LoginPage.assertErrorVisible('Incorrect username or password');
    });

    it('should show error for an invalid email format', () => {
      LoginPage.login('not-an-email', testUser.password);
      LoginPage.assertErrorVisible('Incorrect username or password');
    });
  });

  context('Logout Flow', () => {
    it('should logout and redirect to Login page', () => {
      LoginPage.login(testUser.email, testUser.password);
      cy.url().should('include', '/contactList');
      cy.get('#logout').click();
      LoginPage.assertOnLoginPage();
    });

    it('should not allow accessing contact list after logout', () => {
      LoginPage.login(testUser.email, testUser.password);
      cy.get('#logout').click();

      cy.intercept('GET', '/contacts').as('getContacts');
      cy.visit('/contactList');
      cy.wait('@getContacts').its('response.statusCode').should('eq', 401);

      // The app should not render the contact table for an unauthenticated user
      cy.get('.contactTable').should('not.exist');
    });
  });
});
