# Markdown Renderer

A browser-only GitHub-Flavored Markdown renderer built for the BiopharmIQ / Amp Virtual Staffing frontend take-home assignment. Upload a `.md` file, get a polished, accurate preview, and copy it as rich HTML, plain text, or (where the browser supports it) the original markdown — all in a single click.

**Live app:** https://markdown-renderer-khaki.vercel.app/
**Assignment brief:** `Frontend_Developer_Assignment.pdf` / `open_test_case.md`

## Setup

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build to dist/
npm run preview  # serve the production build locally
```

No environment variables or backend — everything runs client-side.

## Key design & technical decisions

- **Vite, not Next.js.** The app is a pure client-side SPA with no routing or SSR need ("everything should run entirely in the browser"), so Vite gives a simpler, faster setup and is a zero-config static deploy on Vercel.
- **`react-markdown` + `remark-gfm`** for parsing. It's a CommonMark/GFM-compliant parser that never throws on malformed input — worst case it degrades to literal text — which does most of the "handle malformed markdown gracefully" work for free, on top of a React ErrorBoundary as a last-resort safety net.
- **No raw HTML execution (a deliberate security choice).** `react-markdown` does not execute inline HTML in the source document unless you opt in via `rehype-raw`. Since this app renders arbitrary user-uploaded files (including unknown "hidden test files"), I left raw HTML disabled rather than adding `rehype-raw` + a sanitizer under time pressure — enabling raw HTML pass-through without careful sanitization is a real XSS vector for a markdown-upload tool. The one visible cost: an HTML comment in the sample doc (`<!-- Note: ... -->`) renders as literal text instead of disappearing. Given the assignment's required-features list doesn't include raw HTML, I judged the safer default worth that small cosmetic gap.
- **`@tailwindcss/typography`** (`prose` classes) for the on-screen preview instead of hand-styling every markdown element — a legitimate, official plugin that gets clean, readable typography fast. I overrode its default decorative blockquote quotation marks (`blockquote p:first-of-type::before`) since GitHub-flavored rendering doesn't add them and they looked out of place on the sample doc's metadata blockquote.
- **`rehype-highlight`** for fenced code block syntax highlighting — cheap, real polish.
- **Copy button — three representations, one click:**
  - **HTML**: a *second*, separate render of the same markdown through `ReactDOMServer.renderToStaticMarkup`, using a parallel `components` map (`src/lib/exportHtml.jsx`) that emits **inline styles** instead of Tailwind utility classes. The on-screen Tailwind classes are meaningless once pasted into Word/Google Docs (no access to the page's stylesheet), so the clipboard HTML is built to be self-contained and portable instead of reusing the DOM as-is.
  - **Plain text**: a small hand-rolled `mdastToPlainText` walker (`src/lib/exportPlainText.js`) over the raw markdown AST — deterministic and easy to reason about, versus reading `innerText` off a hidden/detached DOM node (a common but flaky trick).
  - **Markdown**: the original uploaded file content, verbatim.
  - All three are attached to one `ClipboardItem` (`src/lib/clipboard.js`) so the destination app picks whichever it supports best — that's native OS clipboard behavior, not something the app has to orchestrate. `text/markdown` is added in a `try/catch` since browser support for custom clipboard MIME types is inconsistent; if the browser rejects it, it's silently dropped and `text/html` + `text/plain` still go through.
- **Robustness**: file input is limited to `.md`/`.markdown`/`.txt` under 5MB with a friendly inline error otherwise; the whole preview is wrapped in a React `ErrorBoundary`. Manually tested against a deliberately broken file (unclosed bold marker, malformed table, unterminated code fence) — it degrades to a reasonable rendering instead of crashing.

## Use of AI coding assistants

I used **Claude Code** (Anthropic) as a pair-programming assistant for this assignment. I directed the overall approach — the stack choices, the clipboard/HTML-export design, the security call around not executing raw HTML from uploaded files — and used the assistant to speed up scaffolding and implementation, then reviewed, tested, and iterated on its output myself (including a scripted browser pass against the running app that surfaced a real bug: an internal `node` prop leaking into the copied HTML, which I had it fix). I fully understand the resulting implementation and am prepared to walk through and explain any part of it in the interview.

## What I'd improve with more time

- Footnote and math (`$$...$$`) support — the sample doc's `$$\text{effective\_limit}...$$` currently renders as literal text since GFM doesn't include math by default and I didn't pull in `remark-math` for one occurrence.
- Automated tests for `mdastToPlainText` and the clipboard HTML output (currently verified manually/via a scripted browser pass, not unit tests).
- A code-splitting pass (`react-markdown`/`highlight.js` currently ship in one ~220KB gzipped bundle) since there's no routing to split on naturally.
- Sanitized raw-HTML support (`rehype-raw` + `rehype-sanitize`) so inline HTML in source docs (comments, `<sub>`, `<details>`, etc.) renders properly instead of as literal text, without reopening the XSS concern noted above.
- A wider cross-app paste testing matrix (Word desktop, Google Docs, Notion, Slack) beyond the manual checks I had time for.
