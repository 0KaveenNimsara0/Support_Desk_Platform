import { articleHtml, articleText, escapeHtml } from './articleContent';

export async function importArticle(file: File): Promise<{ html: string; warning: string }> {
  if (file.size > 10 * 1024 * 1024) throw new Error('Please choose a document smaller than 10 MB.');
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!['docx', 'pdf'].includes(extension || '')) throw new Error('Choose a Word .docx or PDF file. For older .doc files, save as .docx first.');
  const buffer = await file.arrayBuffer();
  let html: string;
  let warning: string;
  if (extension === 'docx') {
    const mammoth = await import('mammoth');
    const result = await mammoth.convertToHtml({ arrayBuffer: buffer }, { convertImage: mammoth.images.imgElement(async () => ({ src: '' })) });
    html = articleHtml(result.value);
    warning = 'Text, headings, lists and tables imported. Images and advanced page layouts are not imported.';
  } else {
    const pdfjs = await import('pdfjs-dist');
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const task = pdfjs.getDocument({ data: buffer });
    try {
      const pdf = await task.promise;
      if (pdf.numPages > 100) throw new Error('Please choose a PDF with 100 pages or fewer.');
      const paragraphs: string[] = [];
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        const text = await page.getTextContent();
        let line = '';
        for (const item of text.items) {
          if (!('str' in item)) continue;
          line += item.str + ' ';
          if (item.hasEOL) { paragraphs.push(`<p>${escapeHtml(line.trim())}</p>`); line = ''; }
        }
        if (line.trim()) paragraphs.push(`<p>${escapeHtml(line.trim())}</p>`);
        page.cleanup();
      }
      html = paragraphs.join('');
      warning = 'PDF text imported. Review line breaks and formatting before publishing.';
    } catch (error) {
      if (error instanceof Error && error.name === 'PasswordException') throw new Error('This PDF is password-protected. Upload an unlocked copy.', { cause: error });
      throw error;
    } finally { await task.destroy(); }
  }
  if (!articleText(html)) throw new Error('No readable text found. Scanned PDFs need OCR first.');
  return { html, warning };
}
