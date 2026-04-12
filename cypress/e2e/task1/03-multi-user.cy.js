// =============================================================================
// Task 1 | Feature: Adding 5 new users and logging in with each
// Strategy:
//   - Register each user via UI signup (demonstrates the full signup flow)
//   - Immediately verify the redirect to Contact List after registration
//   - Log out, then log back in via UI to confirm credentials work
//   - Each user gets a timestamp-based unique email to prevent collisions
// =============================================================================

import SignUpPage       from '../../support/page-objects/SignUpPage';
import LoginPage        from '../../support/page-objects/LoginPage';
import ContactListPage  from '../../support/page-objects/ContactListPage';

describe('Multi-User: Register 5 Users and Login With Each', () => {
  /**
   * Build 5 unique users at runtime.
   * Using a timestamp + index ensures no email collisions even across parallel runs.
   */
  const buildUsers = () => {
    const ts = Date.now();
    return [
      { firstName: 'Alice',  lastName: 'Anderson', email: `alice.${ts}@testautomation.com`,  password: 'Alice1234!' },
      { firstName: 'Bob',    lastName: 'Baker',    email: `bob.${ts}@testautomation.com`,    password: 'Bob1234!' },
      { firstName: 'Carol',  lastName: 'Clarke',   email: `carol.${ts}@testautomation.com`,  password: 'Carol1234!' },
      { firstName: 'David',  lastName: 'Dawson',   email: `david.${ts}@testautomation.com`,  password: 'David1234!' },
      { firstName: 'Eve',    lastName: 'Evans',    email: `eve.${ts}@testautomation.com`,    password: 'Eve1234!' },
    ];
  };

  const users = buildUsers();

  // ── Registration Phase ─────────────────────────────────────────────────────

  describe('Registration Phase – Sign up all 5 users', () => {
    users.forEach((user, index) => {
      it(`[User ${index + 1}] should register ${user.firstName} ${user.lastName} successfully`, () => {
        SignUpPage.visit();
        SignUpPage.fillForm(user);
        SignUpPage.submit();

        // Redirect to Contact List confirms successful registration
        cy.url().should('include', '/contactList');
        cy.get('h1').should('contain', 'Contact List');

        // Logout so we can register the next user
        ContactListPage.logout();
        LoginPage.assertOnLoginPage();
      });
    });
  });

  // ── Login Phase ────────────────────────────────────────────────────────────

  describe('Login Phase – Verify each registered user can log in', () => {
    users.forEach((user, index) => {
      it(`[User ${index + 1}] should login as ${user.firstName} ${user.lastName}`, () => {
        LoginPage.login(user.email, user.password);

        // Verify authenticated landing page
        cy.url().should('include', '/contactList');
        cy.get('h1').should('contain', 'Contact List');

        // Verify logout works before the next iteration
        ContactListPage.logout();
        LoginPage.assertOnLoginPage();
      });
    });
  });

  // ── Cross-Credential Validation ────────────────────────────────────────────

  describe('Security: user credentials should not be interchangeable', () => {
    it("should reject User 1's password when used with User 2's email", () => {
      LoginPage.login(users[1].email, users[0].password);
      LoginPage.assertErrorVisible('Incorrect username or password');
    });
  });
});
