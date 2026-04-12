// =============================================================================
// Task 1 | Feature: Sign Up
// Covers: successful registration, validation errors, duplicate email handling,
//         cancel navigation, and post-signup redirect.
// =============================================================================

import SignUpPage from '../../support/page-objects/SignUpPage';
import LoginPage  from '../../support/page-objects/LoginPage';

describe('Sign Up', () => {
  // Generate a unique email per run to avoid "already registered" collisions
  let uniqueEmail;

  beforeEach(() => {
    uniqueEmail = `signup.test.${Date.now()}@testautomation.com`;
  });

  context('Successful Registration', () => {
    it('should register a new user and redirect to Contact List', () => {
      SignUpPage.signUp({
        firstName: 'Auto',
        lastName:  'Tester',
        email:     uniqueEmail,
        password:  'AutoTest1!',
      });

      // After successful signup the app redirects to the contact list
      cy.url().should('include', '/contactList');
      cy.get('h1').should('contain', 'Contact List');
    });

    it('should allow the newly registered user to log in immediately', () => {
      const user = {
        firstName: 'Fresh',
        lastName:  'User',
        email:     uniqueEmail,
        password:  'FreshUser1!',
      };

      // Sign up first
      SignUpPage.signUp(user);
      cy.url().should('include', '/contactList');

      // Log out, then log back in
      cy.get('#logout').click();
      LoginPage.login(user.email, user.password);
      cy.url().should('include', '/contactList');
    });
  });

  context('Form Validation', () => {
    it('should show an error when first name is missing', () => {
      SignUpPage.visit();
      SignUpPage.fillForm({ firstName: '', lastName: 'Doe', email: uniqueEmail, password: 'ValidPass1!' });
      SignUpPage.submit();
      SignUpPage.assertErrorVisible('required');
    });

    it('should show an error when last name is missing', () => {
      SignUpPage.visit();
      SignUpPage.fillForm({ firstName: 'Jane', lastName: '', email: uniqueEmail, password: 'ValidPass1!' });
      SignUpPage.submit();
      SignUpPage.assertErrorVisible('required');
    });

    it('should show an error when email is missing', () => {
      SignUpPage.visit();
      SignUpPage.fillForm({ firstName: 'Jane', lastName: 'Doe', email: '', password: 'ValidPass1!' });
      SignUpPage.submit();
      SignUpPage.assertErrorVisible('Email is invalid');
    });

    it('should show an error when password is missing', () => {
      SignUpPage.visit();
      SignUpPage.fillForm({ firstName: 'Jane', lastName: 'Doe', email: uniqueEmail, password: '' });
      SignUpPage.submit();
      SignUpPage.assertErrorVisible('required');
    });

    it('should show an error for an already-registered email', () => {
      const existingUser = {
        firstName: 'Dupe',
        lastName:  'User',
        email:     uniqueEmail,
        password:  'Dupe1234!',
      };

      // Register once
      SignUpPage.signUp(existingUser);
      cy.url().should('include', '/contactList');
      cy.get('#logout').click();

      // Attempt to register again with the same email
      SignUpPage.signUp(existingUser);
      SignUpPage.assertErrorVisible('Email address is already in use');
    });
  });

  context('Navigation', () => {
    it('should navigate to Login page when Cancel is clicked', () => {
      SignUpPage.visit();
      SignUpPage.cancel();
      LoginPage.assertOnLoginPage();
    });

    it('should reach Sign Up page from the Login page sign-up link', () => {
      LoginPage.visit();
      LoginPage.clickSignUp();
      cy.url().should('include', '/addUser');
      SignUpPage.submitButton.should('be.visible');
    });
  });
});
