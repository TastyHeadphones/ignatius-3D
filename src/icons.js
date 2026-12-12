const paths={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.2"/><rect x="14" y="3" width="7" height="7" rx="1.2"/><rect x="3" y="14" width="7" height="7" rx="1.2"/><rect x="14" y="14" width="7" height="7" rx="1.2"/>',
  mute:'<path d="M11 4 5.8 9H2.5v6h3.3l5.2 5zM16 10l5 5m0-5-5 5"/>',
  sound:'<path d="M11 4 5.8 9H2.5v6h3.3l5.2 5zM15 8.5q3 3.5 0 7M18.3 5q6 7 0 14"/>',
  expand:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/>',
  shrink:'<path d="M8 4v5H3m18 0h-5V4m0 16v-5h5M3 15h5v5"/>',
  info:'<circle cx="12" cy="12" r="9.35"/><path d="M12 16.7v-6M12 7.3v.3" stroke-width="2"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  northeast:'<path d="M5 19 19 5M6 5h13v13"/>',
  mouse:'<rect x="5.2" y="1.7" width="13.6" height="20.6" rx="6.8"/><path d="M12 6v3.4"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  turn:'<path d="M7 6Q1 8 1 12c0 7.6 21.9 7.6 21.9 0q0-4-5.9-6m-2.5 8.6-3.4 3.1 3.4 3.2"/><path d="M12 4v8" stroke-dasharray="1 3"/>',
  reset:'<path d="M19.5 7A8.6 8.6 0 1 1 4 9.3M19.7 2.5v5.2h-5.3"/><circle cx="12" cy="12" r="1.5"/>',
  help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.2 9a2.85 2.85 0 1 1 4.45 2.4Q12 12.5 12 14m0 2.6v.35"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  jump:'<path d="m6 14 6-6 6 6" stroke-width="2.5"/>',
  map:'<path d="m2.5 5 6.3-2 6.4 2L21.5 3v16l-6.3 2-6.4-2-6.3 2zM8.8 3v16m6.4-14v16"/>',
  check:'<path d="m4 13 5 5L20 6"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15.4 15.4 5.6 5.6"/>'
}
export function icon(name){
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[name]+'</svg>'
}
