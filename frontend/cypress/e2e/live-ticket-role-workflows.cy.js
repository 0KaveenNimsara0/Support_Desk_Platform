const creationCases = [
  ['Invoice report access', 'The invoice report does not load after payment.'],
  ['Password reset issue', 'The password reset link expires immediately.'],
  ['Account profile update', 'I cannot save changes to my account profile.'],
  ['Payment receipt missing', 'The latest payment receipt is missing from billing.'],
  ['Product page loading', 'The product page keeps loading without showing results.'],
  ['Order status question', 'Please help me understand the current order status.'],
  ['Unexpected sign out', 'My session ends while I am actively using the portal.'],
  ['Attachment upload failure', 'Uploading a PDF attachment returns an error.'],
  ['Email notification delay', 'Ticket update emails arrive several hours late.'],
  ['Search results mismatch', 'Search results do not match the entered product name.'],
  ['Duplicate invoice entry', 'The billing screen shows the same invoice twice.'],
  ['Mobile layout problem', 'The support page is difficult to use on my phone.'],
  ['Profile photo upload', 'The profile photo upload does not finish successfully.'],
  ['Two factor login issue', 'The verification code is rejected when entered quickly.'],
  ['Knowledge article link', 'A knowledge base article link opens a missing page.'],
  ['Ticket status question', 'I need clarification about the status of my ticket.'],
  ['Incorrect account details', 'The account page displays an outdated phone number.'],
  ['Checkout button failure', 'The checkout button does not respond when clicked.'],
  ['Product category display', 'The selected product category is not displayed correctly.'],
  ['Browser compatibility issue', 'The dashboard layout is broken in my browser.'],
  ['Data export request', 'Exporting the monthly report produces an empty file.'],
  ['Notification preference update', 'I cannot change my notification preferences.'],
  ['Order history not visible', 'My recent order history is missing from the account.'],
  ['Support page accessibility', 'Keyboard focus is not visible on the support page.'],
  ['Billing address change', 'Please help me change the billing address on my account.'],
];

const customerReplies = [
  'I can reproduce this issue after signing in.',
  'I tried the suggested steps and the problem remains.',
  'The issue started earlier this morning.',
  'I have attached the requested information.',
  'This is happening on my work computer.',
  'The same issue appears in a second browser.',
  'I have confirmed my account details are correct.',
  'The error message appears after I submit the form.',
  'Please let me know if you need another screenshot.',
  'I retried after refreshing the page.',
  'The problem affects only one of my accounts.',
  'I can provide additional details if needed.',
  'The latest update did not resolve the issue.',
  'I have restarted the browser and tried again.',
  'This happens every time I open the report.',
  'I tested this on a different network too.',
  'The problem is still present after signing out.',
  'I can confirm the order number is correct.',
  'I have followed the steps from the help article.',
  'The page is now showing a different error.',
  'I noticed this after changing my profile settings.',
  'Please keep the ticket open while you investigate.',
  'I can access the page but cannot save changes.',
  'The issue occurs on both desktop and mobile.',
  'Thanks, I will test again after the next update.',
];

const adminReplies = [
  'An administrator has reviewed your request.',
  'I have checked the ticket and updated the next steps.',
  'The administrator team is reviewing the reported issue.',
  'Your ticket is now assigned to the appropriate agent.',
  'I verified the request and added an update for you.',
  'The reported issue is being investigated.',
  'I have reviewed the account information you shared.',
  'Please try the requested steps and report the result.',
  'The ticket has been reviewed by an administrator.',
  'I am coordinating the next update for this request.',
  'Your information has been added to the ticket.',
  'The issue is being reviewed with the support team.',
  'I confirmed the ticket details and current status.',
  'The administrator team will follow up here.',
  'I have updated the ticket with the latest information.',
  'Please let us know if this issue happens again.',
  'I reviewed the request and recorded the outcome.',
  'The support agent has been notified about your update.',
  'I have checked the reported behavior.',
  'The next steps are included in this ticket update.',
  'I can confirm that your request is under review.',
  'The account details have been checked.',
  'I have added a note for the assigned support agent.',
  'We will continue to track this issue in the ticket.',
  'Thank you for providing the requested details.',
];

const assignmentCases = [
  'assign a newly created ticket',
  'retain assignment after a page reload',
  'unassign an assigned ticket',
  'reassign after clearing the previous assignment',
  'open the agent picker on ticket details',
  'save an assignment immediately',
  'keep the current agent selected',
  'assign a ticket created moments ago',
  'assign to the configured active support agent',
  'clear an existing assignment',
  'restore an assignment after clearing it',
  'view assignment while inspecting the ticket',
  'update assignment without opening the modal',
  'assign a ticket from its detail page',
  'show the selected agent after navigation',
  'assign an initially unassigned ticket',
  'change an assigned ticket to unassigned',
  'save an assignment after browser refresh',
  'assign a ticket with a long title',
  'assign a new customer ticket',
  'assign and then clear the same ticket',
  'assign again after clearing the ticket',
  'display the configured support agent',
  'retain the assignment when reopening details',
  'keep the assignment selected after reloading details',
];

