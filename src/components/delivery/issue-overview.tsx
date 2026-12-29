"use client";

import { type ChangeEvent, useEffect, useMemo, useState } from "react";

import { CloseIcon } from "@/components/layout/nav-icons";
import { FilledButton } from "@/components/ui/filled-button";
import { TextArea } from "@/components/ui/text-area";
import { useTranslations } from "@/contexts/country-context";
import type { ReportedArticle } from "@/lib/core/delivery-types";

/** A reported product with the photos to send along. */
export type IssueDraft = ReportedArticle & { photos: File[] };

type IssueOverviewProps = {
  drafts: IssueDraft[];
  loading: boolean;
  onChange: (drafts: IssueDraft[]) => void;
  onAddAnother: () => void;
  onSend: () => void;
};

/** "Overzicht": the reported products, each with an optional comment and photos. */
export function IssueOverview({
  drafts,
  loading,
  onChange,
  onAddAnother,
  onSend,
}: IssueOverviewProps) {
  const t = useTranslations();
  return (
    <div className="space-y-6">
      <ul className="space-y-3">
        {drafts.map((draft) => (
          <IssueCard
            key={draft.articleId}
            draft={draft}
            onChange={(changed) => onChange(drafts.map((d) => (d === draft ? changed : d)))}
            onRemove={() => onChange(drafts.filter((d) => d !== draft))}
          />
        ))}
      </ul>
      <button
        type="button"
        onClick={onAddAnother}
        className="text-picnic-red font-medium hover:underline"
      >
        {t.issueAddAnother}
      </button>
      <FilledButton disabled={drafts.length === 0} loading={loading} onClick={onSend}>
        {t.issueSend}
      </FilledButton>
    </div>
  );
}

function IssueCard({
  draft,
  onChange,
  onRemove,
}: {
  draft: IssueDraft;
  onChange: (draft: IssueDraft) => void;
  onRemove: () => void;
}) {
  const t = useTranslations();
  const [showComment, setShowComment] = useState(draft.comment !== "");

  function handlePhotos(event: ChangeEvent<HTMLInputElement>) {
    onChange({ ...draft, photos: [...draft.photos, ...(event.target.files ?? [])] });
    // Lets the user pick the same file again after removing it.
    event.target.value = "";
  }

  return (
    <li className="space-y-3 rounded-xl border border-[#f8f5f2] bg-[#fcfaf9] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-foreground font-medium">{draft.name}</p>
          <p className="text-picnic-red text-sm">{describe(draft, t)}</p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`${t.deleteButton}: ${draft.name}`}
          className="hover:text-foreground rounded-full p-1 text-gray-500 hover:bg-gray-100"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>
      {showComment && (
        <TextArea
          placeholder={t.issueCommentPlaceholder}
          value={draft.comment}
          onChange={(event) => onChange({ ...draft, comment: event.target.value })}
        />
      )}
      {draft.photos.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {draft.photos.map((photo, index) => (
            <Photo
              key={`${photo.name}-${photo.lastModified}-${index}`}
              file={photo}
              onRemove={() =>
                onChange({ ...draft, photos: draft.photos.filter((p) => p !== photo) })
              }
            />
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-4 text-sm font-medium">
        {!showComment && (
          <button
            type="button"
            onClick={() => setShowComment(true)}
            className="text-picnic-red hover:underline"
          >
            {t.issueAddComment}
          </button>
        )}
        <label className="text-picnic-red cursor-pointer focus-within:underline hover:underline">
          {t.issueAddPhoto}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotos}
            className="sr-only"
          />
        </label>
      </div>
    </li>
  );
}

function Photo({ file, onRemove }: { file: File; onRemove: () => void }) {
  const t = useTranslations();
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <li className="relative">
      {/* eslint-disable-next-line @next/next/no-img-element -- a local file, nothing to optimize */}
      <img src={url} alt={file.name} className="h-20 w-20 rounded-lg object-cover" />
      <button
        type="button"
        onClick={onRemove}
        aria-label={t.issueRemovePhoto}
        className="absolute -top-2 -right-2 rounded-full bg-white p-1 text-gray-500 shadow"
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </li>
  );
}

function describe(draft: IssueDraft, t: ReturnType<typeof useTranslations>): string {
  if (draft.type === "LOW_QUALITY") return t.issueBadQuality;
  if (draft.quantity === draft.total) return t.issueAllMissing;
  return t.issuePartlyMissing
    .replace("{count}", String(draft.quantity))
    .replace("{total}", String(draft.total));
}
