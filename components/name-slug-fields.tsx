"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugDraft, slugify } from "@/lib/slug";

export function NameSlugFields({
  nameDefault = "",
  slugDefault = "",
  nameId,
  slugId,
  nameLabel = "Name",
  namePlaceholder,
  publicBase = "",
  fixedPath = "",
}: {
  nameDefault?: string;
  slugDefault?: string;
  nameId: string;
  slugId: string;
  nameLabel?: string;
  namePlaceholder?: string;
  /** Prefix for the public address, such as /plans or /training. */
  publicBase?: string;
  /** When set, the public address stays on this path. */
  fixedPath?: string;
}) {
  const seeded = slugDefault || slugify(nameDefault);
  const [name, setName] = useState(nameDefault);
  const [slug, setSlug] = useState(seeded);
  const [slugEdited, setSlugEdited] = useState(Boolean(slugDefault) && slugDefault !== slugify(nameDefault));

  function onName(value: string) {
    setName(value);
    if (!slugEdited) setSlug(slugify(value));
  }

  const address = fixedPath || (publicBase && slug ? `${publicBase}/${slug}` : "");

  return (
    <>
      <div>
        <Label htmlFor={nameId}>{nameLabel}</Label>
        <Input
          id={nameId}
          name="name"
          className="mt-1"
          value={name}
          placeholder={namePlaceholder}
          required
          onChange={(event) => onName(event.target.value)}
        />
      </div>
      <div>
        <Label htmlFor={slugId}>Slug</Label>
        <Input
          id={slugId}
          name="slug"
          className="mt-1"
          value={slug}
          required
          spellCheck={false}
          autoCapitalize="none"
          onChange={(event) => {
            setSlugEdited(true);
            setSlug(slugDraft(event.target.value));
          }}
        />
        <p className="mt-1 text-sm text-muted-foreground">
          {address ? `Public address: ${address}` : "Add a name to set the public address."}
        </p>
      </div>
    </>
  );
}
