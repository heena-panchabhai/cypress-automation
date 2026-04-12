// =============================================================================
// Task 1 | Feature: Deleting a contact
// Covers: confirm deletion, browser-dialog handling, post-delete state.
// =============================================================================

import ContactListPage    from '../../support/page-objects/ContactListPage';
import ContactDetailsPage from '../../support/page-objects/ContactDetailsPage';

describe('Delete Contact', () => {
  const owner = {
    firstName: 'Delete',
    lastName:  'Owner',
    email:     `delete.owner.${Date.now()}@testautomation.com`,
    password:  'DeleteOwner1!',
  };

  const contact = {
    firstName:     'ToDelete',
    lastName:      'Contact',
    birthdate:     '1990-01-01',
    email:         'todelete@example.com',
    phone:         '5550001111',
    street1:       '1 Delete Lane',
    city:          'Deleteville',
    stateProvince: 'TX',
    postalCode:    '75001',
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

  context('Successful Deletion', () => {
    it('should delete a contact and remove it from the list', () => {
      // Confirm one contact exists
      ContactListPage.contactRows.should('have.length', 1);

      // Navigate to details and delete
      ContactListPage.clickContact(0);
      ContactDetailsPage.assertOnContactDetailsPage();

      // The app uses a native browser confirm dialog
      cy.on('window:confirm', () => true);
      ContactDetailsPage.clickDelete();

      // Redirected to Contact List, which should now be empty
      ContactListPage.assertOnContactListPage();
      ContactListPage.contactRows.should('have.length', 0);
    });

    it('should redirect to Contact List after deletion', () => {
      ContactListPage.clickContact(0);
      cy.on('window:confirm', () => true);
      ContactDetailsPage.clickDelete();

      cy.url().should('include', '/contactList');
    });
  });

  context('Deletion Cancelled', () => {
    it('should NOT delete contact when the confirm dialog is dismissed', () => {
      ContactListPage.clickContact(0);

      // Stub window.confirm to return false (user clicks Cancel)
      cy.on('window:confirm', () => false);
      ContactDetailsPage.clickDelete();

      // Contact details page still showing – contact is intact
      ContactDetailsPage.assertOnContactDetailsPage();
    });
  });

  context('Bulk Deletion Scenario', () => {
    it('should handle deleting all contacts one by one', () => {
      // Create 2 additional contacts (we already have 1 from beforeEach)
      const extra1 = { ...contact, firstName: 'Second', email: 'second@example.com' };
      const extra2 = { ...contact, firstName: 'Third',  email: 'third@example.com' };
      cy.createContactViaAPI(extra1);
      cy.createContactViaAPI(extra2);

      cy.reload();
      ContactListPage.contactRows.should('have.length', 3);

      // Delete each contact
      Cypress._.times(3, () => {
        ContactListPage.contactRows.first().click();
        cy.on('window:confirm', () => true);
        ContactDetailsPage.clickDelete();
        ContactListPage.assertOnContactListPage();
      });

      ContactListPage.contactRows.should('have.length', 0);
    });
  });
});
