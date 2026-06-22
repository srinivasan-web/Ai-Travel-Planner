import { TripResultView } from "@/features/trips/components/trip-result-view";

export default async function TripResultPage({
  params
}: {
  params: Promise<{ tripId: string }>;
}) {
  const { tripId } = await params;

  return <TripResultView tripId={tripId} />;
}
