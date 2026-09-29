/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      loginAs(role: 'customer' | 'support' | 'admin'): Chainable<void>;
    }
  }
}

Cypress.Commands.add('loginAs', (role: 'customer' | 'support' | 'admin') => {
  const credentials = {
    customer: { email: 'customer@test.com', password: 'password123' },
    support: { email: 'support@test.com', password: 'password123' },
    admin: { email: 'admin@test.com', password: 'password123' },
  };

  const cred = credentials[role];
  cy.visit('/login');
  cy.get('input[type="email"]').clear().type(cred.email);
  cy.get('input[type="password"]').clear().type(cred.password);
  cy.get('button[type="submit"]').click();
  cy.url({ timeout: 10000 }).should('include', '/dashboard');
});

export {};
