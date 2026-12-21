"use client";

import { useLocale } from "@/components/academy/locale-provider";
import { SectionCard } from "@/components/academy/profile-shared";
import { UserAvatar } from "@/components/academy/user-avatar";
import type { MeProfile } from "@/lib/academy/types";

// Who follows the person. They read it here; an administrator sets it,
// because the educator named here opens the person's record.
export function ProfileTutor({ profile, academia = true }: { profile: MeProfile; academia?: boolean }) {
  const { t } = useLocale();

  return (
    <SectionCard title={t.profile.tutorSection} description={(academia ? t.profile : t.profile.plain).tutorHint}>
      <div className="space-y-5">
        {profile.tutor ? (
          <div className="flex items-center gap-4 rounded-2xl bg-secondary/50 p-4">
            <UserAvatar
              fullName={profile.tutor.fullName}
              photoUrl={profile.tutor.photoUrl}
              className="h-14 w-14"
              textClassName="text-lg"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-semibold text-primary-deep">
                {profile.tutor.fullName}
              </p>
              {profile.tutor.country ? (
                <p className="truncate text-sm text-muted-foreground">{profile.tutor.country}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="rounded-2xl bg-secondary/50 p-4 text-sm text-muted-foreground">
            {t.profile.tutorNone}
          </p>
        )}
      </div>
    </SectionCard>
  );
}
