import DOMPurify from 'dompurify';
import { ARTICLE_FONTS, MIN_FONT_SIZE, MAX_FONT_SIZE } from './articleFonts';

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));
}
export function articleHtml(content: string): string {
  const html = /<\/?(?:p|h[1-6]|ul|ol|li|div|table|blockquote|pre|br|strong|em|img|span|a)\b/i.test(content)
    ? content : content.split(/\n\s*\n/).map(p => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`).join('');
  const safe = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['img', 'span', 'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'pre', 'code', 'hr', 'a', 'table', 'thead', 'tbody', 'tr', 'th', 'td'],
    ALLOWED_ATTR: ['src', 'alt', 'width', 'height', 'target', 'rel', 'href', 'title', 'colspan', 'rowspan', 'style'],
  });
  const doc = new DOMParser().parseFromString(safe, 'text/html');
  doc.querySelectorAll('[style]').forEach(node => {
    const element = node as HTMLElement;
    const { textAlign, fontFamily, fontSize, color } = element.style;
    node.removeAttribute('style');
    if (['left', 'center', 'right', 'justify'].includes(textAlign)) element.style.textAlign = textAlign;
    if ([...ARTICLE_FONTS.map(font => font.value), 'system-ui'].includes(fontFamily.replace(/["']/g, ''))) element.style.fontFamily = fontFamily;
    if (/^\d+(?:\.\d+)?px$/.test(fontSize) && parseFloat(fontSize) >= MIN_FONT_SIZE && parseFloat(fontSize) <= MAX_FONT_SIZE) element.style.fontSize = fontSize;
    if (/^(#[0-9a-f]{3,8}|rgba?\([\d.,%\s]+\)|[a-z]+)$/i.test(color)) element.style.color = color;
  });
  doc.querySelectorAll('img').forEach(img => {
    if (!/^https?:\/\//i.test(img.getAttribute('src') || '') && !/^data:image\/(?:png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i.test(img.getAttribute('src') || '')) { img.remove(); return; }
    for (const attribute of ['width', 'height']) {
      const value = Number(img.getAttribute(attribute));
      if (!Number.isFinite(value) || value < 1 || value > 4096) img.removeAttribute(attribute);
    }
  });
  doc.querySelectorAll('a').forEach(link => {
    if (!/^https?:\/\//i.test(link.getAttribute('href') || '')) link.removeAttribute('href');
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
  return doc.body.innerHTML;
}
export function articleText(content: string): string {
  const doc = new DOMParser().parseFromString(articleHtml(content), 'text/html');
  doc.querySelectorAll('p,li,h1,h2,h3,br,tr').forEach(node => node.append(' '));
  return doc.body.textContent?.trim() || '';
}
