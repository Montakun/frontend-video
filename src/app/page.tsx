import { emptyTimeline } from "@montaku/timeline";
import { SealMark } from "@montaku/ui";
import { QuotaLeft } from "../components/quota-left";

/**
 * Editor shell at 1440×900 (docs/design/video/DESIGN.md §1): header 52, left 336, right 296,
 * timeline 280. Real panels arrive in Sprint 7; this proves the shared packages wire up.
 */
export default function EditorShell() {
  const tl = emptyTimeline("9:16");
  return (
    <div className="grid h-screen grid-cols-[336px_1fr_296px] grid-rows-[52px_1fr_280px] max-[1023px]:hidden">
      <header className="shell-panel col-span-3 flex items-center gap-3 border-b px-4">
        <SealMark size={28} />
        <span className="font-semibold">montaku video</span>
        <span className="text-on-shell-muted font-mono text-[13px]">Untitled · 9:16 · 00:00</span>
      </header>
      <aside className="shell-panel border-r p-4 text-sm" aria-label="Generate">
        Generate · Library · Uploads · Text · Audio
        <QuotaLeft />
      </aside>
      <section className="bg-shell-0 grid place-items-center" aria-label="Preview">
        <div className="bg-shell-2 aspect-[9/16] h-[80%]" />
      </section>
      <aside className="shell-panel border-l p-4 text-sm" aria-label="Inspector">
        Project · {tl.settings.width}×{tl.settings.height} · {tl.settings.fps} fps
      </aside>
      <section className="shell-panel col-span-3 border-t" aria-label="Timeline">
        {tl.tracks.map((t) => (
          <div key={t.id} className="border-shell-line flex h-12 items-center border-b">
            <span className="text-on-shell-muted w-[120px] px-3 font-mono text-xs">{t.name}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
