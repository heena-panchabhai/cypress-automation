// =============================================================================
// Task 1 | Feature: Editing address details of an existing contact
// Strategy:
//   - Use API login + API contact creation for fast, reliable test setup
//   - Use UI only for the actions under test (edit form interaction)
// =============================================================================

import ContactListPage    from '../../support/page-objects/ContactListPage';
import ContactDetailsPage from '../../support/page-objects/ContactDetailsPage';

describe('Edit Contact – Address Details', () => {
  const owner = {
    firstName: 'Edit',
    lastName:  'Owner',
    email:     `edit.owner.${Date.now()}@testautomation.com`,
    password:  'EditOwner1!',
  };

  const originalContact = {
    firstName:     'Original',
    lastName:      'Contact',
    birthdate:     '1985-06-15',
    email:         'original.contact@example.com',
    phone:         '5551234567',
    street1:       '100 Old Street',
    street2:       'Unit A',
    city:          'Old City',
    stateProvince: 'NY',
    postalCode:    '10001',
    country:       'USA',
  };

  const updatedAddress = {
    street1:       '456 New Boulevard',
    street2:       'Suite 300',
    city:          'New City',
    stateProvince: 'CA',
    postalCode:    '90001',
    country:       'USA',
  };

  before(() => {
    // Register the owner account via UI once
    cy.signUp(owner);
    cy.url().should('include', '/contactList');
    cy.get('#logout').click();
  });

  beforeEach(() => {
    // Fast API login + API contact creation for deterministic state
    cy.loginViaAPI(owner.email, owner.password);
    cy.deleteAllContactsViaAPI();
    cy.createContactViaAPI(originalContact);
    cy.goToContactList();
  });

  context('Successful Address Edit', () => {
    it('should open the edit form and update all address fields', () => {
      // Open the contact
      ContactListPage.clickContact(0);
      ContactDetailsPage.assertOnContactDetailsPage();

      // Enter edit mode
      ContactDetailsPage.clickEdit();

      // Update only address fields
      ContactDetailsPage.updateAddressFields(updatedAddress);
      ContactDetailsPage.submitEdit();

      // Verify the changes persisted on the details page
      cy.get('#street1').should('contain', updatedAddress.street1);
      cy.get('#street2').should('contain', updatedAddress.street2);
      cy.get('#city').should('contain', updatedAddress.city);
      cy.get('#stateProvince').should('contain', updatedAddress.stateProvince);
      cy.get('#postalCode').should('contain', updatedAddress.postalCode);
      cy.get('#country').should('contain', updatedAddress.country);
    });

    it('should persist the edited address after navigating back and reopening', () => {
      ContactListPage.clickContact(0);
      ContactDetailsPage.clickEdit();
      ContactDetailsPage.updateAddressFields(updatedAddress);
      ContactDetailsPage.submitEdit();

      // Return to list, then reopen the same contact
      ContactDetailsPage.returnToList();
      ContactListPage.assertOnContactListPage();
      ContactListPage.clickContact(0);

      // Address must still reflect the update
      cy.get('#city').should('contain', updatedAddress.city);
      cy.get('#country').should('contain', updatedAddress.country);
    });
  });

  context('Edit Form – Cancel Behaviour', () => {
    it('should NOT save changes when Cancel is clicked', () => {
      ContactListPage.clickContact(0);
      ContactDetailsPage.clickEdit();

      // Type new data but cancel
      ContactDetailsPage.updateAddressFields({ city: 'Phantom City' });
      ContactDetailsPage.cancelEditButton.click();

      // Original city must remain unchanged
      cy.get('#city').should('contain', originalContact.city);
    });
  });

  context('Non-address fields stay intact after address edit', () => {
    it('should not alter firstName, lastName, or email after address update', () => {
      ContactListPage.clickContact(0);
      ContactDetailsPage.clickEdit();
      ContactDetailsPage.updateAddressFields(updatedAddress);
      ContactDetailsPage.submitEdit();

      // First/last name and email remain from original contact
      cy.get('#firstName').should('contain', originalContact.firstName);
      cy.get('#lastName').should('contain', originalContact.lastName);
      cy.get('#email').should('contain', originalContact.email);
    });
  });
});
