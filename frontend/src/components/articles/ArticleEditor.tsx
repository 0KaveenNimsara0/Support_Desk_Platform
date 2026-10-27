import { useRef, useState, type CSSProperties } from 'react';
import { Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Code2, Link2, Unlink, ImagePlus, ImageIcon, Type, Palette, Table, Rows3, Table2, Undo2, Redo2, AlignLeft, AlignCenter, AlignRight, Upload, Eye, EyeOff, LoaderCircle, type LucideIcon } from 'lucide-react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import Image from '@tiptap/extension-image';
import { TextStyleKit } from '@tiptap/extension-text-style';
import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import { TableKit } from '@tiptap/extension-table';
import { articleHtml, articleText } from '../../utils/articleContent';
import { ARTICLE_FONTS, MIN_FONT_SIZE, MAX_FONT_SIZE } from '../../utils/articleFonts';
import { importArticle } from '../../utils/importArticle';
import './articles.css';

interface Props { initialContent: string; onChange: (html: string) => void; onBusy: (busy: boolean) => void }
export function ArticleEditor({ initialContent, onChange, onBusy }: Props) {
  const [notice, setNotice] = useState('');
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(true);
  const [editorWidth, setEditorWidth] = useState(50);
  const splitPane = useRef<HTMLDivElement>(null);
  const resizing = useRef(false);
  const resizeAt = (clientX: number) => {
    const bounds = splitPane.current?.getBoundingClientRect();
    if (!bounds || !bounds.width) return;
    setEditorWidth(Math.max(25, Math.min(75, ((clientX - bounds.left) / bounds.width) * 100)));
  };
  const [panel, setPanel] = useState<'link' | 'image' | null>(null);
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [customSize, setCustomSize] = useState<string | null>(null);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit.configure({ link: { openOnClick: false } }), TextAlign.configure({ types: ['heading', 'paragraph'] }), TableKit, TextStyleKit, Image.configure({ allowBase64: true })],
    content: articleHtml(initialContent),
    editorProps: { attributes: { role: 'textbox', 'aria-label': 'Article content', 'aria-multiline': 'true', class: 'article-prose editor-page' }, transformPastedHTML: articleHtml },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });
  const state = useEditorState({ editor, selector: ({ editor }) => editor && !editor.isDestroyed ? ({ selection: `${editor.state.selection.from}:${editor.state.selection.to}:${editor.state.selection.constructor.name}`, html: editor.getHTML(), bold: editor.isActive('bold'), italic: editor.isActive('italic'), underline: editor.isActive('underline') }) : ({ selection: '', html: '', bold: false, italic: false, underline: false }) });
  if (!editor) return null;
  const icons: Record<string, LucideIcon> = { Bold, Italic, Underline, Strike: Strikethrough, Bullets: List, 'Numbered list': ListOrdered, Quote, Code: Code2, Link: Link2, 'Remove link': Unlink, 'Image URL': ImageIcon, Table, 'Add row': Rows3, 'Delete table': Table2, Undo: Undo2, Redo: Redo2 };
  const tool = (label: string, action: () => void, active = false) => {
    const Icon = icons[label];
    return <button key={label} type="button" title={label} aria-label={label} aria-pressed={active} onClick={action} className={`editor-tool editor-icon ${active ? 'active' : ''}`}><Icon size={17} strokeWidth={1.8} /><span className="sr-only">{label}</span></button>;
  };
  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true); onBusy(true); editor.setEditable(false); setFailure(''); setNotice('');
    try {
      const result = await importArticle(file);
      // Append instead of overwriting an author's current draft; undo removes the import.
      editor.chain().focus('end').insertContent(result.html).run();
      setNotice(`${file.name}: ${result.warning}`);
    } catch (err) { setFailure(err instanceof Error ? err.message : 'Unable to read this document. Try another file.'); }
    finally { setBusy(false); onBusy(false); editor.setEditable(true); }
  };
  const addImage = async (file?: File) => {
    if (!file) return;
    setFailure('');
    if (!['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) { setFailure('Choose a PNG, JPG, WebP or GIF image.'); return; }
    if (file.size > 2 * 1024 * 1024) { setFailure('Images must be smaller than 2 MB.'); return; }
    setBusy(true); onBusy(true);
    try {
      const src = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('Unable to read image.')); reader.readAsDataURL(file); });
      editor.chain().focus().setImage({ src, alt: file.name }).run();
      setNotice('Image added. Select it to change its width or remove it.');
    } catch (err) { setFailure(err instanceof Error ? err.message : 'Image upload failed.'); }
    finally { setBusy(false); onBusy(false); }
  };
  const insertUrl = () => {
    let valid: URL;
    try { valid = new URL(url.trim()); if (!['https:', 'http:'].includes(valid.protocol)) throw new Error('Unsupported URL'); }
    catch { setFailure('Enter a complete http:// or https:// URL.'); return; }
    if (panel === 'image') editor.chain().focus().setImage({ src: valid.href, alt: description }).run();
    else if (editor.state.selection.empty) editor.chain().focus().insertContent({ type: 'text', text: description || valid.href, marks: [{ type: 'link', attrs: { href: valid.href, target: '_blank', rel: 'noopener noreferrer' } }] }).run();
    else editor.chain().focus().extendMarkRange('link').setLink({ href: valid.href, target: '_blank', rel: 'noopener noreferrer' }).run();
    setFailure(''); setPanel(null);
  };
  const currentSize = editor.getAttributes('textStyle').fontSize || '';
  const presetSizes = [12,14,16,18,20,24,28,32,36,48,60,72,96,120,144];
  const applyCustomSize = () => {
    const value = Number(customSize ?? parseFloat(currentSize));
    if (!Number.isFinite(value) || value < MIN_FONT_SIZE || value > MAX_FONT_SIZE) {
      setFailure(`Choose a font size between ${MIN_FONT_SIZE} and ${MAX_FONT_SIZE} px.`); return;
    }
    editor.chain().focus().setFontSize(`${value}px`).run();
    setCustomSize(null); setFailure('');
  };
  return <section className="article-editor">
    <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-slate-200 bg-slate-50">
      <div><h4 className="font-bold text-slate-900">Article content</h4><p className="text-xs text-slate-500 mt-1">Write here or import a document. Imported text is added to your draft.</p></div>
      <div className="flex gap-2 items-center">
        <label className="editor-tool cursor-pointer inline-flex gap-2 items-center">{busy ? <LoaderCircle size={16} className="animate-spin" /> : <Upload size={16} />}{busy ? 'Importing…' : 'Import Word / PDF'}<input aria-label="Import Word or PDF" type="file" accept=".docx,.pdf" disabled={busy} className="sr-only" onChange={e => { void upload(e.target.files?.[0]); e.target.value = ''; }} /></label>
        <button type="button" className="editor-tool inline-flex gap-2 items-center" aria-pressed={preview} onClick={() => setPreview(!preview)}>{preview ? <EyeOff size={16} /> : <Eye size={16} />}{preview ? 'Hide preview' : 'Show preview'}</button>
      </div>
    </div>
    {notice && <p role="status" className="px-4 py-3 text-sm text-emerald-800 bg-emerald-50">{notice}</p>}
    {failure && <p role="alert" className="px-4 py-3 text-sm text-rose-700 bg-rose-50">{failure}</p>}
    <fieldset disabled={busy} className="flex flex-wrap gap-1 p-3 border-b border-slate-200" aria-label="Text formatting">
      <select aria-label="Paragraph style" className="editor-tool" value={editor.isActive('heading', { level: 1 }) ? '1' : editor.isActive('heading', { level: 2 }) ? '2' : editor.isActive('heading', { level: 3 }) ? '3' : '0'} onChange={e => { const level = Number(e.target.value); if (level) editor.chain().focus().setHeading({ level: level as 1 | 2 | 3 }).run(); else editor.chain().focus().setParagraph().run(); }}>
        <option value="0">Paragraph</option><option value="1">Heading 1</option><option value="2">Heading 2</option><option value="3">Heading 3</option>
      </select>
      <label className="inline-flex items-center gap-1"><Type size={16} className="text-slate-500" /><select aria-label="Font family" className="editor-tool" value={editor.getAttributes('textStyle').fontFamily || ''} onChange={e => e.target.value ? editor.chain().focus().setFontFamily(e.target.value).run() : editor.chain().focus().unsetFontFamily().run()}><option value="">Default font</option>{ARTICLE_FONTS.map(font => <option key={font.value} value={font.value} style={{ fontFamily: font.value }}>{font.label}</option>)}</select></label>
      <select aria-label="Font size" className="editor-tool" value={editor.getAttributes('textStyle').fontSize || ''} onChange={e => e.target.value ? editor.chain().focus().setFontSize(e.target.value).run() : editor.chain().focus().unsetFontSize().run()}><option value="">Auto size</option>{currentSize && !presetSizes.includes(parseFloat(currentSize)) && <option value={currentSize}>{currentSize}</option>}{presetSizes.map(size => <option key={size} value={`${size}px`}>{size}px</option>)}</select>
      <div className="inline-flex items-center gap-1">
        <input type="number" aria-label="Custom font size" title="Custom font size (8–144 px)" min={MIN_FONT_SIZE} max={MAX_FONT_SIZE} step="any" placeholder="px" value={customSize ?? (currentSize ? String(parseFloat(currentSize)) : '')} onChange={e => setCustomSize(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyCustomSize(); } }} className="editor-tool w-20" />
        <button type="button" className="editor-tool" title="Apply custom font size" aria-label="Apply font size" onClick={applyCustomSize}>Apply</button>
      </div>
      <label className="editor-tool inline-flex items-center gap-1" title="Text color"><Palette size={16} /><input type="color" aria-label="Text color" className="w-5 h-5 cursor-pointer" value={editor.getAttributes('textStyle').color || '#334155'} onChange={e => editor.chain().focus().setColor(e.target.value).run()} /></label>
      {tool('Bold', () => { editor.chain().focus().toggleBold().run(); }, state?.bold)}
      {tool('Italic', () => { editor.chain().focus().toggleItalic().run(); }, state?.italic)}
      {tool('Underline', () => { editor.chain().focus().toggleUnderline().run(); }, state?.underline)}
      {tool('Strike', () => { editor.chain().focus().toggleStrike().run(); })}
      <span aria-hidden="true" className="editor-separator" />
      {tool('Bullets', () => { editor.chain().focus().toggleBulletList().run(); })}
      {tool('Numbered list', () => { editor.chain().focus().toggleOrderedList().run(); })}
      {tool('Quote', () => { editor.chain().focus().toggleBlockquote().run(); })}
      {tool('Code', () => { editor.chain().focus().toggleCodeBlock().run(); })}
      {(['left', 'center', 'right'] as const).map(align => { const Icon = { left: AlignLeft, center: AlignCenter, right: AlignRight }[align]; return <button key={align} type="button" className="editor-tool editor-icon" title={`Align ${align}`} aria-label={`Align ${align}`} onClick={() => editor.chain().focus().setTextAlign(align).run()}><Icon size={17} /></button>; })}
      <span aria-hidden="true" className="editor-separator" />
      {tool('Link', () => { setPanel(panel === 'link' ? null : 'link'); setUrl(editor.getAttributes('link').href || ''); setDescription(''); })}
      {tool('Remove link', () => { editor.chain().focus().extendMarkRange('link').unsetLink().run(); })}
      <label className="editor-tool editor-icon cursor-pointer" title="Upload image"><ImagePlus size={17} /><input className="sr-only" aria-label="Upload image" type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={e => { void addImage(e.target.files?.[0]); e.target.value = ''; }} /></label>
      {tool('Image URL', () => { setPanel(panel === 'image' ? null : 'image'); setUrl(''); setDescription(''); })}
      {editor.isActive('image') && <><select aria-label="Image width" className="editor-tool" value={editor.getAttributes('image').width || ''} onChange={e => editor.chain().focus().updateAttributes('image', { width: e.target.value ? Number(e.target.value) : null, height: null }).run()}><option value="">Original width</option>{[200, 400, 600, 800].map(size => <option key={size} value={size}>{size}px</option>)}</select><button type="button" className="editor-tool" onClick={() => editor.chain().focus().deleteSelection().run()}>Remove image</button></>}
      {tool('Table', () => { editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(); })}
      {editor.isActive('table') && <>{tool('Add row', () => { editor.chain().focus().addRowAfter().run(); })}{tool('Delete table', () => { editor.chain().focus().deleteTable().run(); })}</>}
      <span aria-hidden="true" className="editor-separator" />
      {tool('Undo', () => { editor.chain().focus().undo().run(); })}{tool('Redo', () => { editor.chain().focus().redo().run(); })}
    </fieldset>
    {panel && <div className="flex flex-wrap gap-2 items-center p-4 border-b border-slate-200 bg-emerald-50">
      <label className="text-sm font-semibold">{panel === 'image' ? 'Image URL' : 'External link'}<input aria-label="URL" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://example.com" className="block editor-tool mt-1 min-w-60" /></label>
      <label className="text-sm font-semibold">{panel === 'image' ? 'Image description (alt text)' : 'Link text (when no text selected)'}<input aria-label="Description" value={description} onChange={e => setDescription(e.target.value)} className="block editor-tool mt-1" /></label>
      <button type="button" className="editor-tool" onClick={insertUrl}>Insert {panel === 'image' ? 'image' : 'link'}</button><button type="button" className="editor-tool" onClick={() => setPanel(null)}>Cancel</button>
    </div>}
    {preview && <div className="hidden lg:flex items-center justify-end gap-3 px-4 py-2 border-b border-slate-200 text-xs text-slate-500">
      <span>Preview {Math.round(100 - editorWidth)}% · Drag the divider to resize</span>
      <button type="button" className="editor-tool" onClick={() => setEditorWidth(50)}>Reset split</button>
    </div>}
    <div ref={splitPane} className={preview ? 'article-split' : ''} style={{ '--editor-share': `${editorWidth}fr`, '--preview-share': `${100 - editorWidth}fr` } as CSSProperties}>
      <div className="min-w-0"><div className="editor-caption">WRITE & FORMAT</div><EditorContent editor={editor} /></div>
      {preview && <>
        <div role="separator" aria-label="Resize editor and preview" aria-orientation="vertical" aria-valuemin={25} aria-valuemax={75} aria-valuenow={Math.round(editorWidth)} aria-valuetext={`Editor ${Math.round(editorWidth)}%, preview ${Math.round(100 - editorWidth)}%`} tabIndex={0} className="article-split-handle" title="Drag to resize. Arrow keys adjust; double-click resets."
          onPointerDown={e => { if (e.button !== 0) return; e.preventDefault(); resizing.current = true; e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); resizeAt(e.clientX); }}
          onPointerMove={e => { if (resizing.current) resizeAt(e.clientX); }}
          onPointerUp={e => { resizing.current = false; if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId); }}
          onPointerCancel={() => { resizing.current = false; }} onLostPointerCapture={() => { resizing.current = false; }}
          onDoubleClick={() => setEditorWidth(50)}
          onKeyDown={e => { if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return; e.preventDefault(); setEditorWidth(value => e.key === 'Home' ? 25 : e.key === 'End' ? 75 : Math.max(25, Math.min(75, value + (e.key === 'ArrowRight' ? 2 : -2)))); }}
        ><span aria-hidden="true" /></div>
        <div className="min-w-0 border-t lg:border-t-0 border-slate-200 bg-slate-50/50"><div className="editor-caption">READER PREVIEW</div><div data-testid="article-preview" className="article-prose editor-page" dangerouslySetInnerHTML={{ __html: articleHtml(state?.html || '') }} /></div></>}
    </div>
    <div className="px-4 py-2 text-xs text-slate-500 border-t border-slate-200">{articleText(state?.html || '').split(/\s+/).filter(Boolean).length} words · DOCX / PDF · Up to 10 MB · Scanned PDFs require OCR</div>
  </section>;
}
