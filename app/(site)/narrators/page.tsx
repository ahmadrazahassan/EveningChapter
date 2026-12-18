import { PeopleIndex } from '@/components/content/PersonPage';
import { getPeople } from '@/lib/data';
import { pageMeta } from '@/lib/seo';

export const metadata = pageMeta({
  title: 'Audiobook narrators worth following',
  description: 'Find more audiobooks by the narrators you like. What each one has read, how listeners rate them and which book to start with.',
  path: '/narrators',
});

export default async function Page() {
  return <PeopleIndex people={await getPeople('narrator')} role="narrator" title="Audiobook narrators worth following" intro="Find a voice you like and you will never run out of books. Each page lists what they have read and where to begin." />;
}
