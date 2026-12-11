# Prathamesh Nehete portfolio

A single-page React portfolio with Vite, Tailwind CSS, GSAP, Motion and Lenis.

Technology marks come from Simple Icons and Devicon. Brand marks belong to their respective owners.

## Run locally

Use Node.js 22 or newer.

```bash
npm install
npm run dev
```

Use `npm run build` to generate `dist/` and `npm run preview` to serve that output locally.

## Update the portfolio

Edit `src/data.js` to update your biography, education, interests, goals and social profiles. Internship details live in `src/experience.js`. Orbital skills, speeds and rotation directions are defined in `src/orbitalData.js` and the motion controls are in `src/Skills.jsx`. The page title and social descriptions live in `index.html`.

| Content | Configuration |
| --- | --- |
| Hero image | Set `person.heroImage` to change the generated hero artwork. |
| Projects | Add an entry to `projects` with a unique `id`, `name`, `category`, `description`, `stack`, `repository`, `status` and optional `demo`. Set `cover` to an image object for the project thumbnail. Add confirmed functionality under `features` and intended work under `planned`. |
| Case studies | Set `problem`, `objectives` (array), `solution`, `process`, `architecture`, `implementation`, `challenges` and `lessons`. Add real images to the `screenshots` array. |
| ACIP | Edit the existing `acip` project entry. |
| Experience | Add an entry to `src/experience.js`. Use `projectId` to link a portfolio project. Optional `logo` and `certificate` fields accept image objects. For PDF certificates use `certificate: { src, type: 'pdf' }`; add `download` and `verify` when available. |
| Credentials | Add an entry in `src/certificates.js` with `id`, `title`, `issuer`, `category`, and the issue `date` in YYYY-MM-DD format. Add files under `public/certificates/<category>/` named `<id>.pdf`, `<id>.webp`, and `<id>-thumb.webp`. Optional fields include `description`, `credentialId`, and `verify`. |
| Achievements | Add objects with `title` and `description` to `achievements`. |
| Photography | Add personal images to `photography` in the order you want them to appear. |
| Resume | Place your PDF in `public/documents/` and set `person.resume` to its site path, such as `/documents/resume.pdf`. |

Store image files under `public/images/`. An image object looks like this:

```js
{
  src: '/images/personal/portrait.webp',
  alt: 'Prathamesh Nehete',
  width: 960,
  height: 1200,
  // Optional responsive variants and gallery caption.
  srcSet: '/images/personal/portrait-small.webp 480w, /images/personal/portrait.webp 960w',
  sizes: '(max-width: 660px) 90vw, 42vw',
  caption: 'Pune, India',
}
```

Supply real image dimensions when available. The project tabs use the first image in `screenshots` as the main preview and display thumbnail controls when there are multiple captures. Projects without screenshots display their conceptual `cover` as a labeled project cover. Use `tabCategory` for a shorter description in the tab.

## GitHub

Set `person.githubUser` in `src/data.js`. The homepage previews public repositories and links to the full explorer at `/github`. The explorer caches successful responses, honors rate-limit cooldowns and fetches directories, manifests and plain-text source on demand. Import links are drawn only when a relative JavaScript or TypeScript import resolves to one loaded file. The explorer uses public endpoints and needs no API token.

## Contact

Copy `.env.example` to `.env.local` and set `VITE_CONTACT_EMAIL` for a direct email link. To enable the form, set `VITE_CONTACT_ENDPOINT` to an active email service endpoint, such as a Formspree form URL. The form sends `name`, `email`, `subject`, `message` and an empty honeypot field named `website` as JSON. Configure server-side validation and spam filtering at the provider. The endpoint should accept requests from the deployed origin and return a success status only after accepting the message. All `VITE_` values are public.

## Deploy to Vercel

Import the repository, select the Vite preset, use `npm run build` and set `dist` as the output directory. Set `VITE_SITE_URL` to your public origin and optionally `VITE_SOCIAL_IMAGE` to a configured social preview image path. The build generates canonical metadata, a sitemap and robots directives for the configured origin. Add the contact settings if needed, redeploy and verify contact delivery with a real submission.
