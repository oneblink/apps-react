import sanitizeHtml from 'sanitize-html'

export type TagDisplay = 'block' | 'inline'

/**
 * Every tag the product allows, with how it is laid out. The keys are the
 * sanitiser allowlist, so a tag cannot be allowed without a display value.
 *
 * Changing this list may also require updating the tests in
 * tests/services/sanitize-html.test.ts.
 */
export const tagDisplay = {
  address: 'block',
  article: 'block',
  aside: 'block',
  footer: 'block',
  header: 'block',
  h1: 'block',
  h2: 'block',
  h3: 'block',
  h4: 'block',
  h5: 'block',
  h6: 'block',
  hgroup: 'block',
  main: 'block',
  nav: 'block',
  section: 'block',
  blockquote: 'block',
  dd: 'block',
  div: 'block',
  dl: 'block',
  dt: 'block',
  figcaption: 'block',
  figure: 'block',
  hr: 'block',
  li: 'block',
  menu: 'block',
  ol: 'block',
  p: 'block',
  pre: 'block',
  ul: 'block',
  caption: 'block',
  col: 'block',
  colgroup: 'block',
  table: 'block',
  tbody: 'block',
  td: 'block',
  tfoot: 'block',
  th: 'block',
  thead: 'block',
  tr: 'block',

  a: 'inline',
  abbr: 'inline',
  b: 'inline',
  bdi: 'inline',
  bdo: 'inline',
  br: 'inline',
  cite: 'inline',
  code: 'inline',
  data: 'inline',
  dfn: 'inline',
  em: 'inline',
  i: 'inline',
  img: 'inline',
  kbd: 'inline',
  mark: 'inline',
  q: 'inline',
  rb: 'inline',
  rp: 'inline',
  rt: 'inline',
  rtc: 'inline',
  ruby: 'inline',
  s: 'inline',
  samp: 'inline',
  small: 'inline',
  span: 'inline',
  strong: 'inline',
  sub: 'inline',
  sup: 'inline',
  time: 'inline',
  u: 'inline',
  var: 'inline',
  wbr: 'inline',
} as const satisfies Record<string, TagDisplay>

const allowedTags: string[] = Object.keys(tagDisplay)

const allowedAttributes = {
  ...sanitizeHtml.defaults.allowedAttributes,
  '*': ['style', 'class'],
}

const sanitizeHtmlStandard = (html: string) => {
  return sanitizeHtml(html, {
    allowedTags,
    allowedAttributes,
  })
}

export default sanitizeHtmlStandard
