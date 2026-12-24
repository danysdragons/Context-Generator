const paths={
attention:"M4 19C20 17 2 5 20 5m-4-3 4 3-4 4M6 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
tempo:"M4 21 9 3h6l5 18H4zm1-4h14M12 17l9-13m-6 6 4 3",
history:'M3 4v6h6 M3 10a9 9 0 1 1 1 7 M12 7v5l3 2',
sliders:'M3 7h4m4 0h10M3 17h10m4 0h4 M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
shuffle:'M3 6h3c5 0 7 12 12 12h3l-3-3m3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3l-3-3m3 3-3 3',
left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',close:'M6 6l12 12M6 18 18 6',
words:'M2 19L8 5l6 14M4 14h8M16 10q6-2 6 2v7m0-6q-8-1-6 5 2 3 6-1',
pen:'M4 19l2-5L18 2l4 4L10 18l-6 1zm11-14 4 4M3 22h17',
hand:'M7 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-7a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-13 4l-4-6q-1-4 3-2l3 4',
music:'M9 18V5l12-3v13M9 18a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0M21 15a3.5 2.7 0 1 1-7 0 3.5 2.7 0 1 1 7 0',
wind:'M2 8h9a3 3 0 1 0-3-3M3 12h16a3 3 0 1 0-3-3M5 16h9a3 3 0 1 1-3 3',
refresh:'M20 4v6h-6M4 20v-6h6M20 10A8 8 0 0 0 5 8M4 14a8 8 0 0 0 15 2',
expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
play:'M6 3L21 12 6 21Z',stop:'M5 5H19V19H5Z'
}
export const icon=k=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
