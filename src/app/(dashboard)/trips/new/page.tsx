import { TripCreateForm } from "@/features/trips/components/trip-create-form";

export default async function NewTripPage({
  searchParams
}: {
  searchParams: Promise<{ destination?: string }>;
}) {
  const params = await searchParams;

  return <TripCreateForm initialDestination={params.destination ?? ""} />;
}
