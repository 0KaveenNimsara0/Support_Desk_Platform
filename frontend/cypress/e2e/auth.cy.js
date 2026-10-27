import { mockApi, user } from '../support/api';

describe('Authentication and navigation', () => {
  beforeEach(() => mockApi(null));
  for (const path of ['/dashboard', '/tickets', '/articles', '/profile', '/copilot']) {
    it(`redirects anonymous visitors from ${path}`, () => {
      cy.visit(path);
      cy.location('pathname').should('eq', '/login');
      cy.get('input[type=email]').should('be.visible');
    });
  }
  it('toggles password visibility', () => {
    cy.visit('/login');
    cy.get('input[autocomplete=current-password]').type('password123');
    cy.get('[aria-label="Show password"]').click();
    cy.get('input[autocomplete=current-password]').should('have.attr', 'type', 'text');
    cy.get('[aria-label="Hide password"]').click();
    cy.get('input[autocomplete=current-password]').should('have.attr', 'type', 'password');
  });
  it('shows server login errors', () => {
    cy.intercept('POST', '**/api/auth/login', { statusCode: 401, body: { detail: 'Incorrect email or password' } }).as('login');
    cy.visit('/login');
    cy.get('input[type=email]').type(user.email);
    cy.get('input[autocomplete=current-password]').type('wrongpassword');
    cy.get('form').submit();
    cy.wait('@login').its('request.body').should('deep.equal', { email: user.email, password: 'wrongpassword' });
    cy.contains('Incorrect email or password').should('be.visible');
    cy.location('pathname').should('eq', '/login');
  });
  it('returns to the requested protected page after login', () => {
    cy.intercept('POST', '**/api/auth/login', user).as('login');
    cy.visit('/tickets');
    cy.location('pathname').should('eq', '/login');
    cy.get('input[type=email]').type(user.email);
    cy.get('input[autocomplete=current-password]').type('password123');
    cy.get('form').submit();
    cy.wait('@login');
    cy.location('pathname').should('eq', '/tickets');
    cy.contains('My Support Tickets').should('be.visible');
  });
  it('rejects mismatched registration passwords', () => {
    cy.visit('/register');
    cy.get('input[placeholder="John Doe"]').type('Test User');
    cy.get('input[type=email]').type(user.email);
    cy.get('input[type=password]').eq(0).type('password123');
    cy.get('input[type=password]').eq(1).type('different123');
    cy.get('form').submit();
    cy.contains('Passwords do not match').should('be.visible');
  });
  it('rejects short registration passwords', () => {
    cy.visit('/register');
    cy.get('input[placeholder="John Doe"]').type('Test User');
    cy.get('input[type=email]').type(user.email);
    cy.get('input[type=password]').each($input => cy.wrap($input).type('short'));
    cy.get('form').submit();
    cy.contains('Password must be at least 8 characters').should('be.visible');
  });
  it('shows the unknown-page view', () => {
    cy.visit('/missing-page');
    cy.contains('404').should('be.visible');
  });
});
