# CareerTrack — Job Application Tracker

A free, open-source, single-page job application tracker that runs entirely in your browser. No backend, no account, no data leaves your machine.

![CareerTrack](https://img.shields.io/badge/status-active-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue) ![No Backend](https://img.shields.io/badge/backend-none-lightgrey)

## Why this exists

Job hunting means juggling dozens of applications across LinkedIn, company portals, referrals and recruiters. Spreadsheets get messy, notes get lost, and follow-ups slip through the cracks. CareerTrack gives you a clean, visual dashboard to track every application from "Applied" to "Offer" — and it works offline.

## Features

- **Dashboard** — total applications, active pipeline, interviews, offers, response rate, avg. days to response
- **Applications table** — search, filter by status/source, sort, edit, delete
- **Kanban pipeline** — drag-and-drop cards across Applied → Screening → Interview → Offer → Rejected → Withdrawn
- **Follow-up calendar** — overdue highlighting, sorted by date
- **Insights** — applications by month, status distribution, source effectiveness, time-to-response
- **Import / Export CSV** — portable data, no lock-in
- **Demo data** — ships with 8 sample applications so you can explore immediately
- **100% client-side** — data stored in `localStorage`; nothing is sent anywhere

## Quick start

```bash
git clone https://github.com/<your-username>/careertrack.git
cd careertrack
# Just open index.html in your browser — no build step, no dependencies
open index.html
```

Or host it for free on GitHub Pages / Netlify / Vercel.

## Tech stack

- Vanilla HTML, CSS, JavaScript (no frameworks, no build tools)
- `localStorage` for persistence
- Zero dependencies

## Contributing

PRs welcome. Ideas: dark/light theme toggle, email reminders, resume-version analytics, multi-language support.

## License

MIT — see [LICENSE](LICENSE).