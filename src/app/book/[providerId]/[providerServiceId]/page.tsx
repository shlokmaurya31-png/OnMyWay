import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/rbac";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { parseFieldsSchema } from "@/lib/dynamic-fields";

export const dynamic = "force-dynamic";

export default async function BookServicePage({
  params,
}: {
  params: { providerId: string; providerServiceId: string };
}) {
  const session = await requireRole("CUSTOMER");

  const [providerService, addresses, cities] = await Promise.all([
    prisma.providerService.findUnique({
      where: { id: params.providerServiceId },
      include: { provider: { include: { user: true } }, service: true },
    }),
    prisma.address.findMany({
      where: { customerId: session.user.customerId },
      include: { city: true },
      orderBy: { isDefault: "desc" },
    }),
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  if (!providerService || providerService.providerId !== params.providerId) notFound();

  return (
    <>
      <Navbar />
      <main className="container max-w-2xl py-10">
        <h1 className="mb-1 text-2xl font-semibold tracking-tight text-ink-900">Book this service</h1>
        <p className="mb-8 text-sm text-ink-500">
          {providerService.service.name} with {providerService.provider.businessName || providerService.provider.user.name}
        </p>
        <BookingWizard
          providerId={providerService.providerId}
          providerServiceId={providerService.id}
          providerName={providerService.provider.businessName || providerService.provider.user.name}
          serviceName={providerService.service.name}
          price={providerService.priceType === "QUOTE" ? null : Number(providerService.price)}
          priceType={providerService.priceType}
          unit={providerService.service.unit}
          fields={parseFieldsSchema(providerService.service.fieldsSchema)}
          initialAddresses={addresses.map((a) => ({
            id: a.id,
            label: a.label,
            line1: a.line1,
            locality: a.locality,
            city: a.city,
            pincode: a.pincode,
          }))}
          cities={cities.map((c) => ({ id: c.id, name: c.name }))}
        />
      </main>
      <Footer />
    </>
  );
}
