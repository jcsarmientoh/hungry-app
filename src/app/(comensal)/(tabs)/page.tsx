import { HomeFeed } from "@/components/comensal/HomeFeed";
import { getEstablecimientosCercanos, getPromosActivas } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomeFeedPage() {
  const [promos, establecimientos] = await Promise.all([
    getPromosActivas(),
    getEstablecimientosCercanos(),
  ]);

  return <HomeFeed promos={promos} establecimientos={establecimientos} />;
}
