// =============================================================================
// Page Object Model: Add Contact Page
// =============================================================================

class AddContactPage {
  get firstNameInput()    { return cy.get('#firstName'); }
  get lastNameInput()     { return cy.get('#lastName'); }
  get birthdateInput()    { return cy.get('#birthdate'); }
  get emailInput()        { return cy.get('#email'); }
  get phoneInput()        { return cy.get('#phone'); }
  get street1Input()      { return cy.get('#street1'); }
  get street2Input()      { return cy.get('#street2'); }
  get cityInput()         { return cy.get('#city'); }
  get stateProvinceInput(){ return cy.get('#stateProvince'); }
  get postalCodeInput()   { return cy.get('#postalCode'); }
  get countryInput()      { return cy.get('#country'); }
  get submitButton()      { return cy.get('#submit'); }
  get cancelButton()      { return cy.get('#cancel'); }
  get errorMessage()      { return cy.get('#error'); }

  visit() {
    cy.visit('/addContact');
    return this;
  }

  fillForm(contact) {
    if (contact.firstName)     this.firstNameInput.clear().type(contact.firstName);
    if (contact.lastName)      this.lastNameInput.clear().type(contact.lastName);
    if (contact.birthdate)     this.birthdateInput.clear().type(contact.birthdate);
    if (contact.email)         this.emailInput.clear().type(contact.email);
    if (contact.phone)         this.phoneInput.clear().type(contact.phone);
    if (contact.street1)       this.street1Input.clear().type(contact.street1);
    if (contact.street2)       this.street2Input.clear().type(contact.street2);
    if (contact.city)          this.cityInput.clear().type(contact.city);
    if (contact.stateProvince) this.stateProvinceInput.clear().type(contact.stateProvince);
    if (contact.postalCode)    this.postalCodeInput.clear().type(contact.postalCode);
    if (contact.country)       this.countryInput.clear().type(contact.country);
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
}

export default new AddContactPage();
