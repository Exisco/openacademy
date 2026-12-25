// 24px grid line icons, geometry follows Lucide (ISC licence, in LUCIDE-LICENSE.txt). Inlined so pages make no extra request.
export const icons = {
  'arrow-right': { viewBox: '0 0 24 24', body: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' },
  'arrow-left': { viewBox: '0 0 24 24', body: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>' },
  'search': { viewBox: '0 0 24 24', body: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>' },
  'check': { viewBox: '0 0 24 24', body: '<path d="M20 6 9 17l-5-5"/>' },
  'speaker': { viewBox: '0 0 24 24', body: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.500 8.500a5 5 0 0 1 0 7"/><path d="M18.500 5.500a9 9 0 0 1 0 13"/>' },
  'play': { viewBox: '0 0 24 24', body: '<path d="M6 4v16l14-8z"/>' },
  'stop': { viewBox: '0 0 24 24', body: '<path d="M6 6h12v12H6z"/>' },
  'x': { viewBox: '0 0 24 24', body: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' },
  'download': { viewBox: '0 0 24 24', body: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>' },
  'printer': { viewBox: '0 0 24 24', body: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v8H6z"/>' },
  'phone': { viewBox: '0 0 24 24', body: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>' },
  'book': { viewBox: '0 0 24 24', body: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>' },
  'alert': { viewBox: '0 0 24 24', body: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>' },
  'info': { viewBox: '0 0 24 24', body: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' },
  'globe': { viewBox: '0 0 24 24', body: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>' },
  'reviewer': { viewBox: '0 0 24 24', body: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m16 11 2 2 4-4"/>' },
  'pencil': { viewBox: '0 0 24 24', body: '<path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/>' },
  'offline': { viewBox: '0 0 24 24', body: '<path d="M12 20h.01"/><path d="M8.5 16.4a5 5 0 0 1 7 0"/><path d="M5 12.9a10 10 0 0 1 5.2-2.7"/><path d="M19 12.9a10 10 0 0 0-2-1.5"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6"/><path d="M22 8.8a15 15 0 0 0-11.3-3.8"/><path d="m2 2 20 20"/>' },
  'flag': { viewBox: '0 0 24 24', body: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>' },
  'star': { viewBox: '0 0 24 24', body: '<path d="m12 2.500 2.900 6 6.600.9-4.800 4.600 1.200 6.500-5.900-3.200-5.900 3.200 1.200-6.500L2.500 9.400l6.600-.9z"/>' },
  'chevron-down': { viewBox: '0 0 24 24', body: '<path d="m6 9 6 6 6-6"/>' },
  'menu': { viewBox: '0 0 24 24', body: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>' },
  'mark': { viewBox: '0 0 32 32', body: '<path d="M4 7h9a3 3 0 0 1 3 3v16a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M28 7h-9a3 3 0 0 0-3 3v16a2.5 2.5 0 0 1 2.5-2.5H28z"/>' },
} as const;

export type IconName = keyof typeof icons;
