# Personal portfolio

A static portfolio for sharing software and cloud projects with recruiters. HTML provides the page structure, CSS controls the layout and themes, and vanilla JavaScript loads the profile from JSON. Git tracks revisions. GitHub can host the repository and GitHub Pages can serve the site. There is no build step, database, analytics or message service.

## Run it locally

In a terminal, open the folder containing this file and run

```sh
cd ~/Portfolio
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000). Keep the terminal open. Press Ctrl+C there to stop. The shorter command `python3 -m http.server 8000` also works, but may allow other devices on your network to read files in this directory. Use the loopback version above for private local testing.

The page asks the browser to fetch data.json. Browsers often block that request when you double-click index.html and open a file URL. Python serves both files from one local HTTP address, as a web host would.

## Files

- `index.html` contains the page shell, fallback search and sharing metadata, and navigation controls.
- `style.css` contains color variables, layout, animations and responsive rules.
- `script.js` builds the sections, checks paths and links, and handles interactions.
- `data.json` contains the editable profile and portfolio entries.
- `assets/images/` holds the opening illustration, placeholder and your future portrait.
- `assets/projects/` and `assets/certificates/` hold optional images.
- `assets/icons/` holds the favicon and logo.
- `assets/resume/` holds the public PDF. Empty folders contain .gitkeep so Git can track them.
- `.gitignore` excludes common private or unnecessary local files. Review everything before sharing.

## Editing content

Open data.json in your editor. Save and reload after each change. JSON uses double quotes. Objects use braces, lists use brackets, and commas separate entries. Never put a comma after the last entry. Keep dates, years, grades and IDs in quotes. Use true and false without quotes for flags. Validate with

```sh
python3 -m json.tool data.json > /dev/null
```

No output means the syntax is valid. This check cannot tell whether you spelled a field correctly. Examples below illustrate the format only. Replace sample values with true, public information before adding them. Hidden fields still appear in the downloaded JSON. Keep private information out of the project entirely.

### Personal details and education

Replace `name` with your preferred public name. Update `availability`, `intro`, `focus` and `objective` for the opening section. Each string in `about` becomes one paragraph. Change all references to your semester when you progress. Set `email` to a public email address and `socials.LinkedIn` to a full HTTPS link. Add other networks as name and URL pairs under socials. Email links open a visitor's email app. This site does not collect or send messages.

Edit the first entry in `education` or add another object. Use `degree`, `semester`, `college`, `location`, `specialization`, `startYear`, `graduationYear` and `cgpa`. Leave unknown values as empty strings. Empty lists hide their sections and navigation links. Keep the most relevant entries first.

### Skills

Set `showSkillLevels` to true to display proficiency beside each skill. The default false shows only names. The levels are still visible in the public JSON file.

Add a pair such as `"SQL": "Beginner"` inside an existing items object, separated from the previous pair by a comma. To change proficiency, edit just the value, for example from Learning to Beginner, Intermediate or Advanced. Remove a pair to stop displaying it. To add a category, append an object like this to skills.

```json
{
  "category": "Databases",
  "items": {
    "SQL": "Learning"
  }
}
```

### Projects

Append an object to projects. The category creates a filter automatically. The featured flag adds a badge. Use an actual screenshot you can share or leave image empty. Only use a verified live URL for demo. Missing links and dates stay hidden.

```json
{
  "name": "Example project",
  "description": "Describe the problem and what you built.",
  "category": "Web",
  "technologies": ["HTML", "CSS"],
  "github": "https://github.com/USERNAME/REPOSITORY",
  "demo": "",
  "image": "assets/projects/example.webp",
  "alt": "Describe the visible project interface",
  "status": "In progress",
  "completed": "",
  "featured": false
}
```

### Certifications

Put an earned certificate in certifications. For an empty list, insert the example between the existing brackets. Check the image for sensitive details before sharing it. Use an empty expires value for a non-expiring credential.

```json
{
  "name": "Example certificate",
  "issuer": "Example organization",
  "issued": "June 2026",
  "expires": "",
  "credentialId": "",
  "url": "https://example.org/verify",
  "image": "assets/certificates/example.jpg"
}
```

### Achievements

Add an entry to achievements for a hackathon, competition, award, workshop, academic result or internship milestone. Set verified to true only after checking the details yourself. The site does not independently verify claims.

```json
{
  "name": "Example milestone",
  "category": "Workshop",
  "date": "June 2026",
  "description": "Explain the verified result.",
  "url": "",
  "verified": false
}
```

### Internships and work

Use experience for internships, jobs, freelance work and open-source contributions. Use the organization or project name as company. Order entries from newest to oldest.

```json
{
  "position": "Example internship",
  "company": "Example organization",
  "start": "May 2026",
  "end": "July 2026",
  "responsibilities": ["Describe your actual contribution."],
  "technologies": ["Python"]
}
```

### Résumé and portrait

1. Put a reviewed public PDF in assets/resume and set `"resume": "assets/resume/resume.pdf"`. Replace that PDF to update it or change the path when renaming it. The button checks for an HTTP response marked application/pdf before enabling downloads.
2. Put a square, compressed photo in assets/images and set `"photo": "assets/images/profile.webp"`. An empty or missing photo uses the neutral portrait.
3. Use relative paths with forward slashes and exact capitalization. Use simple filenames such as my-photo.jpg directly in each designated folder. Images support PNG, JPG, JPEG, WebP, AVIF and trusted SVG. External links must start with https://.

### Theme and search previews

The sun or moon button switches themes and remembers the choice in this browser when local storage is available. To change the palette, edit the variables in :root and body.light at the top of style.css. For example, --bg controls the background and --accent controls highlighted links. Keep text readable in both themes. The browser's reduced motion preference disables animations.

JavaScript updates the page title and description using your profile. Some social sharing services read only the original HTML. The generic previews in index.html work without JavaScript. To personalize those previews, edit the title, description and Open Graph tags there before publishing.

## Publish only when ready

Nothing is uploaded by editing these files. Review the PDF, photos, JSON and Git history for private details first. Files and older commits can remain public even when no link points to them.

1. Check your current Git setup with `git status`, `git branch --show-current` and `git remote`. This folder already uses Git. For a fresh copy without Git, run `git init -b main` once.
2. On GitHub create an empty public repository called Portfolio when ready to share. Leave the generated README option unchecked. If a remote already exists, verify its destination before using it. Only add origin if it is missing.
3. Review and commit the files locally. Replace USERNAME in the remote URL with your GitHub username. These commands assume your branch is main. Substitute your actual branch if different.

```sh
git add index.html style.css script.js data.json README.md .gitignore assets
git diff --cached --stat
git diff --cached
git commit -m "Build personal portfolio"
git remote add origin https://github.com/USERNAME/Portfolio.git
git push -u origin main
```

The push uploads your commits. Use GitHub's normal sign-in flow. Never include tokens in URLs or project files.

4. In the GitHub repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select your branch and **/(root)**, then save. Check the deployment in Actions. Open the address shown by Pages, typically `https://USERNAME.github.io/Portfolio/`. Relative paths keep assets working under that folder. See [GitHub's publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
5. For later updates, edit locally, test, then run the following when ready. Stage any changed asset files individually too, before committing.

```sh
git add data.json
git diff --cached
git commit -m "Update portfolio content"
git push
```

Pages republishes changes pushed to the configured branch. Check the live page after deployment finishes.

## Troubleshooting

- **Portfolio unavailable** — Check the terminal folder, open /data.json on the local server, validate JSON and use Try again.
- **Port in use** — An existing preview may already be running. Otherwise choose 8001 and change the browser address to match.
- **Missing section** — Check the list spelling and required field. Use name for projects, certifications and achievements, position for experience, degree for education and category plus nonempty items for skills. Achievements also require verified to be true.
- **Missing picture or disabled résumé** — Check capitalization, folder, extension and whether the asset was included in the commit. A server must support HEAD requests and return the PDF content type.
- **Old content or 404 on Pages** — Check the publishing branch, root index.html, deployment status and repository path. Refresh the cache with Ctrl+Shift+R.
- **Before sharing** — Check narrow and wide screens, Tab and Escape, both themes, project filters, public links and the actual downloaded PDF.
