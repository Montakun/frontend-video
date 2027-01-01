import { QuotaUsedUp } from "../quota";

export function LibraryPanel() {
  return (
    <aside className="shell-panel border-r p-4 text-sm" aria-label="Library">
      Generate · Library · Uploads · Text · Audio
      <QuotaUsedUp />
    </aside>
  );
}
