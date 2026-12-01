import DOMPurify from "dompurify";

// Mermaid puts flowchart labels in HTML inside foreignObject. An SVG-only
// profile drops them, and Mermaid's plain-text labels lose ">" (">=" becomes "=").
export const DIAGRAM_POLICY = {
  USE_PROFILES: { svg: true, svgFilters: true, html: true },
  ADD_TAGS: ["foreignObject"],
  HTML_INTEGRATION_POINTS: { foreignobject: true },
};

export function sanitizeDiagram(svg) {
  return DOMPurify.sanitize(svg, DIAGRAM_POLICY);
}
