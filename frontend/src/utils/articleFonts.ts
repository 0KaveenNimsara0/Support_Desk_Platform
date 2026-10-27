import '@fontsource-variable/inter';
import '@fontsource-variable/roboto';
import '@fontsource-variable/open-sans';
import '@fontsource-variable/nunito';
import '@fontsource-variable/lora';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/source-code-pro';
import '@fontsource-variable/noto-sans-sinhala';

export const ARTICLE_FONTS = [
  { label: 'Inter', value: 'Inter Variable' },
  { label: 'Roboto', value: 'Roboto Variable' },
  { label: 'Open Sans', value: 'Open Sans Variable' },
  { label: 'Nunito', value: 'Nunito Variable' },
  { label: 'Lora', value: 'Lora Variable' },
  { label: 'Playfair Display', value: 'Playfair Display Variable' },
  { label: 'Source Code Pro', value: 'Source Code Pro Variable' },
  { label: 'Noto Sans Sinhala', value: 'Noto Sans Sinhala Variable' },
  ...['Arial', 'Georgia', 'Verdana', 'Tahoma', 'Times New Roman', 'Courier New'].map(font => ({ label: font, value: font })),
];
export const MIN_FONT_SIZE = 8;
export const MAX_FONT_SIZE = 144;
