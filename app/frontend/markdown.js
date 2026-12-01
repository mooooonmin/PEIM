import { Marked } from "marked";

// Korean notes write ranges as "1~2"; only "~~" may mean deleted text.
const DOUBLE_TILDE = /^~~(?=[^\s~])/;
const USE_DEFAULT_TOKENIZER = false;

const markdown = new Marked({
  tokenizer: {
    del(source) {
      return DOUBLE_TILDE.test(source) ? USE_DEFAULT_TOKENIZER : undefined;
    },
  },
});

export function resolveWikiLinks(body) {
  return body.replace(
    /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g,
    (_, id, label) => label || id,
  );
}

export function parseMarkdown(body, options) {
  return markdown.parse(body, options);
}
