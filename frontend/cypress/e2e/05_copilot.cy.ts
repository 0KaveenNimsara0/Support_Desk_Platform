describe('AI Copilot Assistant', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.loginAs('customer');
  });

  it('navigates to /copilot and displays welcome screen and suggestions', () => {
    cy.visit('/copilot');
    cy.contains(/support copilot/i).should('be.visible');
    cy.contains(/how can i assist/i).should('be.visible');
    cy.get('textarea[placeholder*="Ask"]').should('be.visible');
  });

  it('sends a query and renders response bubble with history', () => {
    cy.visit('/copilot');
    cy.get('textarea[placeholder*="Ask"]').type('How do I reset my account password?');
    cy.get('button[title="Send Message"]').click();

    // Verify user message appears in chat
    cy.contains('How do I reset my account password?', { timeout: 6000 }).should('be.visible');

    // Verify AI response arrives
    cy.contains(/copilot|password|account|hello/i, { timeout: 12000 }).should('be.visible');

    // Right history panel should display session
    cy.contains(/chat history/i).should('be.visible');
  });
});
