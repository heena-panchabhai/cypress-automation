// =============================================================================
// Page Object Model: Login Page
// =============================================================================

class LoginPage {
  get emailInput()    { return cy.get('#email'); }
  get passwordInput() { return cy.get('#password'); }
  get submitButton()  { return cy.get('#submit'); }
  get signUpButton()  { return cy.get('#signup'); }
  get errorMessage()  { return cy.get('#error'); }

  visit() {
    cy.visit('/');
    return this;
  }

  login(email, password) {
    this.visit();
    this.emailInput.clear();
    if (typeof email === 'string' && email.length > 0) {
      this.emailInput.type(email);
    }

    this.passwordInput.clear();
    if (typeof password === 'string' && password.length > 0) {
      this.passwordInput.type(password);
    }

    this.submitButton.click();
    return this;
  }

  clickSignUp() {
    this.signUpButton.click();
    return this;
  }

  assertErrorVisible(message) {
    this.errorMessage.should('be.visible').and('contain', message);
    return this;
  }

  assertOnLoginPage() {
    const baseUrl = Cypress.config('baseUrl').replace(/\/$/, '');
    cy.url().should('match', new RegExp(`^${baseUrl}(?:/login)?/?$`));
    this.submitButton.should('be.visible');
    return this;
  }
}

export default new LoginPage();
