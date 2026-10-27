import { mockApi, ticket } from '../support/api';

describe('Ticket queue and creation', () => {
  beforeEach(() => mockApi());
  it('renders a customer queue', () => {
    cy.visit('/tickets');
    cy.contains('My Support Tickets').should('be.visible');
    cy.contains(ticket.title).should('be.visible');
    cy.contains('a', 'New Ticket').should('be.visible');
  });
  it('renders an empty queue', () => {
    cy.intercept('GET', '**/api/tickets/?*', { tickets: [], total: 0 });
    cy.visit('/tickets');
    cy.contains('No tickets found').should('be.visible');
    cy.contains('Create First Ticket').should('be.visible');
  });
  it('reports a queue failure', () => {
    cy.intercept('GET', '**/api/tickets/?*', { statusCode: 503, body: { detail: 'Queue temporarily unavailable' } });
    cy.visit('/tickets');
    cy.contains('Queue temporarily unavailable').should('be.visible');
  });
  it('sends the debounced search to the API', () => {
    cy.visit('/tickets');
    cy.wait('@tickets');
    cy.intercept({ method: 'GET', pathname: '/api/tickets/', query: { search: 'invoice' } }, { tickets: [{ ...ticket, title: 'Filtered result' }], total: 1 }).as('filtered');
    cy.get('input[placeholder*="Search"]').type('invoice');
    cy.wait('@filtered').its('request.url').should('include', 'search=invoice');
    cy.contains('Filtered result').should('be.visible');
  });
  it('filters by status', () => {
    cy.visit('/tickets');
    cy.wait('@tickets');
    cy.intercept({ method: 'GET', pathname: '/api/tickets/', query: { status_id: '2' } }, { tickets: [{ ...ticket, title: 'Filtered result' }], total: 1 }).as('filtered');
    cy.contains('button', 'Closed').click();
    cy.wait('@filtered').its('request.url').should('include', 'status_id=2');
    cy.contains('Filtered result').should('be.visible');
  });
  it('filters by priority', () => {
    cy.visit('/tickets');
    cy.wait('@tickets');
    cy.intercept({ method: 'GET', pathname: '/api/tickets/', query: { priority_id: '2' } }, { tickets: [{ ...ticket, title: 'Filtered result' }], total: 1 }).as('filtered');
    cy.get('select').eq(0).select('High');
    cy.wait('@filtered').its('request.url').should('include', 'priority_id=2');
    cy.contains('Filtered result').should('be.visible');
  });
  it('filters by category', () => {
    cy.visit('/tickets');
    cy.wait('@tickets');
    cy.intercept({ method: 'GET', pathname: '/api/tickets/', query: { category_id: '2' } }, { tickets: [{ ...ticket, title: 'Filtered result' }], total: 1 }).as('filtered');
    cy.get('select').eq(1).select('Billing');
    cy.wait('@filtered').its('request.url').should('include', 'category_id=2');
    cy.contains('Filtered result').should('be.visible');
  });
  it('loads the next page and returns to the first', () => {
    cy.intercept('GET', '**/api/tickets/?*', req => {
      req.reply({ tickets: [{ ...ticket, title: req.query.skip === '50' ? 'Second page ticket' : ticket.title }], total: 51 });
    }).as('paged');
    cy.visit('/tickets');
    cy.contains('button', 'Previous').should('be.disabled');
    cy.contains('button', 'Next').click();
    cy.contains('Second page ticket').should('be.visible');
    cy.contains('Page 2 of 2').should('be.visible');
    cy.contains('button', 'Next').should('be.disabled');
    cy.contains('button', 'Previous').click();
    cy.contains(ticket.title).should('be.visible');
  });
  it('opens ticket details', () => {
    cy.visit('/tickets');
    cy.contains(ticket.title).click();
    cy.location('pathname').should('eq', '/tickets/1');
    cy.contains(ticket.description).should('be.visible');
  });
  it('validates empty ticket fields', () => {
    cy.visit('/tickets/new');
    cy.get('form').submit();
    cy.contains('Title must be at least 5 characters long').should('be.visible');
    cy.contains('Please describe the issue in at least 10 characters').should('be.visible');
    cy.contains('Please select a relevant category').should('be.visible');
    cy.contains('Please select a priority level').should('be.visible');
  });
  it('creates a ticket with the selected IDs', () => {
    cy.intercept('POST', '**/api/tickets/', ticket).as('create');
    cy.visit('/tickets/new');
    cy.get('form input').type(ticket.title);
    cy.get('form textarea').type(ticket.description);
    cy.get('form select').eq(0).select('Technical');
    cy.get('form select').eq(1).select('Low');
    cy.get('form').submit();
    cy.wait('@create').its('request.body').should('deep.equal', {
      title: ticket.title, description: ticket.description, category_id: 1, priority_id: 1,
    });
    cy.location('pathname').should('eq', '/tickets/1');
  });
  it('keeps form input when ticket creation fails', () => {
    cy.intercept('POST', '**/api/tickets/', { statusCode: 400, body: { detail: 'Invalid category ID' } });
    cy.visit('/tickets/new');
    cy.get('form input').type(ticket.title);
    cy.get('form textarea').type(ticket.description);
    cy.get('form select').eq(0).select('Technical');
    cy.get('form select').eq(1).select('Low');
    cy.get('form').submit();
    cy.contains('Invalid category ID').should('be.visible');
    cy.get('form input').should('have.value', ticket.title);
  });
});
