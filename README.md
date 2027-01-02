# Hyper Tutor landing page

The public page at [hypertutor.com.ng](https://hypertutor.com.ng). The app is in a separate repository.

Made with React, TypeScript, Vite and Tailwind CSS. The finished page is plain HTML with a little JavaScript.

```bash
npm ci
npm run dev      # work on it
npm run build    # check it and build dist/
```

Almost all the words are in `src/landing/content.ts`. Keep the plans and prices there in step with `supabase/functions/_shared/plans.js` in the app.

**Only claim what the app does today.** No invented numbers, reviews, schools or partners. Real quotes need the person's written permission.

Every pull request is built. A change that reaches `master` is published to Hostinger by `.github/workflows/publish.yml`.
