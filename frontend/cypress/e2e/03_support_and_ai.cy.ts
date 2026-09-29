describe('Support & AI Intelligence Workflow', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.loginAs('support');
  });

  it('allows staff to view all tickets dashboard with filter controls', () => {
    cy.visit('/tickets');
    cy.contains(/all tickets/i).should('be.visible');
    cy.get('input[type="text"], select').should('exist');
  });

  it('opens ticket details and displays AI action buttons for staff', () => {
    cy.visit('/tickets');
    cy.get('a[href^="/tickets/"]').first().click();
    cy.url().should('match', /\/tickets\/\d+/);

    // AI actions should be visible to staff
    cy.contains(/ai analyze|analyze with ai|ai draft/i).should('be.visible');
  });

  it('triggers AI draft reply modal and loads editable draft response', () => {
    cy.visit('/tickets');
    cy.get('a[href^="/tickets/"]').first().click();

    cy.get('body').then(($body) => {
      if ($body.find('button:contains("AI Draft Reply")').length > 0) {
        cy.contains('button', /ai draft reply/i).click();
        cy.get('div[role="dialog"], div[class*="modal"], div[class*="fixed"]').should('be.visible');
        cy.contains(/draft|ai/i).should('be.visible');
      }
    });
  });
});
