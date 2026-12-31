interface InspectorPanelProps {
  width: number;
  height: number;
  fps: number;
}

export function InspectorPanel({ width, height, fps }: InspectorPanelProps) {
  return (
    <aside className="shell-panel border-l p-4 text-sm" aria-label="Inspector">
      Project · {width}×{height} · {fps} fps
    </aside>
  );
}
