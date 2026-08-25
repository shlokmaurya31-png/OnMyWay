import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AuthCard } from "@/components/auth/auth-card";
import { CustomerSignupForm } from "@/components/auth/customer-signup-form";

export default async function SignupPage() {
  const cities = await prisma.city.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });

  return (
    <AuthCard
      title="Create your account"
      subtitle="Book trusted help for your home in minutes"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand-600 hover:underline">
            Log in
          </Link>
          <div className="mt-2">
            Want to offer services instead?{" "}
            <Link href="/provider/signup" className="font-medium text-brand-600 hover:underline">
              Sign up as a provider
            </Link>
          </div>
        </>
      }
    >
      <CustomerSignupForm cities={cities.map((c) => c.name)} />
    </AuthCard>
  );
}
