"use client";

import Image from "next/image";
import Link from "next/link";

import { ChevronRightIcon, UserIcon } from "@/components/layout/nav-icons";
import { SubPage } from "@/components/ui/sub-page";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import type { ProfileApiResponse } from "@/lib/core/user-types";

/** The user's own details that can be changed on the web. */
export default function ProfilePage() {
  const t = useTranslations();
  const { state } = useApiResource<ProfileApiResponse>("/api/user/profile", t.loadError);
  const email = useApiResource<{ email: string }>("/api/user/email", t.loadError);
  const profile = state.status === "success" ? state.data : null;

  const rows = [
    {
      href: "/profile/email",
      title: t.profileEmail,
      value: email.state.status === "success" ? email.state.data.email : "",
    },
    {
      href: "/profile/address",
      title: t.addressDetailsTitle,
      value: profile?.addressLine || t.addressDetailsSubtitle,
    },
  ];

  return (
    <SubPage title={profile?.name || t.navAccount} backHref="/">
      <Link
        href="/profile/avatar"
        aria-label={t.avatarTitle}
        className="mx-auto mb-6 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-gray-500"
      >
        {profile?.avatarUrl ? (
          <Image
            src={profile.avatarUrl}
            alt=""
            width={112}
            height={112}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : (
          <UserIcon className="h-14 w-14" />
        )}
      </Link>
      <ul className="divide-card-border border-card-border divide-y border-y">
        {rows.map((row) => (
          <li key={row.href}>
            <Link
              href={row.href}
              className="flex min-h-16 items-center justify-between gap-3 py-3 transition-colors hover:bg-gray-50"
            >
              <span className="min-w-0">
                <span className="text-text-muted block text-sm">{row.title}</span>
                <span className="text-foreground block truncate">{row.value}</span>
              </span>
              <ChevronRightIcon className="h-4 w-4 shrink-0 text-gray-400" />
            </Link>
          </li>
        ))}
      </ul>
    </SubPage>
  );
}