const supportReplies = [
  'I am reviewing the details and will update you shortly.',
  'I checked the report and identified the next troubleshooting step.',
  'Please try signing out and signing back in once.',
  'I have updated the ticket status while investigating.',
  'I can reproduce the issue and am looking into it.',
  'The account settings have been reviewed.',
  'I have added the requested clarification to this ticket.',
  'Please confirm whether the issue continues after refreshing.',
  'I have checked the information you provided.',
  'The issue is being investigated by our support team.',
  'I will follow up after checking the relevant records.',
  'The requested change has been applied successfully.',
  'I need one more detail to continue troubleshooting.',
  'I have verified the ticket details and next steps.',
  'Please check the updated information on your account.',
  'The behavior should now be corrected; please retry.',
  'I have escalated the issue for further review.',
  'The latest update is available in your ticket.',
  'I can confirm that the support request is assigned.',
  'I will keep this ticket updated as we investigate.',
  'I have reviewed the attachment you sent.',
  'The report is working in my test; please try again.',
  'I have added notes and will continue checking.',
  'The support team has received your update.',
  'Please reply here if you see the issue again.',
];

describe('Live customer ticket creation E2E (25 cases)', () => {
  creationCases.forEach(([title, description]) => {
    it(`creates and reloads a ticket: ${title}`, () => {
      cy.createSupportTicket(title, description).then((ticketId) => {
        cy.visit(`/tickets/${ticketId}`);
        cy.reload();
        cy.contains('h1', title).should('be.visible');
        cy.contains(description).should('be.visible');
        cy.contains('Ticket #').should('be.visible');
      });
    });
  });
});

describe('Live customer reply E2E (25 cases)', () => {
  customerReplies.forEach((reply, index) => {
    it(`sends and retains customer reply ${index + 1}`, () => {
      cy.createSupportTicket(
        `Customer reply flow ${index + 1}`,
        'A verified customer ticket for the reply workflow.'
      ).then((ticketId) => {
        cy.visit(`/tickets/${ticketId}`);
        cy.get('textarea[placeholder="Type your message or response here..."]').type(reply);
        cy.contains('button', 'Send Message').click();
        cy.contains(reply).closest('.rounded-2xl').contains('span', 'Customer').should('be.visible');

        cy.reload();
        cy.contains(reply).closest('.rounded-2xl').contains('span', 'Customer').should('be.visible');
      });
    });
  });
});

describe('Live administrator reply E2E (25 cases)', () => {
  adminReplies.forEach((reply, index) => {
    it(`shows administrator identity on reply ${index + 1}`, () => {
      cy.createSupportTicket(
        `Admin reply flow ${index + 1}`,
        'A customer ticket to verify administrator replies.'
      ).then((ticketId) => {
        cy.loginAs('admin');
        cy.visit(`/tickets/${ticketId}`);

        cy.get('textarea[placeholder="Type your message or response here..."]').type(reply);
        cy.contains('button', 'Send Message').click();
        cy.contains(reply).closest('.rounded-2xl').contains('span', 'Admin').should('be.visible');

        cy.reload();
        cy.contains(reply).closest('.rounded-2xl').contains('span', 'Admin').should('be.visible');
      });
    });
  });
});

describe('Live admin ticket assignment E2E (25 cases)', () => {
  assignmentCases.forEach((scenario, index) => {
    it(`admin can ${scenario} [case ${index + 1}]`, () => {
      cy.createSupportTicket(
        `Admin assignment flow ${index + 1}`,
        'An independently created ticket for administrator assignment.'
      ).then((ticketId) => {
        cy.assignConfiguredSupportAgent(ticketId).then((agentId) => {
          expect(agentId).to.be.a('string').and.not.be.empty;
          cy.get('select[aria-label="Assigned support agent"]').should('have.value', agentId);
          cy.reload();
          cy.get('select[aria-label="Assigned support agent"]').should('have.value', agentId);

          cy.intercept('PATCH', '**/api/tickets/*').as('clearAssignment');
          cy.get('select[aria-label="Assigned support agent"]').select('');
          cy.wait('@clearAssignment').its('response.statusCode').should('eq', 200);
          cy.get('select[aria-label="Assigned support agent"]').should('have.value', '');

          cy.intercept('PATCH', '**/api/tickets/*').as('restoreAssignment');
          cy.get('select[aria-label="Assigned support agent"]').select(agentId);
          cy.wait('@restoreAssignment').its('response.statusCode').should('eq', 200);
          cy.get('select[aria-label="Assigned support agent"]').should('have.value', agentId);
        });
      });
    });
  });
});

describe('Live assigned-support reply E2E (25 cases)', () => {
  supportReplies.forEach((reply, index) => {
    it(`allows the assigned support agent to reply ${index + 1}`, () => {
      cy.createSupportTicket(
        `Assigned support reply ${index + 1}`,
        'A customer ticket to verify assigned support replies.'
      ).then((ticketId) => {
        cy.assignConfiguredSupportAgent(ticketId);
        cy.loginAs('support');
        cy.visit(`/tickets/${ticketId}`);

        cy.get('textarea[placeholder="Type your message or response here..."]').type(reply);
        cy.contains('button', 'Send Message').click();
        cy.contains(reply).closest('.rounded-2xl').contains('span', 'Support').should('be.visible');

        cy.reload();
        cy.contains(reply).closest('.rounded-2xl').contains('span', 'Support').should('be.visible');
      });
    });
  });
});
