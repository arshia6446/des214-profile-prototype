# LinkedIn Profile Walkthrough

This unofficial LinkedIn profile walkthrough is a DES214 UX prototype by Arshia and Hoda. Select **Start demo** to enter Maya Rivera’s home feed immediately after a simulated sign-up. The guide and profile edits are stored in the current browser. **Replay guide** on the profile starts the seven steps again while preserving saved edits.

## Preview locally

From the repository root, run `python -m http.server 8000` (or `py -m http.server 8000` on Windows). Open http://localhost:8000 in a browser. The project has no build or install step. To reset the demo completely, clear the site’s local storage or use a fresh private browser session.

The `steps` array at the top of `app.js` contains the step order, target IDs, guide copy, and mascot pose references. The four mascot PNGs, trimmed to their visible artwork, are in `assets/`.

## Publish on GitHub Pages

1. Push the source files to a GitHub repository with `index.html` at the root of the `main` branch.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/ (root)**, then choose **Save**.
4. When deployment is complete, use the site URL shown under **Settings → Pages**. For a project repository it typically looks like `https://YOUR-ACCOUNT.github.io/YOUR-REPOSITORY/`.
