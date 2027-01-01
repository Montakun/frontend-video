"use client";

import {
  Group,
  Panel,
  Separator,
  type GroupProps,
  type PanelProps,
  type SeparatorProps,
} from "react-resizable-panels";

export function ResizablePanelGroup({ className, ...props }: GroupProps) {
  return (
    <Group
      data-slot="resizable-panel-group"
      className={`flex h-full w-full ${className ?? ""}`}
      {...props}
    />
  );
}

export function ResizablePanel(props: PanelProps) {
  return <Panel data-slot="resizable-panel" {...props} />;
}

export function ResizableHandle({ className, ...props }: SeparatorProps) {
  return (
    <Separator
      data-slot="resizable-handle"
      className={`bg-shell-line hover:bg-focus-on-shell relative w-px shrink-0 transition-colors aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full ${className ?? ""}`}
      {...props}
    />
  );
}
