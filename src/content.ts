import home from './content/home.json';
import settings from './content/settings.json';
import type { CaseEntry, CaseStudy } from './content/case-types';

export { home, settings };

const entries = import.meta.glob<CaseEntry>('./content/cases/*.json', { eager: true, import: 'default' });

export const studies: CaseStudy[] = Object.entries(entries).map(([file, entry]) => {
  const slug = file.slice(file.lastIndexOf('/') + 1, -'.json'.length);
  if (!/^[\p{L}\p{M}\p{N}_-]+$/u.test(slug)) {
    throw new Error(`Invalid case filename: ${file}`);
  }
  return { ...entry, slug, sections: entry.sections ?? [] };
});

export const projects = [...studies]
  .sort((a, b) => (a.card?.order ?? Infinity) - (b.card?.order ?? Infinity) || a.slug.localeCompare(b.slug))
  .map((study, index) => {
    const card = study.card;
    return {
      slug: study.slug,
      href: `/cases/${encodeURIComponent(study.slug)}/`,
      number: String(index + 1).padStart(2, '0'),
      title: card?.title || study.title,
      description: card?.description || study.summary,
      cover: card?.cover || study.cover.src,
      category: card?.category || study.kicker,
      tools: card?.tools ?? [],
      type: card?.type,
      dates: card?.dates,
      coverPosition: card?.coverPosition,
    };
  });
