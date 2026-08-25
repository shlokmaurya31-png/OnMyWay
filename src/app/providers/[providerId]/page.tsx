import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Rating } from "@/components/ui/rating";
import { Card, CardContent } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";
import { formatINR, formatShortDate } from "@/lib/utils";
import { BadgeCheck, MapPin, Briefcase, Languages, GraduationCap, Star } from "lucide-react";
import { VerifiedStamp } from "@/components/ui/verified-stamp";

export const dynamic = "force-dynamic";

export default async function ProviderProfilePage({
  params,
  searchParams,
}: {
  params: { providerId: string };
  searchParams: { service?: string };
}) {
  const provider = await prisma.provider.findUnique({
    where: { id: params.providerId },
    include: {
      user: true,
      city: true,
      providerServices: { where: { isActive: true }, include: { service: { include: { category: true } } } },
      serviceAreas: { include: { city: true } },
      reviews: {
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { customer: { include: { user: true } } },
      },
    },
  });

  if (!provider) notFound();

  const displayName = provider.businessName || provider.user.name;
  const highlightedServiceId = searchParams.service;

  return (
    <>
      <Navbar />
      <main className="container py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <Card className="p-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                <Avatar name={displayName} src={provider.user.avatarUrl} size={88} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-medium text-ink-900">{displayName}</h1>
                    {provider.kycStatus === "VERIFIED" && (
                      <Badge tone="success">
                        <BadgeCheck size={13} /> Verified
                      </Badge>
                    )}
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-ink-500">
                    <Rating value={Number(provider.ratingAvg)} count={provider.ratingCount} />
                    <span className="flex items-center gap-1">
                      <Briefcase size={14} /> {provider.completedJobs} jobs completed
                    </span>
                    {provider.city && (
                      <span className="flex items-center gap-1">
                        <MapPin size={14} /> {provider.city.name}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {provider.providerServices.slice(0, 4).map((ps) => (
                      <Badge key={ps.id} tone="brand">
                        {ps.service.category.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                {provider.kycStatus === "VERIFIED" && (
                  <VerifiedStamp size={68} className="hidden shrink-0 sm:block" animate />
                )}
              </div>

              {provider.bio && <p className="mt-5 text-sm leading-relaxed text-ink-600">{provider.bio}</p>}

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-ink-100 pt-5 sm:grid-cols-3">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-400">
                    <Briefcase size={13} /> Experience
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink-800">{provider.experienceYears} years</p>
                </div>
                {provider.languages.length > 0 && (
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-400">
                      <Languages size={13} /> Languages
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-800">{provider.languages.join(", ")}</p>
                  </div>
                )}
                {provider.qualifications.length > 0 && (
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-400">
                      <GraduationCap size={13} /> Qualifications
                    </p>
                    <p className="mt-1 text-sm font-medium text-ink-800">{provider.qualifications.join(", ")}</p>
                  </div>
                )}
              </div>
            </Card>

            <section className="mt-8">
              <h2 className="mb-4 text-lg font-semibold text-ink-900">Services offered</h2>
              <div className="space-y-3">
                {provider.providerServices.map((ps) => (
                  <Card
                    key={ps.id}
                    className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                      highlightedServiceId === ps.id ? "border-brand-300 ring-2 ring-brand-100" : ""
                    }`}
                  >
                    <div>
                      <p className="font-medium text-ink-900">{ps.service.name}</p>
                      <p className="text-sm text-ink-500">{ps.description || ps.service.description}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-semibold text-ink-900">
                        {ps.priceType === "QUOTE" ? "Quote-based" : formatINR(ps.price)}
                        {ps.service.unit && ps.priceType !== "QUOTE" && (
                          <span className="text-xs font-normal text-ink-400"> {ps.service.unit}</span>
                        )}
                      </p>
                      <ButtonLink href={`/book/${provider.id}/${ps.id}`} size="sm">
                        {ps.priceType === "QUOTE" ? "Request a quote" : "Book now"}
                      </ButtonLink>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="mb-4 text-lg font-semibold text-ink-900">Reviews ({provider.ratingCount})</h2>
              {provider.reviews.length === 0 ? (
                <Card className="p-6 text-sm text-ink-500">No reviews yet — be the first to book and review.</Card>
              ) : (
                <div className="space-y-3">
                  {provider.reviews.map((r) => (
                    <Card key={r.id} className="p-5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <Avatar name={r.customer.user.name} size={32} />
                          <p className="text-sm font-medium text-ink-800">{r.customer.user.name}</p>
                        </div>
                        <span className="flex items-center gap-1 text-sm font-medium text-ink-700">
                          <Star size={14} className="fill-marigold-500 text-marigold-500" /> {r.ratingOverall}.0
                        </span>
                      </div>
                      {r.comment && <p className="mt-2.5 text-sm text-ink-600">{r.comment}</p>}
                      <p className="mt-2 text-xs text-ink-400">{formatShortDate(r.createdAt)}</p>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-4">
            <Card>
              <CardContent>
                <p className="font-semibold text-ink-900">Service areas</p>
                <div className="mt-3 space-y-2">
                  {provider.serviceAreas.length === 0 && <p className="text-sm text-ink-500">Not specified</p>}
                  {provider.serviceAreas.map((area) => (
                    <div key={area.id} className="flex items-center justify-between text-sm">
                      <span className="text-ink-700">
                        {area.locality ? `${area.locality}, ` : ""}
                        {area.city?.name}
                      </span>
                      <span className="text-ink-400">{Number(area.radiusKm)} km radius</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <p className="font-semibold text-ink-900">Trust & safety</p>
                <ul className="mt-3 space-y-2 text-sm text-ink-600">
                  <li className="flex items-center gap-2">
                    <BadgeCheck size={15} className="text-brand-600" /> Identity verified (KYC)
                  </li>
                  <li className="flex items-center gap-2">
                    <BadgeCheck size={15} className="text-brand-600" /> Reviews from verified bookings only
                  </li>
                  <li className="flex items-center gap-2">
                    <BadgeCheck size={15} className="text-brand-600" /> Secure in-app payments
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
