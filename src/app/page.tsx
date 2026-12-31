import { emptyTimeline } from "@montaku/timeline";
import { EditorHeader } from "../components/editor/editor-header";
import { LibraryPanel } from "../components/editor/library-panel";
import { PreviewPanel } from "../components/editor/preview-panel";
import { InspectorPanel } from "../components/editor/inspector-panel";
import { TimelinePanel } from "../components/editor/timeline-panel";
import { EditorLayout } from "../components/editor/editor-layout";

export default function EditorShell() {
  const tl = emptyTimeline("9:16");

  return (
    <EditorLayout
      header={<EditorHeader />}
      library={<LibraryPanel />}
      preview={<PreviewPanel />}
      inspector={
        <InspectorPanel
          width={tl.settings.width}
          height={tl.settings.height}
          fps={tl.settings.fps}
        />
      }
      timeline={<TimelinePanel tracks={tl.tracks} />}
    />
  );
}
