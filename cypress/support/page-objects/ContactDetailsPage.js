// =============================================================================
// Page Object Model: Contact Details Page
// =============================================================================

class ContactDetailsPage {
  get editContactBtn()  { return cy.get('#edit-contact'); }
  get deleteContactBtn(){ return cy.get('#delete'); }
  get returnToListBtn() { return cy.get('#return'); }
  get firstNameField()  { return cy.get('#firstName'); }
  get lastNameField()   { return cy.get('#lastName'); }
  get cityField()       { return cy.get('#city'); }
  get countryField()    { return cy.get('#country'); }

  // Edit Contact form selectors (when in edit mode)
  get street1Input()       { return cy.get('#street1'); }
  get street2Input()       { return cy.get('#street2'); }
  get cityInput()          { return cy.get('#city'); }
  get stateProvinceInput() { return cy.get('#stateProvince'); }
  get postalCodeInput()    { return cy.get('#postalCode'); }
  get countryInput()       { return cy.get('#country'); }
  get submitEditButton()   { return cy.get('#submit'); }
  get cancelEditButton()   { return cy.get('#cancel'); }

  clickEdit() {
    this.editContactBtn.click();
    return this;
  }

  clickDelete() {
    this.deleteContactBtn.click();
    return this;
  }

  returnToList() {
    this.returnToListBtn.click();
    return this;
  }

  updateAddressFields(address) {
    if (address.street1)       this.street1Input.clear().type(address.street1);
    if (address.street2)       this.street2Input.clear().type(address.street2);
    if (address.city)          this.cityInput.clear().type(address.city);
    if (address.stateProvince) this.stateProvinceInput.clear().type(address.stateProvince);
    if (address.postalCode)    this.postalCodeInput.clear().type(address.postalCode);
    if (address.country)       this.countryInput.clear().type(address.country);
    return this;
  }

  submitEdit() {
    this.submitEditButton.click();
    return this;
  }

  assertOnContactDetailsPage() {
    cy.url().should('include', '/contactDetails');
    return this;
  }
}

export default new ContactDetailsPage();
