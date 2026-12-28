# Contributing

For bugs, include your browser version, a small example using invented data, what you expected and what happened. Never paste real credentials or private logs.

Keep changes focused on one issue. Add a regression test to tools.test.js for changes to the conversion functions. Run `node --test tools.test.js` before submitting a pull request.

For UI changes, try a narrow and a wide window, both themes and keyboard-only navigation. Check invalid JSON, a Unicode Base64 round trip, an empty password selection, a Markdown image that must not load, the hex color #00FF00 and a QR download. Keep dependencies local and include license notices.
