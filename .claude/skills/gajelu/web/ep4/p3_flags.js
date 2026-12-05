// ===== P3 FLAGS (animator, 4 Des 2026): paket anti-bug DEFAULT ON hanya untuk halaman Part 3 (Irav setuju). Part 1-2 TIDAK berubah. =====
// scripts/build_ep4.sh 3 menyisipkan berkas ini SEBELUM `const Q = new URLSearchParams(...)` di halaman, jadi semua modul (gjarms/gjhand/gjfeet/gjsolid/gjoutline, _head5 fastaux) yang
// membaca location.search / Q melihat nilai default ini. Parameter yang SUDAH ada di URL menang (mis. ?arms=0&feet=0 untuk A/B). history.replaceState tidak memuat ulang halaman.
{ const D = { arms: 'rigid', hands: 'round', feet: '1', solid: '1', outline: '1', fastaux: '1', ow: '4.5', owk: '2.5', owc: '2.5', owkc: '1.2', oid: '1', ofoliage: '1' };
  const u = new URLSearchParams(location.search); let ch = false; for (const [k, v] of Object.entries(D)) if (!u.has(k)) { u.set(k, v); ch = true; }
  if (ch) history.replaceState(null, '', location.pathname + '?' + u.toString()); globalThis.P3_FLAGS = D; }
