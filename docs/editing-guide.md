# Editing the website (for Dan, Ashir, and the team)

The site has a built-in editor at **/admin**. You edit in simple forms. No code needed.
Nothing goes live until Dan approves it.

- Editor (preview site): https://ibuy585.danbme.workers.dev/admin/
- After launch: https://ibuy585.com/admin/

## What you can edit

| Section | What it is |
|---|---|
| Blog posts & guides | Articles at their own URLs, plus the Home Selling Guide pages |
| City pages | "We buy houses in [City], FL" pages under /locations/ |
| Seller situation pages | Inherited house, foreclosure, divorce, and the rest under /situations/ |
| Case studies | Real, closed deals shared with the seller's permission. Use the checklist at the bottom; a case study can't go live until it's complete |

Company facts (phone number, deal count, offer terms, service area) are **not** in the editor on purpose.
Ask Dan or Claude to change those, so every page updates at once.

## First-time sign-in (one time per person, about 3 minutes)

1. You need a GitHub account with access to the `danbme-agents/ibuy585` repository.
   Dan adds people under GitHub → the repository → **Settings → Collaborators → Add people**.
2. Open the editor and click **Sign In Using Access Token**.
3. The editor shows a link to GitHub's token page with the right permissions pre-selected. If you make one yourself:
   - GitHub → your photo → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**
   - **Repository access:** Only select repositories → `danbme-agents/ibuy585`
   - **Permissions:** Contents = Read and write, Pull requests = Read and write
   - **Expiration:** up to 1 year
4. Copy the token, paste it into the editor, and sign in. Your browser remembers it.

Treat the token like a password. Don't share it or paste it into chats or emails.

(Ignore the "Sign In with GitHub" button for now. It needs a one-time setup we haven't done yet.)

## Making a change

1. Choose a section (for example **Blog posts & guides**) and open an entry, or click **New**.
2. Edit the fields. Each field has a short hint about what belongs there.
3. Click **Save**. This saves a **draft**. The live site does not change.
4. Move the draft to **In Review** when it's ready for Dan.
5. Cloudflare builds a private preview of the change (usually 2–3 minutes). The editor's preview link opens it.
6. **Dan** checks the preview and clicks **Publish**. The live site updates within a few minutes.

If a draft breaks one of the site's quality rules, the preview build fails and nothing is published.
The build log in Cloudflare says why, for example a banned phrase or a city page too similar to another.

## Content rules (short version; full rules in docs/content-rules.md)

- Never invent facts, numbers, reviews, or case studies.
- No "guaranteed", "top dollar", "highest price", "best price", or ratings we can't prove.
- New York legal or financial information needs a source and Dan's approval.
- Never change the **URL path** of an existing article. That would lose its Google ranking.
- City pages must be genuinely local. Don't copy another city page and swap the name.
- Photos: only real photos you have permission to use. Upload them with the image button in the editor.

## For Dan: publishing settings to check once in Cloudflare

Workers & Pages → **ibuy585** → Settings → **Build**: make sure **builds for non-production branches**
are enabled, so each draft gets a preview link.
