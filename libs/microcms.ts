import fs from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { notFound } from 'next/navigation';

// Keep the same type structure for compatibility
export type MicroCMSImage = {
  url: string;
  height?: number;
  width?: number;
};

export type MicroCMSDate = {
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  revisedAt?: string;
};

export type MicroCMSContentId = {
  id: string;
};

export type MicroCMSQueries = {
  limit?: number;
  offset?: number;
  orders?: string;
  q?: string;
  fields?: string[];
  ids?: string[];
  filters?: string;
  draftKey?: string;
  depth?: number;
};

export type Tag = {
  name: string;
} & MicroCMSContentId &
  MicroCMSDate;

export type Writer = {
  name: string;
  profile: string;
  image?: MicroCMSImage;
} & MicroCMSContentId &
  MicroCMSDate;

export type Blog = {
  title: string;
  description: string;
  content: string;
  thumbnail?: MicroCMSImage;
  tags?: Tag[];
  writer?: Writer;
};

export type Article = Blog & MicroCMSContentId & MicroCMSDate;

// Helper function to get content directory
const CONTENT_DIR = path.join(process.cwd(), 'content');
const BLOGS_DIR = path.join(CONTENT_DIR, 'blogs');
const TAGS_DIR = path.join(CONTENT_DIR, 'tags');
const WRITERS_DIR = path.join(CONTENT_DIR, 'writers');

// Helper to generate slug from filename
function getSlugFromFilename(filename: string): string {
  return filename.replace(/\.mdx?$/, '');
}

// Helper to read and parse MDX file
async function readMdxFile<T>(filePath: string): Promise<{ data: T; content: string; slug: string }> {
  try {
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const { data, content } = matter(fileContent);
    const slug = getSlugFromFilename(path.basename(filePath));
    return { data: data as T, content, slug };
  } catch (error) {
    throw error;
  }
}

// Helper to get file stats for dates
async function getFileDates(filePath: string): Promise<MicroCMSDate> {
  const stats = await fs.stat(filePath);
  return {
    createdAt: stats.birthtime.toISOString(),
    updatedAt: stats.mtime.toISOString(),
    publishedAt: stats.birthtime.toISOString(),
    revisedAt: stats.mtime.toISOString(),
  };
}

// Helper to convert markdown to HTML
async function markdownToHtml(markdown: string): Promise<string> {
  return marked(markdown);
}

// Get all tags
async function getAllTags(): Promise<Tag[]> {
  try {
    const files = await fs.readdir(TAGS_DIR);
    const tags: Tag[] = [];

    for (const file of files) {
      if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;

      const filePath = path.join(TAGS_DIR, file);
      const { data, slug } = await readMdxFile<{ name: string }>(filePath);
      const dates = await getFileDates(filePath);

      tags.push({
        id: slug,
        name: data.name,
        ...dates,
      });
    }

    return tags;
  } catch (error) {
    return [];
  }
}

// Get all writers
async function getAllWriters(): Promise<Writer[]> {
  try {
    const files = await fs.readdir(WRITERS_DIR);
    const writers: Writer[] = [];

    for (const file of files) {
      if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;

      const filePath = path.join(WRITERS_DIR, file);
      const { data, slug } = await readMdxFile<{ name: string; profile: string; image?: string }>(filePath);
      const dates = await getFileDates(filePath);

      writers.push({
        id: slug,
        name: data.name,
        profile: data.profile,
        image: data.image ? { url: data.image } : undefined,
        ...dates,
      });
    }

    return writers;
  } catch (error) {
    return [];
  }
}

// Get tag by ID
export const getTag = async (contentId: string): Promise<Tag> => {
  try {
    const allTags = await getAllTags();
    const tag = allTags.find((t) => t.id === contentId);

    if (!tag) {
      notFound();
    }

    return tag;
  } catch (error) {
    notFound();
  }
};

// Get tag list
export const getTagList = async (queries?: MicroCMSQueries) => {
  const tags = await getAllTags();
  const limit = queries?.limit || tags.length;
  const offset = queries?.offset || 0;

  return {
    contents: tags.slice(offset, offset + limit),
    totalCount: tags.length,
    limit,
    offset,
  };
};

