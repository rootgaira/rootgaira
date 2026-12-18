# rootgaira animated GitHub profile

## Local build

1. Install Node.js 22 or newer.
2. Run `npm install` (the exact direct dependency versions are pinned in `package.json`).
3. Add your GitHub token to the environment as `GITHUB_TOKEN`.
4. Run `npm run fetch` and then `npm run render`.
5. Open `preview.html` to inspect both palettes. Copy the repository contents to your GitHub repository when ready.

Without `GITHUB_TOKEN`, the fetch command exits successfully and the renderer uses clearly labelled sample metrics. The GitHub Actions workflow uses the repository's built-in `GITHUB_TOKEN` and refreshes the generated cards daily, on demand, and when files under `profile/` change (excluding generated card/data folders).

## Edit only `profile/config.json`

Replace the four project URLs and the Instagram, LinkedIn and email URLs with your actual destinations. The project descriptions and commit-style bio lines are starter copy; edit them there. Keep project URLs blank until you have the exact repository URL: blank project/link destinations fall back to your GitHub profile rather than inventing a repo or account.

## Font note

The renderer embeds a per-card base64 font subset when `subset-font` is installed. Place `JetBrainsMono-Regular.ttf` at `profile/assets/JetBrainsMono-Regular.ttf` to use the exact JetBrains Mono face. The build environment used to create this initial preview had no network access and no JetBrains Mono font installed, so its preview embeds the local DejaVu Sans Mono fallback. The renderer automatically prefers the JetBrains file when present.
