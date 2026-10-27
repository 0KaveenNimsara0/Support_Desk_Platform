export const user = {
  user_id: '11111111-1111-4111-8111-111111111111', name: 'Test Customer',
  email: 'customer@example.com', role_name: 'Customer', is_active: true,
  avatar_url: null, created_at: '2026-01-01T00:00:00Z',
};
export const ticket = {
  ticket_id: 1, title: 'Cannot access invoice', description: 'Invoice remains unavailable after payment.',
  customer_name: user.name, category_name: 'Technical', priority_name: 'Low', status_name: 'Open',
  assigned_to_name: null, messages: [], created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z',
};
export function mockApi(role = 'Customer') {
  cy.intercept('GET', '**/api/auth/me', role ? { ...user, role_name: role } : { statusCode: 401, body: { detail: 'Not authenticated' } }).as('me');
  const lookups = {
    categories: [{ category_id: 1, category_name: 'Technical' }, { category_id: 2, category_name: 'Billing' }],
    priorities: [{ priority_id: 1, priority_name: 'Low', priority_level: 1 }, { priority_id: 2, priority_name: 'High', priority_level: 3 }],
    statuses: [{ status_id: 1, status_name: 'Open' }, { status_id: 2, status_name: 'Closed' }],
    tags: [], roles: [], sentiments: [],
  };
  Object.entries(lookups).forEach(([name, body]) => cy.intercept('GET', `**/api/lookup/${name}`, body));
  cy.intercept('GET', '**/api/tickets/?*', { tickets: [ticket], total: 1 }).as('tickets');
  cy.intercept('GET', '**/api/tickets/1', ticket).as('detail');
  cy.intercept('GET', '**/api/articles/?*', { articles: [], total: 0 }).as('articles');
  cy.intercept('GET', '**/api/ai/history', []).as('history');
}