// Get blog list
export const getList = async (queries?: MicroCMSQueries) => {
  try {
    const files = await fs.readdir(BLOGS_DIR);
    const allTags = await getAllTags();
    const allWriters = await getAllWriters();
    const articles: Article[] = [];

    for (const file of files) {
      if (!file.endsWith('.md') && !file.endsWith('.mdx')) continue;

      const filePath = path.join(BLOGS_DIR, file);
      const { data, content, slug } = await readMdxFile<{
        title: string;
        description: string;
        thumbnail?: string;
        tags?: string[];
        writer?: string;
        publishedAt?: string;
      }>(filePath);

      const fileDates = await getFileDates(filePath);

      // Override dates with frontmatter if provided
      const dates: MicroCMSDate = {
        ...fileDates,
        publishedAt: data.publishedAt || fileDates.publishedAt,
      };

      // Resolve tags
      const tags = data.tags
        ? allTags.filter((tag) => data.tags?.includes(tag.id))
        : undefined;

      // Resolve writer
      const writer = data.writer
        ? allWriters.find((w) => w.id === data.writer)
        : undefined;

      // Convert markdown content to HTML
      const htmlContent = await markdownToHtml(content);

      articles.push({
        id: slug,
        title: data.title,
        description: data.description,
        content: htmlContent,
        thumbnail: data.thumbnail ? { url: data.thumbnail } : undefined,
        tags,
        writer,
        ...dates,
      });
    }

    // Sort by publishedAt date (newest first)
    articles.sort((a, b) => {
      const dateA = new Date(a.publishedAt || a.createdAt);
      const dateB = new Date(b.publishedAt || b.createdAt);
      return dateB.getTime() - dateA.getTime();
    });

    // Apply search filter if provided
    let filteredArticles = articles;
    if (queries?.q) {
      const searchQuery = queries.q.toLowerCase();
      filteredArticles = articles.filter(
        (article) =>
          article.title.toLowerCase().includes(searchQuery) ||
          article.description.toLowerCase().includes(searchQuery) ||
          article.content.toLowerCase().includes(searchQuery)
      );
    }

    // Apply filters if provided (basic tag filtering)
    if (queries?.filters) {
      // Simple tag filtering: filters like "tags[contains]tagId"
      const tagFilterMatch = queries.filters.match(/tags\[contains\](\w+)/);
      if (tagFilterMatch) {
        const tagId = tagFilterMatch[1];
        filteredArticles = filteredArticles.filter((article) =>
          article.tags?.some((tag) => tag.id === tagId)
        );
      }
    }

    const limit = queries?.limit || filteredArticles.length;
    const offset = queries?.offset || 0;

    return {
      contents: filteredArticles.slice(offset, offset + limit),
      totalCount: filteredArticles.length,
      limit,
      offset,
    };
  } catch (error) {
    console.error('Error reading blog files:', error);
    return {
      contents: [],
      totalCount: 0,
      limit: queries?.limit || 0,
      offset: queries?.offset || 0,
    };
  }
};

// Get blog detail
export const getDetail = async (contentId: string, queries?: MicroCMSQueries): Promise<Article> => {
  try {
    const allTags = await getAllTags();
    const allWriters = await getAllWriters();

    // Try with .mdx extension first, then .md
    let filePath = path.join(BLOGS_DIR, `${contentId}.mdx`);
    let fileExists = true;

    try {
      await fs.access(filePath);
    } catch {
      filePath = path.join(BLOGS_DIR, `${contentId}.md`);
      try {
        await fs.access(filePath);
      } catch {
        fileExists = false;
      }
    }

    if (!fileExists) {
      notFound();
    }

    const { data, content, slug } = await readMdxFile<{
      title: string;
      description: string;
      thumbnail?: string;
      tags?: string[];
      writer?: string;
      publishedAt?: string;
    }>(filePath);

    const fileDates = await getFileDates(filePath);

    const dates: MicroCMSDate = {
      ...fileDates,
      publishedAt: data.publishedAt || fileDates.publishedAt,
    };

    const tags = data.tags
      ? allTags.filter((tag) => data.tags?.includes(tag.id))
      : undefined;

    const writer = data.writer
      ? allWriters.find((w) => w.id === data.writer)
      : undefined;

    // Convert markdown content to HTML
    const htmlContent = await markdownToHtml(content);

    return {
      id: slug,
      title: data.title,
      description: data.description,
      content: htmlContent,
      thumbnail: data.thumbnail ? { url: data.thumbnail } : undefined,
      tags,
      writer,
      ...dates,
    };
  } catch (error) {
    console.error(`Error reading blog file ${contentId}:`, error);
    notFound();
  }
};
