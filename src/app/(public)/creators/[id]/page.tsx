"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BadgeCheck, Calendar, Package, Star, ArrowLeft } from "lucide-react";
import { useCreator } from "@/lib/queries";
import { ProductCard } from "@/components/shared/ProductCard";
import { Rating } from "@/components/shared/Rating";
import { EmptyState, Spinner } from "@/components/shared/States";
import { Reveal } from "@/components/shared/Reveal";
import { formatDate, mediaUrlSafe } from "@/lib/utils";

export default function CreatorProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, error } = useCreator(id);

  if (isLoading) return <Spinner label="Loading creator profile" />;

  if (isError || !data) {
    return (
      <div className="container-x py-24">
        <EmptyState
          title="Creator not found"
          description={(error as Error)?.message ?? "This profile doesn't exist or was removed."}
          action={{ href: "/explore", label: "Back to Explore" }}
        />
      </div>
    );
  }

  const { creator, products, pagination } = data;
  const creatorKey = creator._id ?? creator.id;
  const stats = creator.stats ?? { productCount: 0, totalSales: 0, avgRating: 0 };

  return (
    <div className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="glow-iris pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full" aria-hidden />

      <div className="container-x relative py-10 md:py-14">
        <Link href="/explore" className="btn btn-ghost btn-sm -ml-3 gap-1.5 text-mute">
          <ArrowLeft size={15} /> Back to Explore
        </Link>

        {/* profile header */}
        <Reveal className="mt-6">
          <div className="card-flat flex flex-col items-start gap-6 p-7 md:flex-row md:items-center md:p-9">
            <span className="relative shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrlSafe(creator.image) || `https://picsum.photos/seed/${creatorKey}/160/160`}
                alt={creator.name}
                className="h-24 w-24 rounded-2xl border border-line object-cover"
              />
              <BadgeCheck size={22} className="absolute -bottom-1.5 -right-1.5 rounded-full bg-volt text-obsidian" />
            </span>

            <div className="min-w-0 flex-1">
              <span className="eyebrow">Creator</span>
              <h1 className="mt-2 font-display text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold text-ink">
                {creator.name}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-mute">
                {creator.email}
                <span className="flex items-center gap-1 text-faint">
                  <Calendar size={13} /> Joined {formatDate(creator.createdAt)}
                </span>
              </p>
              {creator.bio && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute">{creator.bio}</p>}
            </div>

