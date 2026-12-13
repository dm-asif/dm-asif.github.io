# Md. Asif Hossain

A React and TypeScript portfolio for GitHub Pages. Vite builds the production site into `dist/`. The repository also contains the original CV, project logos, glass navigation and original day and night landscapes. Fonts and images load locally.

## Run on a Mac

Use Node.js 22.12 or newer and npm. In Terminal, open the extracted project directory and run

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To type-check and preview the production bundle, run

```sh
npm run build
npm run preview
```

## Edit

- Update biography, community roles, education, project links and social profiles in `src/App.tsx`.
- Edit layout, colors and typography in `src/styles.css`.
- Replace `public/assets/MD_Asif_Hossain_CV.pdf` to update both CV links. The supplied PDF predates the new AWS group role.
- The site retains the old hash links, including `#/activities` and `#/skills`.
- The standalone preview is a snapshot. Changes made to the project appear in the dev server and in subsequent production builds.

## Contact

Email links and the copy button work independently of EmailJS. The form uses the existing public EmailJS settings in the included .env.local file. Local previews may be subject to the EmailJS origin allowlist. Without those settings it opens an email draft with the form contents. A failed request leaves the form filled. The template accepts `from_name`, `from_email`, `subject`, `message` and `to_email`. Fix the recipient to dmasif.me@gmail.com in the service. Keep private API keys out of the browser bundle.

## Deployment

The included GitHub Pages workflow builds from the repository root on push to main or manual dispatch. To use it, keep the hidden .github folder and select GitHub Actions as the Pages source. Use repository secrets matching the three variable names to send through EmailJS from a GitHub Pages build. For another static host, deploy the contents of dist. The source archive itself does not change the online site.

## Artwork and controls

Use the moon or sun button to switch themes. The project screens contain illustrative data. The four landscape images are in public/assets. To regenerate them optionally run python landscape.py with NumPy, SciPy and Pillow installed. This is independent of the normal build.

## Credits

The original Liquid Glass script and MIT license are in public. Manrope and Inter use the SIL Open Font License. Font Awesome Free brand icons use CC BY 4.0. Lucide icons use the ISC license. Corresponding license files are in notices.
