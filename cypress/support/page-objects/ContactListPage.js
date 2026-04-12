// =============================================================================
// Page Object Model: Contact List Page
// =============================================================================

class ContactListPage {
  get contactTable()   { return cy.get('.contactTable'); }
  get contactRows()    { return cy.get('.contactTableBodyRow'); }
  get addContactBtn()  { return cy.get('#add-contact'); }
  get logoutBtn()      { return cy.get('#logout'); }
  get pageHeading()    { return cy.get('h1'); }

  visit() {
    cy.visit('/contactList');
    return this;
  }

  clickAddContact() {
    this.addContactBtn.click();
    return this;
  }

  clickContact(rowIndex = 0) {
    this.contactRows.eq(rowIndex).click();
    return this;
  }

  clickContactByName(firstName, lastName) {
    this.contactRows
      .contains(`${firstName} ${lastName}`)
      .closest('tr')
      .click();
    return this;
  }

  logout() {
    this.logoutBtn.click();
    return this;
  }

  assertContactExists(firstName, lastName) {
    this.contactTable.should('contain', firstName).and('contain', lastName);
    return this;
  }

  assertContactCount(count) {
    this.contactRows.should('have.length', count);
    return this;
  }

  assertOnContactListPage() {
    cy.url().should('include', '/contactList');
    cy.get('.contactTable', { timeout: 10000 }).should('be.visible');
    return this;
  }
}

export default new ContactListPage();
