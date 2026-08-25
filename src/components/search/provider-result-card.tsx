import Link from "next/link";
import { BadgeCheck, MapPin } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Rating } from "@/components/ui/rating";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";

export interface ProviderResultData {
  providerServiceId: string;
  providerId: string;
  providerName: string;
  avatarUrl?: string | null;
  verified: boolean;
  ratingAvg: number;
  ratingCount: number;
  completedJobs: number;
  cityName?: string | null;
  serviceName: string;
  categoryName: string;
  price: number;
  priceType: string;
  unit?: string | null;
}

export function ProviderResultCard({ data }: { data: ProviderResultData }) {
  const priceLabel =
    data.priceType === "QUOTE" ? "Get a quote" : `${formatINR(data.price)}${data.unit ? ` ${data.unit}` : ""}`;

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-ink-100 bg-white p-5 shadow-card transition hover:border-brand-200 hover:shadow-pop sm:flex-row sm:items-center">
      <Avatar name={data.providerName} src={data.avatarUrl} size={56} className="shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-ink-900">{data.providerName}</p>
          {data.verified && (
            <Badge tone="success">
              <BadgeCheck size={12} /> Verified
            </Badge>
          )}
        </div>
        <p className="mt-0.5 text-sm text-ink-500">
          {data.serviceName} · {data.categoryName}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-ink-500">
          <Rating value={data.ratingAvg} count={data.ratingCount} />
          <span>{data.completedJobs} jobs done</span>
          {data.cityName && (
            <span className="flex items-center gap-1">
              <MapPin size={13} /> {data.cityName}
            </span>
          )}
        </div>
      </div>
      <div className="flex shrink-0 flex-row items-center justify-between gap-4 sm:flex-col sm:items-end">
        <p className="font-semibold text-ink-900">{priceLabel}</p>
        <ButtonLink href={`/providers/${data.providerId}?service=${data.providerServiceId}`} size="sm">
          View profile
        </ButtonLink>
      </div>
    </div>
  );
}
