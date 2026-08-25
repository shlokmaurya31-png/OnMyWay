import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AuthCard } from "@/components/auth/auth-card";
import { ProviderSignupForm } from "@/components/auth/provider-signup-form";

export default async function ProviderSignupPage() {
  const [cities, categories] = await Promise.all([
    prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.serviceCategory.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
  ]);

  return (
    <AuthCard
      title="Start earning on OnMyWay"
      subtitle="Set your own prices, choose your service area, get verified, get paid"
      footer={
        <>
          Already a provider?{" "}
          <Link href="/login" className="font-medium text-brand-600 hover:underline">
            Log in
          </Link>
          <div className="mt-2">
            Looking to book a service instead?{" "}
            <Link href="/signup" className="font-medium text-brand-600 hover:underline">
              Sign up as a customer
            </Link>
          </div>
        </>
      }
    >
      <ProviderSignupForm
        cities={cities.map((c) => c.name)}
        categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </AuthCard>
  );
}
