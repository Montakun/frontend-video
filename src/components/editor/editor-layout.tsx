"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import { useDefaultLayout } from "react-resizable-panels";

import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "../ui/resizable";

import { DesktopWarning } from "./desktop-warning";

interface EditorLayoutProps {
  header: ReactNode;
  library: ReactNode;
  preview: ReactNode;
  inspector: ReactNode;
  timeline: ReactNode;
}

// Detect client-side rendering
const subscribe = () => () => undefined;
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

// Main editor content
function EditorLayoutContent({ header, library, preview, inspector, timeline }: EditorLayoutProps) {
  // Persist vertical layout
  const verticalLayout = useDefaultLayout({
    id: "editor-vertical",
    panelIds: ["workspace", "timeline"],
  });

  // Persist horizontal layout
  const horizontalLayout = useDefaultLayout({
    id: "editor-horizontal",
    panelIds: ["library", "preview", "inspector"],
  });

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      {/* Responsive Desktop Warning */}
      <DesktopWarning />

      {/* Main Editor Layout */}
      <div className="flex min-h-0 flex-1 flex-col max-[1024px]:hidden">
        {/* Fixed Header */}
        <div className="h-[52px] shrink-0 [&>*]:h-full">{header}</div>

        {/* Editor Workspace */}
        <div className="min-h-0 flex-1">
          <ResizablePanelGroup
            id="editor-vertical"
            orientation="vertical"
            defaultLayout={verticalLayout.defaultLayout}
            onLayoutChanged={verticalLayout.onLayoutChanged}
          >
            {/* Upper Workspace */}
            <ResizablePanel id="workspace" minSize="180px">
              <ResizablePanelGroup
                id="editor-horizontal"
                orientation="horizontal"
                defaultLayout={horizontalLayout.defaultLayout}
                onLayoutChanged={horizontalLayout.onLayoutChanged}
              >
                {/* Library Panel */}
                <ResizablePanel id="library" defaultSize="336px" minSize="240px" maxSize="480px">
                  <div className="h-full overflow-auto [&>*]:h-full">{library}</div>
                </ResizablePanel>

                <ResizableHandle aria-label="Resize library" />

                {/* Preview Panel */}
                <ResizablePanel id="preview" minSize="320px">
                  <div className="h-full overflow-hidden [&>*]:h-full">{preview}</div>
                </ResizablePanel>

                <ResizableHandle aria-label="Resize inspector" />

                {/* Inspector Panel */}
                <ResizablePanel id="inspector" defaultSize="296px" minSize="220px" maxSize="420px">
                  <div className="h-full overflow-auto [&>*]:h-full">{inspector}</div>
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>

            <ResizableHandle aria-label="Resize timeline" />

            {/* Timeline Panel */}
            <ResizablePanel id="timeline" defaultSize="280px" minSize="140px" maxSize="60%">
              <div className="h-full overflow-auto [&>*]:h-full">{timeline}</div>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </div>
    </div>
  );
}

// SSR-safe Editor Layout
export function EditorLayout(props: EditorLayoutProps) {
  const isBrowser = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  if (!isBrowser) {
    return (
      <div role="status" className="shell flex h-screen items-center justify-center">
        Loading editor...
      </div>
    );
  }

  return <EditorLayoutContent {...props} />;
}
