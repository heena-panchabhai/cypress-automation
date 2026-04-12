// =============================================================================
// Page Object Model: Sign Up Page
// =============================================================================

class SignUpPage {
  get firstNameInput() { return cy.get('#firstName'); }
  get lastNameInput()  { return cy.get('#lastName'); }
  get emailInput()     { return cy.get('#email'); }
  get passwordInput()  { return cy.get('#password'); }
  get submitButton()   { return cy.get('#submit'); }
  get cancelButton()   { return cy.get('#cancel'); }
  get errorMessage()   { return cy.get('#error'); }

  visit() {
    cy.visit('/addUser');
    this.firstNameInput.should('be.visible');
    return this;
  }

  fillForm({ firstName, lastName, email, password }) {
    this.firstNameInput.should('be.visible').and('not.be.disabled').clear();
    if (typeof firstName === 'string' && firstName.length > 0) {
      this.firstNameInput.type(firstName);
    }

    this.lastNameInput.should('be.visible').and('not.be.disabled').clear();
    if (typeof lastName === 'string' && lastName.length > 0) {
      this.lastNameInput.type(lastName);
    }

    this.emailInput.should('be.visible').and('not.be.disabled').clear();
    if (typeof email === 'string' && email.length > 0) {
      this.emailInput.type(email);
    }

    this.passwordInput.should('be.visible').and('not.be.disabled').clear();
    if (typeof password === 'string' && password.length > 0) {
      this.passwordInput.type(password);
    }

    return this;
  }

  submit() {
    this.submitButton.click();
    return this;
  }

  cancel() {
    this.cancelButton.click();
    return this;
  }

  signUp(user) {
    this.visit();
    this.fillForm(user);
    this.submit();
    return this;
  }

  assertErrorVisible(message) {
    this.errorMessage.should('be.visible').and('contain', message);
    return this;
  }
}

export default new SignUpPage();
