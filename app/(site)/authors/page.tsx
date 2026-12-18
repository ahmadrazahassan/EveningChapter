import { PeopleIndex } from '@/components/content/PersonPage';
import { getPeople } from '@/lib/data';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Authors to hear on audio',
  description: 'Authors with more than one audiobook reviewed here: who reads them, how listeners rate the recordings and which one to hear first.',
  path: '/authors',
});

export default async function Page() {
  return <PeopleIndex people={await getPeople('author')} role="author" title="Authors to hear on audio" intro="Writers with more than one audiobook on this site, who reads them and which one to hear first." />;
}
