import { mockApi } from '../support/api';

const notificationResponse = {
  notifications: [
    {
      notification_id: 1,
      ticket_id: 1,
      event_type: 'new_reply',
      title: 'New ticket reply',
      message: 'A support reply was added.',
      created_at: '2026-12-10T12:00:00Z',
      read_at: null,
    },
  ],
  unread_count: 1,
};

describe('Notification dropdown dismissal', () => {
  beforeEach(() => {
    mockApi();
    cy.intercept('GET', '**/api/notifications/', notificationResponse).as('notifications');
    cy.visit('/tickets');
    cy.wait('@notifications');
  });

  it('closes when clicking elsewhere on the page', () => {
    cy.get('button[aria-label^="Notifications"]').click();
    cy.get('[aria-label="Notifications inbox"]').should('be.visible');

    cy.contains('h1', 'My Support Tickets').click();
    cy.get('[aria-label="Notifications inbox"]').should('not.exist');
    cy.get('button[aria-label^="Notifications"]').should('have.attr', 'aria-expanded', 'false');
  });

  it('closes when pressing Escape', () => {
    cy.get('button[aria-label^="Notifications"]').click();
    cy.get('[aria-label="Notifications inbox"]').should('be.visible');

    cy.get('body').type('{esc}');
    cy.get('[aria-label="Notifications inbox"]').should('not.exist');
    cy.get('button[aria-label^="Notifications"]').should('have.attr', 'aria-expanded', 'false');
  });
});
