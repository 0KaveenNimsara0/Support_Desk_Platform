describe('Knowledge Base Portal', () => {
  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    cy.loginAs('customer');
  });

  it('navigates to Knowledge Base and displays article cards', () => {
    cy.visit('/articles');
    cy.contains(/knowledge base/i).should('be.visible');
    cy.get('a[href^="/articles/"], div[class*="article"]').should('have.length.greaterThan', 0);
  });

  it('searches for articles by keyword', () => {
    cy.visit('/articles');
    cy.get('input[type="text"]').type('password');
    cy.wait(400);
    cy.get('body').should('contain.text', 'password');
  });

  it('opens an article details page', () => {
    cy.visit('/articles');
    cy.get('a[href^="/articles/"]').first().click();
    cy.url().should('match', /\/articles\/\d+/);
    cy.get('h1, h2').should('exist');
  });
});
