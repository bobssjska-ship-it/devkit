# DevKit

Six small developer tools that run in the browser. No account, API key, installation or build step required.

![JSON formatting in DevKit](preview.png)

## Try it

Download the ZIP, extract the whole folder and open `index.html` in a modern browser. Keep the `vendor` folder beside it. If your browser restricts local files or clipboard access, run `python3 -m http.server 8000 --bind 127.0.0.1` from the extracted folder and visit http://127.0.0.1:8000.

Paste `{"order":12345678901234567890,"paid":true}` into JSON. The preview indents the object while keeping every digit of the order number. Use **Format JSON** to replace the input or **Copy** to keep the original.

| Tool | What it does |
| --- | --- |
| JSON | Validates syntax, indents and minifies while preserving number tokens and duplicate keys |
| Password | Generates 8–96 characters using Web Crypto and your selected character groups |
| Base64 | Converts UTF-8 text in either direction. Base64 provides no secrecy |
| Markdown | Shows a sanitized preview with raw HTML, images and link navigation disabled |
| Color | Converts six-digit hex colors to RGB and HSL |
| QR Code | Saves text or links up to 2,000 UTF-8 bytes as PNG. Try shorter text for easier scanning |

Input stays in the tab while you switch tools. Reload to reset the workspace. The app uses no analytics or remote services. Clipboard contents and downloaded files can persist after closing the tab. Avoid sensitive material on shared devices. This early release is intended for small snippets and has not been independently audited.

## Development

Run `node --test tools.test.js` using Node.js 22 or newer. The app itself does not need Node. See [contributing](CONTRIBUTING.md) for manual checks.

Planned improvements include keyboard shortcuts for tool switching, a QR scan test across devices and clearer error locations for invalid JSON.

## License and dependencies

Original code is MIT licensed. The vendor folder includes local copies of Marked 18.4.4, DOMPurify 3.5.2, qrcode-generator 2.0.4 and selected Lucide Static 1.96.0 icons, each under its own included license.
