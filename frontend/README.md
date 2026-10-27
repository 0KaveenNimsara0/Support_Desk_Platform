# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```

You can also install [eslint-plugin-react-x](https://npmx.dev/package/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://npmx.dev/package/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])

```


## Rich knowledge articles

The article composer uses Tiptap with formatting icons and a live preview. Articles
are saved as sanitized HTML in the existing content field; older plain-text
articles remain readable. The reader includes a heading outline, larger-text
control and browser fullscreen mode. Cards show readable text snippets.

Import `.docx` and text-based `.pdf` files directly into the editor (10 MB maximum;
PDFs up to 100 pages). Extraction happens locally in the browser and appends to
the current draft. Review before publishing; Undo can remove an import. DOCX
preserves supported headings, lists and tables; PDF imports text and line breaks.
Images, exact document page layouts and scanned-PDF OCR are not supported. Save
legacy `.doc` files as `.docx` first. The original file is not uploaded or stored.

Libraries: [Tiptap](https://tiptap.dev/docs/editor/getting-started/install/react),
[Mammoth](https://github.com/mwilliamson/mammoth.js), and
[PDF.js](https://mozilla.github.io/pdf.js/).

The toolbar also supports font family, preset and custom 8–144 px text sizing, text color, external links, and PNG/JPG/WebP/GIF image upload (2 MB per image) or HTTP(S) image URLs. Uploaded images are embedded in article HTML. Select an image to adjust its width or remove it. External links open in a new tab.

Eight bundled variable fonts are available alongside the existing system fonts, including Noto Sans Sinhala. Font files are served locally rather than fetched from a font CDN. Enter a custom font size and press Enter or Apply. The article sidebar includes a blurred AI Summary placeholder labelled Coming soon; it does not generate summaries or make AI requests.

On desktop, drag the divider between the editor and preview to resize either pane (25–75%). Arrow keys also adjust the focused divider; Home/End select the limits. Double-click the divider or use Reset split to return to 50/50. Mobile keeps the stacked layout.
