// Vite handles the actual stylesheet import; this ambient declaration keeps
// `tsc --noEmit` happy for the screen module's side-effect CSS import.
declare module "*.css";
