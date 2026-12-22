// Type stubs for modules served at runtime by the shared web component library
// (Module Federation remote `web_component_library`). The real types live in the
// library repository (Docker-wc-library/src); these only let the admin compile.

declare module 'web_component_library/core' {
  const core: any;
  export default core;
}

declare module 'web_component_library/*' {
  const component: any;
  export default component;
}
