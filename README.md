# Tiltally — the daily balancing game

This is the ready-to-upload website package. `index.html` is already at the top level. Keep every game file together; uploading only index.html is not enough.

## Put it on GitHub

1. Create a new **public** GitHub repository named `tiltally`. Select **Add a README file** so the `main` branch exists.
2. Extract the ZIP and open the extracted folder.
3. In the repository, choose **Add file → Upload files**.
4. Upload the **contents** of the extracted folder, including the small `setup` folder. Do not upload the ZIP itself, and do not put the whole extracted parent folder inside the repository.
5. Commit the upload to `main`. Check that `index.html`, `app.js`, `style.css`, `about.html` and `privacy.html` appear directly in the repository's first file list.
6. Open **Settings → Pages**. Set **Source: Deploy from a branch**, **Branch: main**, **Folder: /(root)**, then **Save**.
7. Wait for the Pages deployment to complete. Open the website address shown in **Settings → Pages**. Later uploads to main update the website.

This flat package uses branch publishing. It does not require a custom Actions workflow, npm, or a build step. The optional `.nojekyll` file tells Pages to serve the ready-made static files. If your file picker hides it, the ordinary HTML, CSS and JavaScript files can also pass through the default Pages build.

## Finish the public address

The game runs before you buy a domain. No custom domain or GitHub username is assumed in this package. Share the new repository link or published website address with ChatGPT to finish the canonical links and sitemap for that exact address.

If you use Node locally, you can do that yourself from this folder:

```sh
node setup/configure-url.mjs 'https://YOUR-USERNAME.github.io/tiltally/' --directory .
```

Replace the example with the actual URL shown by GitHub Pages. Then upload the changed HTML files, robots.txt and generated sitemap.xml. The script adds absolute social-image URLs, canonical links and sitemap entries. The game itself needs no Node installation.

After you have registered your chosen domain, configure it in **Settings → Pages → Custom domain**, follow GitHub's DNS instructions, and enable HTTPS when available. Re-run the same URL setup using the new domain and upload the changed files. Do not add a CNAME for a domain you do not own.

## What is included

- The complete daily game, illustrations, sound effects and animations.
- Three shared daily rounds, with up to three weighings each; no free practice mode.
- Browser-saved progress, completion streaks and spoiler-free result sharing.
- Tiltally branding, favicon, Apple touch icon and social sharing image.
- About and Privacy pages, crawler rules, and an optional public-URL setup script.

A new daily arrives at midnight Melbourne time. The weights are fixed illustrative game-reference values. Progress stays with the current browser and website address; preview saves do not transfer automatically to a new GitHub or custom-domain address.

## Local preview

The game uses JavaScript modules, so do not test it by double-clicking index.html. Serve this folder over HTTP, for example:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Official setup references

- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Daily scores

Deploy `puzzle-scores.js` and `puzzle-scores.css` beside the updated `index.html`. Keep all existing assets. The URL of the shared score service is the script’s `data-server` attribute. Use the canonical domain or its www alias. The service rejects other origins. Gameplay, local saves and result copying remain usable offline after the page has loaded.

The standings count the first completed daily per browser. Practice stays separate. The leaderboard sums correct items from Monday through Sunday, with tied totals sharing a rank. The game’s usual reset time applies. Players can set a public display name from Rankings or a completed daily. Names are per game and browser. Choosing a name does not create an account, reserve a handle or change existing scores. The browser carries that choice into each new week. Generated nicknames change each week. No individual guesses go to the score service.
