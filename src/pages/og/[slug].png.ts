import type { APIRoute } from 'astro';
import { getArticles, type Article } from '../../lib/articles';
import { renderOgImage } from '../../lib/og';
import { CATEGORIES, SITE } from '../../site';

export async function getStaticPaths() {
  const articles = await getArticles();
  return [
    { params: { slug: 'default' }, props: { article: undefined } },
    ...articles.map((article) => ({ params: { slug: article.id }, props: { article } })),
  ];
}

export const GET: APIRoute<{ article?: Article }> = ({ props }) => {
  const a = props.article;
  const png = renderOgImage(
    a
      ? { title: a.data.title, kicker: CATEGORIES[a.data.category], footer: 'सवाल जनता के, सबूत के साथ' }
      : { title: SITE.description, footer: 'सवाल जनता के, सबूत के साथ' },
  );
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
