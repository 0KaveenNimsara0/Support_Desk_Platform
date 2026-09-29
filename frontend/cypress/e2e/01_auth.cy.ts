describe('Authentication & Access Control', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  it('renders login page with email and password inputs', () => {
    cy.visit('/login');
    cy.get('input[type="email"]').should('be.visible');
    cy.get('input[type="password"]').should('be.visible');
    cy.get('button[type="submit"]').should('be.visible');
  });

  it('shows error on invalid credentials', () => {
    cy.visit('/login');
    cy.get('input[type="email"]').type('nonexistent@test.com');
    cy.get('input[type="password"]').type('wrongpassword');
    cy.get('button[type="submit"]').click();
    cy.contains(/invalid|failed|incorrect/i, { timeout: 8000 }).should('be.visible');
  });

  it('logs in successfully as Customer and navigates to Dashboard', () => {
    cy.loginAs('customer');
    cy.url().should('include', '/dashboard');
    cy.contains(/dashboard|tickets/i).should('be.visible');
  });

  it('logs out and redirects to login page', () => {
    cy.loginAs('customer');
    cy.url().should('include', '/dashboard');
    cy.contains(/logout/i).click();
    cy.url({ timeout: 8000 }).should('include', '/login');
  });
});
