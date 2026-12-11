// Keep Cypress's default uncaught-exception failures enabled.

const credentialsFor = (role) => {
  const email = Cypress.env(`${role}Email`);
  const password = Cypress.env(`${role}Password`);

  if (!email || !password) {
    throw new Error(
      `Missing Cypress credentials for "${role}". Set CYPRESS_${role}Email and CYPRESS_${role}Password.`
    );
  }

  return { email, password };
};

Cypress.Commands.add('loginAs', (role) => {
  const { email, password } = credentialsFor(role);

  cy.session(
    ['support-desk-role', role, email],
    () => {
      cy.visit('/login');
      cy.get('input[type="email"]').type(email);
      cy.get('input[type="password"]').type(password, { log: false });
      cy.contains('button', 'Login').click();
      cy.location('pathname').should('not.eq', '/login');
    },
    { cacheAcrossSpecs: true }
  );
});

Cypress.Commands.add('createSupportTicket', (title, description) => {
  cy.loginAs('customer');
  cy.visit('/tickets/new');

  const uniqueTitle = `${title} [e2e-${Date.now()}-${Cypress._.random(100000, 999999)}]`;

  cy.get('input[placeholder*="Cannot access"]').type(uniqueTitle);
  cy.get('textarea[placeholder*="Provide complete steps"]').type(description);

  cy.contains('label', 'Category')
    .parent()
    .find('select')
    .then(($select) => {
      const option = [...$select[0].options].find((item) => item.value);
      expect(option, 'available ticket category').to.exist;
      cy.wrap($select).select(option.value);
    });

  cy.contains('label', 'Priority Level')
    .parent()
    .find('select')
    .then(($select) => {
      const option = [...$select[0].options].find((item) => item.value);
      expect(option, 'available ticket priority').to.exist;
      cy.wrap($select).select(option.value);
    });

  cy.intercept('POST', '**/api/tickets/').as('createTicket');
  cy.contains('button', 'Submit Ticket').click();
  cy.wait('@createTicket').its('response.statusCode').should('eq', 201);

  return cy.location('pathname').should('match', /^\/tickets\/\d+$/).then((path) => {
    const ticketId = Number(path.split('/').pop());
    expect(ticketId, 'created ticket id').to.be.greaterThan(0);
    return ticketId;
  });
});

Cypress.Commands.add('assignConfiguredSupportAgent', (ticketId) => {
  const { email } = credentialsFor('support');

  cy.loginAs('admin');
  cy.visit(`/tickets/${ticketId}`);

  const assignment = cy.get('select[aria-label="Assigned support agent"]');
  assignment.should('be.enabled');
  assignment.find('option').then(($options) => {
    const option = [...$options].find((item) =>
      item.textContent.toLowerCase().includes(email.toLowerCase())
    );
    expect(option, `active support agent option for ${email}`).to.exist;

    cy.intercept('PATCH', '**/api/tickets/*').as('updateAssignment');
    assignment.select(option.value);
    cy.wait('@updateAssignment').its('response.statusCode').should('eq', 200);
  });

  return assignment.invoke('val');
});
