// =============================================================================
// Task 1 | Feature: Returning to Contact List
// Covers: "Return to Contact List" button on Details and Add pages,
//         breadcrumb-style navigation, and that list state is preserved.
// =============================================================================

import ContactListPage    from '../../support/page-objects/ContactListPage';
import ContactDetailsPage from '../../support/page-objects/ContactDetailsPage';
import AddContactPage     from '../../support/page-objects/AddContactPage';

describe('Return to Contact List', () => {
  const owner = {
    firstName: 'Return',
    lastName:  'Owner',
    email:     `return.owner.${Date.now()}@testautomation.com`,
    password:  'ReturnOwner1!',
  };

  const contact = {
    firstName:     'Listed',
    lastName:      'Contact',
    birthdate:     '1992-03-10',
    email:         'listed.contact@example.com',
    phone:         '5559876543',
    street1:       '99 List Road',
    city:          'Listburg',
    stateProvince: 'WA',
    postalCode:    '98101',
    country:       'USA',
  };

  before(() => {
    cy.signUp(owner);
    cy.url().should('include', '/contactList');
    cy.get('#logout').click();
  });

  beforeEach(() => {
    cy.loginViaAPI(owner.email, owner.password);
    cy.deleteAllContactsViaAPI();
    cy.createContactViaAPI(contact);
    cy.goToContactList();
  });

  context('From Contact Details Page', () => {
    it('should return to Contact List via the Return button', () => {
      ContactListPage.clickContact(0);
      ContactDetailsPage.assertOnContactDetailsPage();

      ContactDetailsPage.returnToList();

      ContactListPage.assertOnContactListPage();
      ContactListPage.assertContactExists(contact.firstName, contact.lastName);
    });

    it('should show the same contact in the list after returning', () => {
      ContactListPage.clickContact(0);
      ContactDetailsPage.returnToList();

      // The previously visited contact must still appear
      ContactListPage.contactRows.should('have.length', 1);
      cy.get('.contactTableBodyRow').should('contain', contact.firstName);
    });
  });

  context('From Add Contact Page', () => {
    it('should return to Contact List when Cancel is clicked on Add Contact', () => {
      ContactListPage.clickAddContact();
      cy.url().should('include', '/addContact');

      AddContactPage.cancel();

      ContactListPage.assertOnContactListPage();
    });
  });

  context('After Edit – Return Flow', () => {
    it('should return to Contact List after editing and using Return button', () => {
      ContactListPage.clickContact(0);
      ContactDetailsPage.clickEdit();

      // Cancel the edit (no changes)
      ContactDetailsPage.cancelEditButton.click();

      // Now on details page – use Return button
      ContactDetailsPage.returnToList();

      ContactListPage.assertOnContactListPage();
      ContactListPage.assertContactExists(contact.firstName, contact.lastName);
    });
  });

  context('List Integrity After Multiple Navigations', () => {
    it('should maintain list count after navigating in and out multiple times', () => {
      // Navigate in and out 3 times
      Cypress._.times(3, () => {
        ContactListPage.clickContact(0);
        ContactDetailsPage.returnToList();
      });

      // Count must remain 1 throughout
      ContactListPage.contactRows.should('have.length', 1);
    });
  });
});
