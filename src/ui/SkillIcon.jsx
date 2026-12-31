const paths = {
  content: 'M0 2h6v1h4V2h6v11h-6v1H6v-1H0zM2 4v7h4V4zM10 4v7h4V4zM7 5v7h2V5z',
  style: 'M6 0h4v1h1v7h-1v1H6V8H5V1h1zM3 6h1v3h1v1h6V9h1V6h1v4h-1v1H9v3h3v2H4v-2h3v-3H4v-1H3z',
  strategy: 'M5 0h2v1h3v1h2v2h1v5h-2V6H8v2H6v1H3V6h1V4h1zM8 8h3v4h2v2H3v-2h2v-2h2zM2 14h12v2H2z',
};

export function SkillIcon({ skill, ...props }) {
  return <svg viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true" {...props}>
    <path d={paths[skill]}/>
  </svg>;
}
