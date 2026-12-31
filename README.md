# Context Generator

Run `npm start` from this directory and open http://127.0.0.1:4173. The server listens on loopback. Set PORT to change the port. Keep the same address to retain browser history.

Requires Node 22.13+ (tested on 26), Python 3, the installed multi-model-imagegen skill under ~/.codex/skills and the sibling ../random-words project. This app uses its installed Rolldown, TypeScript generator, safety metadata and SQLite database. If those are missing, run npm ci and npm run preprocess in random-words first.

The starter round is included. Generate round submits one paid request per image. Google uses ~/.gemini_images_key or GEMINI_API_KEY. OpenAI uses ~/.openai_key or OPENAI_API_KEY. Keys stay on the server. Flash Lite is limited to 1K JPEG. Choose another model for other sizes. Click an image at its original aspect ratio for the model, prompt, settings and download. Retry repeats a failed request with the original model.

## Round image preferences

Open Settings → Round image content in the local or connected app. Mix styles draws from 18 techniques in six families. Each image gets a different family and subject category by default. The previous round’s specific styles, subjects and seed words are avoided when the available pool permits. The former default of surreal film photography migrates to Mix styles. Select that style again to keep it fixed.

Choose a specific style, mood or realism level, or leave them mixed. Select one or more subjects. A theme replaces the built-in scene idea for every image in the next rounds. Avoid adds exclusions to the prompt. These are creative directions for the image model, not guaranteed filters. Reset image preferences restores variety without changing size or provider. Save settings to apply changes to new rounds. Saved pictures and retries keep their original prompts.

Hover or focus an image to see its prompt. Tap or click to enlarge it, read its prompt and download it. The three new starter samples were generated via Google’s gemini-3.1-flash-lite-image model as 1K, 4:3 JPEGs. Exact prompts are in public/samples.js.

Local seed words come from the core and familiar noun pool. Hosted rounds use the bundled random-words vocabulary. The displayed list also includes verbs and adjectives and excludes the image seeds. Local refresh buttons use the settings of that round. Play sounds individual random sine tones separated by silence.

The latest 100 rounds and preferences live in browser local storage. Generated images remain under output/multi-model-imagegen until removed manually. Deleting files breaks their history links.

Run npm test for generator checks. With the server running on the default port, node smoke.mjs tests the UI using the sibling project's Playwright and a stub image response. LIVE=1 node smoke.mjs makes one paid Google image request.

Each round also has a single open curve, a path for moving attention while keeping still, and a metronome in 3/4 or 4/4. Each new round picks one of five equally likely ranges (20–49, 50–79, 80–119, 120–179 or 180–240 BPM), then picks a whole-number tempo within that range. The tempo stays fixed for the round. The sound is chosen per round from four variations on wood and mechanical clicks. Beat one is louder and higher, with a secondary accent on beat three in 4/4. Switching rounds stops playback. Older rounds gain the new content on first load.

Line art uses one open stroke of 3–6 curved segments. Start at the orange dot. Click to enlarge.

## Mental dashboard

Open /#dashboard for an independent three-window visualization generator. The built-in focus exercise works without an API call. Choose focus, planning, decision-making or recall and optionally enter a goal to generate a personalized aid. Opening a tab or browsing history is free. Generate dashboard makes one text request using the model selected in Settings, either gpt-6-luna (default) or gemini-4-hydrogen. The server uses the same provider credential locations as image generation. The task brief and optional goal go to the chosen text model. Answers entered under the windows and the outcome stay in browser storage. Earlier dashboards remain in History. The latest 100 dashboards are stored separately from rounds in the browser. Dashboard requests are stubbed in the browser test.

Dashboard images are optional. Generate 3 window images sends one image request per description using the selected model and format. New dashboards use a simple instructional style in place of the Round style. The image provider receives generated descriptions which may reflect your goal. Generate wide image sends one request for a continuous panorama, using 16:9 at the selected Google resolution or 1792×1008 for OpenAI. Both actions use the dashboard text independently. Neither triggers text generation. Click an image for the prompt, settings and download link. Retry a failed image individually using the current settings. Successful replacements update the dashboard history entry while older files remain on disk.

## GitHub Pages and pushes

The Pages workflow publishes only public/ on pushes to main. It needs Pages enabled with GitHub Actions as the build source. The browser edition shuffles the sample pictures, uses a vocabulary drawn from random-words and provides four built-in dashboard exercises. It keeps answers in browser storage. Paid generation can be enabled with the optional Worker described below. GitHub Pages cannot run the local Node server or Python image skill. Keep all provider credentials outside the repository.

