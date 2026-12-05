# Jithin Sai — Portfolio

## Run locally

From the extracted project folder, run `python3 -m http.server 8000 --directory dist` and open http://localhost:8000. Use an HTTP server so the browser can load the editable content. The published site uses plain HTML, CSS and JavaScript and requires no build or package installation.

## Edit your portfolio

Open `dist/content.json` in a text editor. The name, location, introduction, biography, university, degree, learning statement, skill rows and project case studies are editable there. Keep the JSON valid and use unique URL-safe project IDs. Update the HTML page title if you rename the portfolio.

- **Portrait** — Place a photo in `dist/assets/` and set `portrait` to its relative path, such as `assets/portrait.jpg`. A typographic monogram occupies the space until then.
- **Contact** — Set `email` to your professional address. The closing section will show a contact heading and email link.
- **Professional links** — Add entries such as `{"label":"LinkedIn","url":"https://www.linkedin.com/in/YOUR-HANDLE/"}` to `links`. Use verified destinations.
- **Résumé** — Place your PDF in `dist/assets/` and set `resume` to its path. Until then, a one-page portfolio profile is available. After editing the biography or education, regenerate that profile with `python3 tools/profile.py` (requires ReportLab).
- **Credentials** — Add verified strings to the `certifications` and `achievements` arrays. Empty groups are hidden.
- **Projects** — Each entry controls its showcase image, alt text, summary and case-study sections. The optional url field makes the title and screenshot open the live project. A separate case-study link opens its details.
- **Visuals** — Edit `dist/style.css` for layout and motion. The artwork files ship ready to use. To regenerate them, run `python3 tools/artwork.py` with NumPy, Pillow and SciPy installed.

## Deploy

The live portfolio is public. For another static host, leave the build command empty, and set the publish directory to `dist`. The hosting root should serve `index.html` and its sibling assets together over HTTPS. Verify section navigation, open and close each case study, and test the PDF download before changing the audience.

Explore (Ctrl/Cmd+K) searches sections, projects and technologies. The developer terminal, recruiter view and local question answering use content.json and the résumé facts in studio.js. The Engineering Lab computes linear regression and binary search in the browser. repositories.js requests the six most recently pushed public repositories and caches results for 15 minutes. The contact form prepares a draft in the visitor’s mail client. No API keys or environment variables are required.

# portfoliolatest
