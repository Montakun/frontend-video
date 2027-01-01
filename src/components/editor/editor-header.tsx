import { SealMark } from "@montaku/ui";

export function EditorHeader() {
  return (
    <header className="shell-panel col-span-3 flex items-center gap-3 border-b px-4">
      <SealMark size={28} />
      <span className="font-semibold">montaku video</span>
      <span className="text-on-shell-muted font-mono text-[13px]">Untitled · 9:16 · 00:00</span>
    </header>
  );
}
