// 🔐 Private Constants

// 🔑 Public Constants

// The backdrop is fixed to the viewport and behind the content, out of reach
// of the pointer, and its SVG fills it.
export const BACKDROP_CLASS_NAME =
  "pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-opacity duration-500 ease-in-out [&_svg]:size-full";
