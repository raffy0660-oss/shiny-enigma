# Aset Ep2 "Satria Pengen Terkenal" (rework), art director 3D, 8 Des 2026
Naskah: `terkenal/ep2/NASKAH_EP2_REWORK.md`. Lembar hasil: `terkenal/ep2/aset/` (ASET_EP2_RINGKASAN.jpg + sheet per aset).
Halaman uji: `web/terkenal_ep2_props.html?sheet=heli|wajan|diamond|koper|meja|hujan&w=540&h=405` (render: `PORT=8771 node tools/terkenal/shot.cjs terkenal_ep2_props.html out.jpg "sheet=heli&w=540&h=405"`).
Dirender dengan "tampilan produksi" (`web/gjtk_ep2_look.js`): ACES 0,74, GTAO, bloom sempit, grade lavender mode kabut, matahari oranye + hemisphere biru + rim dingin, langit pastel.

## API (`web/gjterkenal2.js`)
- `buildHelikopter({scale,doorOpen})` -> `{group, update(t), setRotor(rev/s), setLights(on), setGrounded(on), anchors:{doorStep,seat,nose,tail,rotorHub,rotorRadius}}`. Badan = SATU loft mulus (bukan kotak) dari penampang superelips; cat/panel/pintu/jendela/baut/goresan/tulisan "TUAN BUAS" dilukis ke tekstur 2048 (warna + tinggi->normal + ORM); jendela = alpha cutout + kulit kaca; kursi, dasbor, rumah mesin, sirip, rotor ekor, rotor utama 4 bilah (cakram blur saat `setRotor(8)`), skid tabung. Gaya mengikuti referensi helikopter kartun Irav (kubah kaca besar, badan gemuk).
- `buildWajanRaksasa({count})` -> `{group, update(t), setSteam(u), setFire(u), anchors:{rim,oilY,heapTop,mouth,radius}}`. Wajan besi cor 3,2 m (normal-map palu, jelaga), tungku bata 24x6 + kayu + bara + api (planar aditif) + PointLight berkedip, minyak amber berkilau + gelembung (instanced), gunungan ~950 gorengan 5 jenis (bakwan, tahu, tempe, pisang, risol; instanced, tekstur renyah + normal), uap lembut, serokan raksasa.
- `buildDiamondPlayButton({size, envMap})` -> `{group, update(t)}`. Plakat chrome bersegi (kisi acak -> facet datar), kristal segitiga bening bertransmisi (ior 2,4), label putih, kilau bintang berkedip. Mengikuti referensi Irav. WAJIB beri `envMap` kontras tinggi (`studioEnv(renderer)` di gjtk_ep2_look.js) atau chrome tampak kusam.
- `buildKoperUang({open,rows,cols})` -> `{group, setOpen(u), anchors}`. Koper kulit hitam (normal-map pebbled), sudut + kunci + gagang, tumpukan uang merah berpita (30 ikat + 3 ikat lepas). Teks uang "PROP, BUKAN UANG ASLI".
- `buildMejaWarung()` -> `{group, anchors:{topY,...}}`. Meja kayu 2,6 m + dua bangku, toples kerupuk, gelas teh, piring gorengan (tempat Satria berdiri, tinggi meja 0,76 m).
- `buildHujan({w,d,h,count})` -> `{group, update(t), setIntensity(u), setCenter(x,z)}`. 15.000 garis hujan instanced, cincin percikan, genangan. Ikuti kamera lewat `setCenter`.

## Pelajaran teknis (penting untuk produksi)
1. GTAOPass bawaan three memasukkan Sprite/benda transparan ke G-buffer sebagai bidang padat, jadi uap/kaca/api jadi kotak gelap keras. Perbaikan: timpa `_overrideVisibility` supaya menyembunyikan sprite dan benda `transparent && depthWrite===false` (lihat gjtk_ep2_look.js). Pipeline produksi (`_head5.js`) kemungkinan punya masalah yang sama bila memakai sprite uap.
2. Kanvas tekstur memakai flipY: UV loft memakai v = 1 - f supaya hidung ada di atas gambar. Teks pada sisi kanan dilukis dengan transform transpos (0,1,1,0).
3. alphaMap cutout jendela harus `generateMipmaps=false` + `LinearFilter`, kalau tidak mip di titik hidung merata-ratakan topeng dan melubangi badan.
4. Bola langit harus lebih kecil dari far plane kamera (300): radius 150.
5. Diagnostik renderer (tris/calls) dari halaman uji tidak bermakna karena OutputPass mereset hitungan. Belum diukur dengan benar.

## Belum / kurang
- Model Tuan Buas dan Koh Wilim (akan dikirim Irav), warung Koh Wilim (bangunan), gerobak, lapangan kampung, efek langit gelap->biru pekat belum dibuat.
- Helikopter belum diuji berputar di scene; pintu tidak bisa dibuka (`setDoor` kosong); interior hanya kursi + dasbor.
- Diamond Play Button masih lebih datar daripada referensi (facet lebih sedikit dan kurang tajam). Gorengan di wajan belum dilihat dari dekat di kamera produksi.
- Tidak ada `qaScan`/popscan: belum ada scene.
