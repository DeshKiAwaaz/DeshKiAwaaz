import rss from '@astrojs/rss';
import { getArticles } from '../lib/articles';
import { SITE } from '../site';

export async function GET(context) {
  const articles = await getArticles();
  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site,
    customData: '<language>hi</language>',
    items: articles.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      pubDate: a.data.published,
      link: `/${a.id}/`,
      author: a.data.author,
    })),
  });
}
