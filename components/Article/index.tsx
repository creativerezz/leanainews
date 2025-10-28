import { formatRichText } from '@/libs/utils';
import { type Article } from '@/libs/microcms';
import PublishedDate from '../Date';
import styles from './index.module.css';
import TagList from '../TagList';

type Props = {
  data: Article;
};

export default function Article({ data }: Props) {
  return (
    <main className={styles.main}>
      <article itemScope itemType="https://schema.org/Article">
        <header>
          <h1 className={styles.title} itemProp="headline">
            {data.title}
          </h1>
          <TagList tags={data.tags} />
          <p className={styles.description} itemProp="description">
            {data.description}
          </p>
          <div className={styles.meta}>
            {data.writer && (
              <div className={styles.writer} itemProp="author" itemScope itemType="https://schema.org/Person">
                <picture>
                  <source
                    type="image/webp"
                    srcSet={`${data.writer?.image?.url}?fm=webp&fit=crop&w=48&h=48 1x, ${data.writer?.image?.url}?fm=webp&fit=crop&w=48&h=48&dpr=2 2x`}
                  />
                  <img
                    src={data.writer?.image?.url}
                    alt={`${data.writer?.name}'s profile picture`}
                    className={styles.writerIcon}
                    width={data.writer?.image?.width}
                    height={data.writer?.image?.height}
                    loading="eager"
                  />
                </picture>
                <span className={styles.writerName} itemProp="name">
                  {data.writer?.name}
                </span>
              </div>
            )}
            <PublishedDate date={data.publishedAt || data.createdAt} />
          </div>
        </header>
        {data.thumbnail?.url && (
          <figure>
            <picture>
              <source
                type="image/webp"
                media="(max-width: 640px)"
                srcSet={`${data.thumbnail?.url}?fm=webp&w=414 1x, ${data.thumbnail?.url}?fm=webp&w=414&dpr=2 2x`}
              />
              <source
                type="image/webp"
                srcSet={`${data.thumbnail?.url}?fm=webp&fit=crop&w=960&h=504 1x, ${data.thumbnail?.url}?fm=webp&fit=crop&w=960&h=504&dpr=2 2x`}
              />
              <img
                src={data.thumbnail?.url}
                alt={`Featured image for ${data.title}`}
                className={styles.thumbnail}
                width={data.thumbnail?.width}
                height={data.thumbnail?.height}
                itemProp="image"
                loading="eager"
              />
            </picture>
          </figure>
        )}
        <div
          className={styles.content}
          itemProp="articleBody"
          dangerouslySetInnerHTML={{
            __html: `${formatRichText(data.content)}`,
          }}
        />
      </article>
    </main>
  );
}
