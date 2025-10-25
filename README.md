# Simple Blog with MDX

![](public/cover.png)

This is a simple blog template built with Next.js and MDX.

This blog uses local MDX files for content management instead of a headless CMS, making it completely free and easy to manage with version control.

This template supports the following blog content:

- Blog posts (MDX files)
- Writers
- Tags

## Features

- **MDX-based content** - Write blog posts in Markdown/MDX
- **Git-based workflow** - Version control your content
- **No external dependencies** - No CMS API required
- **Fast and simple** - All content is local

## Content Structure

All content is stored in the `/content` directory:

```
content/
├── blogs/          # Blog post MDX files
├── tags/           # Tag markdown files
└── writers/        # Writer markdown files
```

### Creating Blog Posts

Create a new `.mdx` file in `content/blogs/`:

```mdx
---
title: Your Post Title
description: A brief description of your post
tags:
  - nextjs
  - react
writer: john-doe
thumbnail: /images/blog/cover.jpg
publishedAt: 2024-01-15T10:00:00.000Z
---

# Your Post Title

Your blog content goes here in Markdown/MDX format...
```

### Creating Tags

Create a new `.md` file in `content/tags/`:

```md
---
name: Next.js
---
```

The filename (without extension) becomes the tag ID.

### Creating Writers

Create a new `.md` file in `content/writers/`:

```md
---
name: John Doe
profile: Full-stack developer and technical writer
image: /images/writers/john-doe.jpg
---
```

The filename (without extension) becomes the writer ID.

## Running Locally

This application requires Bun or Node.js version 22 or higher.

### Install dependencies

```bash
bun install
# or
npm install
```

### Run the development server

```bash
bun run dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser!

## Deploy to Vercel

1. [Import your repository](https://vercel.com/docs/getting-started-with-vercel/import) from GitHub, GitLab, or Bitbucket.
2. Click Deploy!

No environment variables required - everything runs from local files.

---

## Content Management

All content is managed through MDX/Markdown files in the `/content` directory. Simply:

1. Create/edit files in the appropriate directory
2. Commit to Git
3. Deploy

Your content is version-controlled alongside your code!