This working copy uses a post-commit hook to push each new branch commit to the matching branch on origin. To opt into the same behavior in a new clone, run `git config --local core.hooksPath .githooks`. If a push fails, the local commit remains available for a normal git push.

Run `node pages-smoke.mjs` for a browser test at the project URL with local files substituted, or `LIVE_PAGES=1 node pages-smoke.mjs` to test the deployed site.

## Local network

Run `npm start` and open Settings at http://127.0.0.1:4173/ on the host. Under Local network, copy the pairing link to a trusted device, or open the displayed LAN address there and enter the six-digit code. Each code works once for up to ten minutes. Reopen Settings to pair another device. Each browser stores its own history. Paired devices can spend the host's API credits. Restarting the server invalidates all sessions.

Use only on trusted networks. LAN traffic uses plain HTTP. The server binds to loopback and one private IPv4 address on a local network interface. Access is limited to its subnet. If the network address changes, restart the app and check Settings again. Use `LAN_INTERFACE=en1 npm start` to select an interface or `LAN=0 npm start` for loopback only. Run `node lan-smoke.mjs` to test pairing on the default port. This test consumes the active pairing code.

## Private generation through Cloudflare Workers

The Pages edition works without a Worker. To use paid generation from Pages, the owner can deploy the API separately. The Worker handles AI requests only. Word draws use the browser vocabulary. No provider credentials are used by GitHub Actions.

1. Use Node 22.13+ and run `npm ci`, then `npx wrangler login` in your own Cloudflare account. Check the account with `npx wrangler whoami`. Review the Worker name and allowed Pages origin in wrangler.jsonc before deploying.
2. Run `npm run worker:check` for a dry run with dummy values. Run `npm run worker:deploy` to deploy and set the OpenAI and Google Worker secrets from the same key files or environment variables as the local app. The script creates a private app code at ~/.context-generator-access and reuses it on future deployments. A workers.dev subdomain must be enabled in the account.
3. On Pages, open Settings → Private Worker, enter the deployed HTTPS URL and paste the app code. On macOS, copy the code with `pbcopy < ~/.context-generator-access`. Only enter it on the trusted app with your own Worker address. Never paste a provider key into the site.
4. Connect, then use the normal image and dashboard settings. Reload or disconnect to clear the in-memory code. The browser remembers the URL. Generated JPEGs live in the browser Cache API, separate from history. Clearing site data, browser eviction or switching devices can remove access. Download images you want to keep.

The code grants use of both providers at the owner's expense. Keep it private. To revoke it, move the local code file to a secure location and redeploy with a newly generated code. The Worker limits generation requests to 24 per minute per Cloudflare location. Set provider-side spending controls as well. Anyone controlling scripts on the Pages origin can potentially access an active session. This is a personal gateway, not a multi-user authentication system.

Run `node --test worker/api.test.mjs` without live credentials. The Pages smoke test intercepts the example Worker domain to test the connected mode without charges.

## Phone and iPad access

Use the [private app](https://context-generator-api.context-generator.workers.dev/) in a passkey-capable browser. On first use, open your private setup link and choose **Create passkey**. Confirm with your device lock. Bookmark the plain app URL for future visits. The public Pages app also links to this site in Settings.

Each invitation allows one registration within 24 hours. Keep it private. The link fragment is removed on opening. If setup is interrupted, reopen the original link. Passkeys may sync through your password manager. Browser sessions last up to 30 days. Settings → Sign out ends the current session. Browser data such as answers, generated images, and history remains on that device and is separate from GitHub Pages.

The owner can run `node worker/device.mjs invite Phone` or `node worker/device.mjs invite iPad` from the authorized host. Treat the output as a temporary password. Run `node worker/device.mjs revoke Phone` or `node worker/device.mjs revoke iPad` to revoke every passkey, unused invitation and active session registered under that label, including synced copies. Use the label used at enrollment. Rotating the Pages code alone does not revoke passkeys.

The Worker serves the private site from public/ on its own HTTPS origin. It verifies WebAuthn responses with SimpleWebAuthn. A SQLite-backed Durable Object holds the public credentials, pending challenges and hashed invitation and session identifiers. Deploy changes to this site separately with Wrangler. `node passkey-smoke.mjs` runs against the deployed Worker using temporary virtual authenticators and revokes the Test label afterward.
