# Learn — Sarthak Parikh (`learn.sarthakparikh.com`)

Cybersecurity Learning Management System (LMS) and Content Management Portal on branch `learn-sarthakparikh`, designed for hosting on **AWS Amplify** in the same Editorial Obsidian WCAG 2.1 AA design system as `sarthakparikh.com`.

## Features

- **Structured Cybersecurity Curriculum (`/`)**: Ordered learning tracks combining **YouTube video lessons** and **written technical blog guides**, complete with search, format/track filtering, and local learner progress tracking.
- **Lesson Studio (`/lesson/:lessonId`)**: Privacy-enhanced `16:9` YouTube player (accepts `watch?v=`, `youtu.be/`, `shorts/`, `embed/`, or raw IDs), Markdown show notes & technical blog renderer with copyable SPL/KQL/Terraform/Python code blocks, key takeaways, resources, and track syllabus navigation.
- **Management Portal (`/manage`)**:
  - Create, edit, duplicate, publish/draft, delete, and **arrange/reorder** lessons and learning tracks.
  - Built-in YouTube link validator with live video preview and Markdown composer with formatting toolbar & live preview.
  - **Publish to AWS Amplify**: Export `lmsCatalog.json` or commit directly to `src/data/lmsCatalog.json` on branch `learn-sarthakparikh` via GitHub Fine-Grained Token so AWS Amplify auto-deploys live updates.

## AWS Amplify Deployment (`learn.sarthakparikh.com`)

1. Connect branch `learn-sarthakparikh` in AWS Amplify Hosting (`amplify.yml` is included).
2. Attach custom subdomain `learn.sarthakparikh.com` to this branch.
3. Add SPA rewrite rule in Amplify Console → **Rewrites and redirects**:
   - **Source address**: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|docx)$)([^.]+$)/>`
   - **Target address**: `/index.html`
   - **Type**: `200 (Rewrite)`

## Local Development

```bash
npm install
npm run dev
```
