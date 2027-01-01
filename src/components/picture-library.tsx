"use client";

import { useEffect, useState } from "react";
import { fetchPictures, type Asset } from "../lib/assets";
import { CloseIcon } from "./icons";

/** The viewer's pictures to choose one from, in the grid of the library (Figma E01, E04). */
export function PictureLibrary({
  onChoose,
  onClose,
}: {
  onChoose: (picture: Asset) => void;
  onClose: () => void;
}) {
  const [pictures, setPictures] = useState<Asset[]>([]);
  /** The page to load: null is the first one, undefined is none. */
  const [wanted, setWanted] = useState<string | null | undefined>(null);
  const [next, setNext] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (wanted === undefined) return;
    const abort = new AbortController();
    fetchPictures(wanted, abort.signal).then(
      (page) => {
        setPictures((before) => (wanted ? [...before, ...page.items] : page.items));
        setNext(page.nextCursor);
        setWanted(undefined);
      },
      () => {
        if (abort.signal.aborted) return;
        setFailed(true);
        setNext(wanted);
        setWanted(undefined);
      },
    );
    return () => abort.abort();
  }, [wanted]);

  const loading = wanted !== undefined;
  const load = () => {
    setFailed(false);
    setWanted(next);
  };

  return (
    <section aria-label="Pictures in your library" className="mt-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[13px] font-semibold">Your library</h3>
        <button
          type="button"
          aria-label="Close the library"
          onClick={onClose}
          className="hover:bg-shell-3 rounded-control grid size-7 place-items-center"
        >
          <CloseIcon />
        </button>
      </div>
      {pictures.length > 0 && (
        <ul className="mt-2 grid grid-cols-3 gap-2">
          {pictures.map((p) => (
            <li key={p.id} className="min-w-0">
              <button
                type="button"
                aria-label={`Use ${p.name}`}
                onClick={() => onChoose(p)}
                className="group focus-visible:outline-focus-on-shell block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- already a small thumbnail */}
                <img
                  src={p.thumbnailUrl ?? p.url}
                  alt=""
                  loading="lazy"
                  className="bg-shell-3 h-[118px] w-full object-cover group-hover:opacity-80"
                />
                <span className="text-on-shell-muted mt-1 block truncate text-[11px]">
                  {p.name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p role="status" className="text-on-shell-muted mt-2 text-xs empty:hidden">
        {loading
          ? "Loading…"
          : failed
            ? "Your library did not load."
            : pictures.length === 0
              ? "No pictures yet. Add one from your computer."
              : ""}
      </p>
      {!loading && (failed || next) && (
        <button
          type="button"
          onClick={load}
          className="border-shell-control rounded-control hover:bg-shell-3 mt-2 h-[30px] border px-2.5 text-xs font-semibold"
        >
          {failed ? "Try again" : "Show more"}
        </button>
      )}
    </section>
  );
}
