import { mockApi, user } from '../support/api';

describe('Profile and role controls', () => {
  it('saves a profile without resetting the page', () => {
    mockApi();
    cy.intercept('PATCH', '**/api/auth/profile', { ...user, name: 'Updated Name' }).as('profile');
    cy.visit('/profile');
    cy.get('input[placeholder="Your full name"]').clear().type('Updated Name');
    cy.contains('button', 'Save Profile Changes').click();
    cy.wait('@profile').its('request.body').should('deep.equal', { name: 'Updated Name' });
    cy.get('input[placeholder="Your full name"]').should('have.value', 'Updated Name');
    cy.contains('button', 'Save Profile Changes').should('be.disabled');
    cy.location('pathname').should('eq', '/profile');
  });
  it('keeps account email read-only', () => {
    mockApi();
    cy.visit('/profile');
    cy.get('input[type=email]').should('be.disabled').and('have.value', user.email);
  });
  it('hides customer creation controls from support', () => {
    mockApi('Support');
    cy.visit('/tickets');
    cy.contains('All Support Tickets').should('be.visible');
    cy.contains('a', 'New Ticket').should('not.exist');
  });
  it('blocks support from the customer-only creation route', () => {
    mockApi('Support');
    cy.visit('/tickets/new');
    cy.location('pathname').should('eq', '/dashboard');
  });
  it('logs out and redirects to login', () => {
    mockApi();
    cy.intercept('POST', '**/api/auth/logout', { message: 'Logged out successfully' }).as('logout');
    cy.visit('/tickets');
    cy.contains('button', 'Logout Account').click();
    cy.wait('@logout');
    cy.location('pathname').should('eq', '/login');
  });
});
