import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import matter from 'gray-matter';
import { marked } from 'marked';

export async function loadPosts() {
  const posts = [];
  for (const id of (await readdir('content/journal')).sort()) {
    for (const lang of ['en', 'ru']) {
      const { data, content } = matter(await readFile(`content/journal/${id}/${lang}.md`, 'utf8'));
      if (data.id !== id || data.lang !== lang || !data.title || !data.description || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
        throw new Error(`Invalid article metadata: ${id}/${lang}`);
      }
      const text = content.trim();
      const words = text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
      posts.push({ ...data, minutes: Math.max(1, Math.ceil(words / 200)), html: marked.parse(text) });
    }
  }
  for (const post of posts) {
    const translation = posts.find(other => other.id === post.id && other.lang !== post.lang);
    if (!translation || translation.date !== post.date) throw new Error(`Missing or inconsistent translation: ${post.id}`);
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

export async function prepareContent() {
  const posts = await loadPosts();
  await mkdir('src/generated', { recursive: true });
  await writeFile('src/generated/posts.json', JSON.stringify(posts));
  return posts;
}
