import { mockApi } from '../support/api';
const article = { article_id: 1, title: 'Account recovery guide', content: '<h2>Getting started</h2><p>Follow these <strong>important instructions</strong> to recover access.</p>', author_name: 'Support Team', tags: ['account'], created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z' };
function openEditor() {
  cy.visit('/articles/1');
  cy.contains('button', 'Edit Article').click();
  cy.get('dialog[open]').should('be.visible');
}
describe('Rich articles and document imports', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    mockApi('Support');
    cy.intercept('GET', '**/api/articles/1', article);
  });
  it('renders formatted content and a reading outline', () => {
    cy.visit('/articles/1');
    cy.get('[data-testid=article-body] h2').should('have.text', 'Getting started');
    cy.get('[data-testid=article-body] strong').should('have.text', 'important instructions');
    cy.get('nav[aria-label="Article sections"]').contains('Getting started');
    cy.contains('button', 'Larger text').click();
    cy.get('[data-testid=article-body]').should('have.css', 'font-size', '21px');
    cy.screenshot('article-reader', { capture: 'viewport' });
  });
  it('creates a new rich-text article', () => {
    cy.intercept('POST', '**/api/articles/', req => req.reply({ ...article, ...req.body })).as('publish');
    cy.visit('/articles');
    cy.contains('button', 'New Article').click();
    cy.get('dialog input[placeholder*=Reset]').type('New recovery article');
    cy.get('[contenteditable=true]').type('Detailed instructions for recovering your account.');
    cy.contains('button', 'Publish Article').click();
    cy.wait('@publish').its('request.body.content').should('contain', '<p>Detailed instructions');
    cy.get('dialog[open]').should('not.exist');
  });
  it('keeps existing plain-text articles readable', () => {
    cy.intercept('GET', '**/api/articles/1', { ...article, content: 'First paragraph.\n\nSecond paragraph.' });
    cy.visit('/articles/1');
    cy.get('[data-testid=article-body] p').should('have.length', 2);
  });
  it('removes executable HTML and unsafe styles', () => {
    cy.intercept('GET', '**/api/articles/1', { ...article, content: '<p style="position:fixed">Safe content</p><img src=x onerror="alert(1)"><script>alert(1)</script><a href="javascript:alert(1)">Bad link</a>' });
    cy.visit('/articles/1');
    cy.get('[data-testid=article-body] script, [data-testid=article-body] img, [data-testid=article-body] [style]').should('not.exist');
    cy.get('[data-testid=article-body] a').should('not.have.attr', 'href');
  });
  it('edits formatting, previews it and saves HTML', () => {
    cy.intercept('PUT', '**/api/articles/1', req => req.reply({ ...article, ...req.body })).as('saveArticle');
    openEditor();
    cy.get('[contenteditable=true]').type('{selectall}Updated knowledge article text');
    cy.get('[contenteditable=true]').type('{selectall}');
    cy.get('button[aria-label=Bold]').click();
    cy.get('[data-testid=article-preview] strong').should('contain', 'Updated knowledge article text');
    cy.screenshot('article-editor', { capture: 'viewport' });
    cy.contains('button', 'Save Changes').click();
    cy.wait('@saveArticle').its('request.body.content').should('contain', '<strong>');
    cy.get('dialog[open]').should('not.exist');
    cy.get('[data-testid=article-body]').should('contain', 'Updated knowledge article text');
  });
  for (const extension of ['docx', 'pdf']) {
    it(`extracts a real ${extension} document into the editable draft`, () => {
      openEditor();
      cy.get('input[aria-label="Import Word or PDF"]').selectFile(`cypress/fixtures/article.${extension}`, { force: true });
      cy.get('[contenteditable=true]', { timeout: 20000 }).should('contain', extension === 'docx' ? 'Imported Word document content' : 'Imported PDF content');
      cy.get('[contenteditable=true]').should('contain', 'important instructions');
      cy.get('[data-testid=article-preview]').should('contain', 'knowledge base');
    });
  }
  it('rejects unsupported files without changing the draft', () => {
    openEditor();
    cy.get('input[aria-label="Import Word or PDF"]').selectFile({ contents: Cypress.Buffer.from('not a document'), fileName: 'old.doc' }, { force: true });
    cy.contains('For older .doc files, save as .docx first.').should('be.visible');
    cy.get('[contenteditable=true]').should('contain', 'important instructions');
  });
  it('preserves font family, size and color when saved', () => {
    cy.intercept('PUT', '**/api/articles/1', req => req.reply({ ...article, ...req.body })).as('saveStyle');
    openEditor();
    cy.get('[contenteditable=true]').type('{selectall}Styled article content');
    cy.get('[contenteditable=true]').type('{selectall}');
    cy.get('[aria-label="Font family"]').select('Georgia');
    cy.get('[aria-label="Font size"]').select('24px');
    cy.get('[aria-label="Text color"]').invoke('val', '#c026d3').trigger('change');
    cy.get('[data-testid=article-preview] span').should('have.css', 'font-family', 'Georgia').and('have.css', 'font-size', '24px');
    cy.contains('button', 'Save Changes').click();
    cy.wait('@saveStyle');
    cy.get('[data-testid=article-body] span').should('have.css', 'font-family', 'Georgia').and('have.css', 'font-size', '24px');
  });
  it('inserts and saves an uploaded image', () => {
    cy.intercept('PUT', '**/api/articles/1', req => req.reply({ ...article, ...req.body })).as('saveImage');
    openEditor();
    cy.get('input[aria-label="Upload image"]').selectFile({ contents: Cypress.Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j8N8AAAAASUVORK5CYII=', 'base64'), fileName: 'sample.png', mimeType: 'image/png' }, { force: true });
    cy.get('[contenteditable=true] img').should('have.attr', 'src').and('match', /^data:image\/png;base64,/);
    cy.get('[contenteditable=true] img').click();
    cy.get('[aria-label="Image width"]').select('400px');
    cy.contains('button', 'Save Changes').click();
    cy.wait('@saveImage');
    cy.get('[data-testid=article-body] img').should('have.attr', 'width', '400').and('have.attr', 'alt', 'sample.png');
  });
  it('adds external links safely and rejects unsafe protocols', () => {
    openEditor();
    cy.get('button[aria-label="Link"]').click();
    cy.get('input[aria-label="URL"]').type('javascript:alert(1)');
    cy.contains('button', 'Insert link').click();
    cy.contains('Enter a complete http:// or https:// URL.').should('be.visible');
    cy.get('input[aria-label="URL"]').clear().type('https://example.com/guide');
    cy.get('input[aria-label="Description"]').type('External guide');
    cy.contains('button', 'Insert link').click();
    cy.get('[data-testid=article-preview] a').should('have.attr', 'href', 'https://example.com/guide').and('have.attr', 'target', '_blank').and('have.attr', 'rel', 'noopener noreferrer');
  });
  it('shows a clearly unavailable summary without calling AI', () => {
    let aiCalls = 0;
    cy.intercept('**/api/ai/**', req => { aiCalls++; req.reply({}); });
    cy.visit('/articles/1');
    cy.contains('AI Summary').should('be.visible');
    cy.contains('Coming soon').should('be.visible');
    cy.contains('An AI-generated summary and key takeaways will appear here').should('be.visible');
    cy.get('[data-testid=summary-placeholder]').should('have.css', 'filter', 'blur(4px)');
    cy.then(() => expect(aiCalls).to.equal(0));
    cy.screenshot('article-summary-placeholder', { capture: 'viewport' });
  });
  it('saves a bundled font and a manually entered size', () => {
    cy.intercept('PUT', '**/api/articles/1', req => req.reply({ ...article, ...req.body })).as('customStyle');
    openEditor();
    cy.get('[contenteditable=true]').type('{selectall}Custom typography example');
    cy.get('[contenteditable=true]').type('{selectall}');
    cy.get('[aria-label="Font family"]').select('Inter');
    cy.get('[aria-label="Custom font size"]').clear().type('25.5{enter}');
    cy.get('[data-testid=article-preview] span').should('have.css', 'font-size', '25.5px');
    cy.get('dialog[open]').should('be.visible');
    cy.contains('button', 'Save Changes').click();
    cy.wait('@customStyle');
    cy.get('[data-testid=article-body] span').should('have.css', 'font-size', '25.5px').and('have.css', 'font-family', '"Inter Variable"');
    cy.contains('button', 'Edit Article').click();
    cy.get('[contenteditable=true] span').should('have.css', 'font-size', '25.5px');
  });
  it('rejects an out-of-range custom font size', () => {
    openEditor();
    cy.get('[aria-label="Custom font size"]').type('999');
    cy.get('[aria-label="Apply font size"]').click();
    cy.contains('Choose a font size between 8 and 144 px.').should('be.visible');
    cy.get('[data-testid=article-preview] [style*="999px"]').should('not.exist');
  });
  it('resizes the preview with the divider and resets the split', () => {
    openEditor();
    cy.get('[role=separator]').as('divider').should('have.attr', 'aria-valuenow', '50');
    cy.get('@divider').focus().trigger('keydown', { key: 'ArrowLeft' });
    cy.get('@divider').should('have.attr', 'aria-valuenow', '48');
    cy.get('@divider').trigger('keydown', { key: 'Home' }).should('have.attr', 'aria-valuenow', '25');
    cy.get('[data-testid=article-preview]').then($preview => {
      cy.get('[contenteditable=true]').then($editor => expect($preview.width()).to.be.greaterThan($editor.width()));
    });
    cy.contains('button', 'Reset split').click();
    cy.get('@divider').should('have.attr', 'aria-valuenow', '50');
    cy.get('.article-split').then($split => {
      const bounds = $split[0].getBoundingClientRect();
      cy.get('@divider').then($handle => cy.stub($handle[0], 'setPointerCapture'));
      cy.get('@divider').trigger('pointerdown', { pointerId: 1, button: 0, clientX: bounds.left + bounds.width / 2 });
      cy.get('@divider').trigger('pointermove', { pointerId: 1, clientX: bounds.left + bounds.width * 0.65 });
      cy.get('@divider').trigger('pointerup', { pointerId: 1 });
    });
    cy.get('@divider').should('have.attr', 'aria-valuenow', '65');
    cy.contains('button', 'Hide preview').click();
    cy.get('[data-testid=article-preview]').should('not.exist');
    cy.contains('button', 'Show preview').click();
    cy.get('@divider').should('have.attr', 'aria-valuenow', '65');
  });
  it('fits the editor on mobile screens', () => {
    cy.viewport(390, 844);
    openEditor();
    cy.get('[contenteditable=true]').should('be.visible');
    cy.get('dialog').then($dialog => expect($dialog[0].scrollWidth).to.be.at.most(390));
    cy.screenshot('article-editor-mobile', { capture: 'viewport' });
  });
  it('closes with Escape and restores the autosaved draft on reopen', () => {
    openEditor();
    cy.get('[contenteditable=true]').type('{selectall}Unsaved draft text');
    cy.get('dialog').trigger('cancel');
    cy.get('dialog[open]').should('not.exist');
    cy.contains('button', 'Edit Article').click();
    cy.get('[contenteditable=true]').should('contain', 'Unsaved draft text');
  });
  it('closes from the outside and keeps the autosaved draft', () => {
    openEditor();
    cy.get('[contenteditable=true]').type('{selectall}Outside click draft content');
    cy.get('body').click(1, 1);
    cy.get('dialog[open]').should('not.exist');
    cy.contains('button', 'Edit Article').click();
    cy.get('[contenteditable=true]').should('contain', 'Outside click draft content');
  });
  it('manually saves and clears the draft', () => {
    openEditor();
    cy.get('input[placeholder*=Reset]').clear().type('Draft title');
    cy.get('[contenteditable=true]').type('{selectall}Manual draft content');
    cy.contains('button', 'Save draft').click();
    cy.get('dialog').should('contain', 'Draft saved on this device.');
    cy.window().its('localStorage').invoke('getItem', 'support-desk:article-draft:1').should('contain', 'Manual draft content');
    cy.contains('button', 'Clear draft').click();
    cy.get('dialog').should('contain', 'Draft cleared.');
    cy.get('input[placeholder*=Reset]').should('have.value', 'Account recovery guide');
    cy.get('[contenteditable=true]').should('contain', 'important instructions');
    cy.window().its('localStorage').invoke('getItem', 'support-desk:article-draft:1').should('be.null');
  });
  it('uses an icon-only close control', () => {
    openEditor();
    cy.get('button[aria-label="Close article editor"] svg').should('exist');
    cy.get('button[aria-label="Close article editor"]').should('not.contain.text', 'Close');
  });
});
