/**
 * Lesson Markdown to HTML. The public pages (at build time) and the teacher's
 * preview (in the browser) both use this, so a preview matches what is published.
 * Raw HTML, links and images are never passed through: teachers' text is
 * untrusted, and lessons must work offline and on paper.
 */
import { Marked, Renderer } from 'marked';
import type { Language } from '../curriculum/levels';
import { PictureError, renderPicture } from './pictures';

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Stops a phone from breaking a line inside "3 : 5" or "2 × 4". Lines may still break before "=". */
const keepMathTogether = (html: string) =>
  html.replace(/(?<=[\d_]) ([:×÷+−]) (?=[\d_])/g, '\u00a0$1\u00a0').replace(/(?<=[\d_]) = (?=[\d_])/g, ' =\u00a0');

function markedFor(language: Language, onPictureError: 'throw' | 'show') {
  return new Marked({
    gfm: true,
    breaks: true,
    renderer: {
      html: ({ text }) => escape(text),
      link({ tokens }) {
        return this.parser.parseInline(tokens);
      },
      image: ({ text }) => escape(text),
      /** Only a wide table scrolls sideways, never the page. */
      table(token) {
        return `<div class="table-scroll">${Renderer.prototype.table.call(this, token)}</div>`;
      },
      code({ text, lang }) {
        if (lang !== 'picture') return `<p>${escape(text)}</p>`;
        try {
          return renderPicture(text, language);
        } catch (error) {
          if (onPictureError === 'throw' || !(error instanceof PictureError)) throw error;
          return `<p class="field-error">${escape(error.message)}</p>`;
        }
      },
    },
  });
}

export function renderLessonText(markdown: string, language: Language, onPictureError: 'throw' | 'show' = 'throw'): string {
  return keepMathTogether(markedFor(language, onPictureError).parse(markdown, { async: false }));
}
