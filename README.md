# Brian Matthew Yee: portfolio

A single page linking three live AI systems, each built the way I'd ship it to a customer:

- **Flow enterprise rollout**: a dictation vocabulary that Claude drafts from a hospital
  department's documents and improves from a speech model's failures, measured on held-out
  sentences; plus SCIM provisioning and an adoption dashboard.
- **Notetaker context bridge**: Claude turns a meeting transcript into Jira tasks and CRM
  notes, checked against what was said and approved by an attendee before anything is written.
- **Voice support agent**: a phone agent that answers from a retailer's documents and acts on
  its systems, with the safety rules enforced in code.

Next.js 15. The waveform is a small canvas animation (`app/components/Signal.tsx`) that
changes shape with the project in view and holds still when reduced motion is on. Personal
details and project copy live in `app/site.ts`.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```
