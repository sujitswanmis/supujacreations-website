import HomeClient from '../components/HomeClient';
import {
  CATALOG_REVALIDATE_SECONDS,
  fetchPublishedSpcCatalog,
  getCrmOrigin,
} from '../lib/spcCatalog';

export const revalidate = 60;

export default async function HomePage() {
  const crmOrigin = getCrmOrigin();
  const catalog = await fetchPublishedSpcCatalog(crmOrigin);

  void CATALOG_REVALIDATE_SECONDS;

  return <HomeClient initialCatalog={catalog} crmOrigin={crmOrigin} />;
}
