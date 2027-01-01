interface TimelineTrack {
  id: string;
  name: string;
}

interface TimelinePanelProps {
  tracks: TimelineTrack[];
}

export function TimelinePanel({ tracks }: TimelinePanelProps) {
  return (
    <section className="shell-panel col-span-3 border-t" aria-label="Timeline">
      {tracks.map((track) => (
        <div key={track.id} className="border-shell-line flex h-12 items-center border-b">
          <span className="text-on-shell-muted w-[120px] px-3 font-mono text-xs">{track.name}</span>
        </div>
      ))}
    </section>
  );
}
