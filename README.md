# KLIKI Skrip Konten

PWA untuk hos dan team marketing: jadual shoot talking head, skrip penuh loghat Kedah, mod rakam (teleprompter) dan status shoot yang dikongsi. Guna setiap bulan.

Link: https://marketingkliki.github.io/kliki-skrip-konten/

## Bahagian app

- **Hari ni:** video yang kena shoot hari ni ikut due date ClickUp, video lewat yang belum shoot, dan shoot seterusnya. Hari turun padang tunjuk nota outlet.
- **Kalendar:** grid bulan (tekan tarikh untuk lihat video hari tu, warna ikut content mix, kuning = turun padang) atau Senarai. Setiap kad ada status, skrip penuh, 3 pilihan hook, plan footage ikut beat, dan bahan iklan SEIUWTOA untuk video Promo. Penapis Mix, Subjek dan Status.
- **Progress:** berapa video dah shoot dan dah settle, ikut content mix, subjek dan lokasi, berbanding target.
- **Panduan:** cara guna, tips masa rakam, jadual turun padang.
- **Mod rakam:** skrin penuh, tulisan besar, satu perenggan pada satu masa, skrin kekal hidup. Butang "Dah shoot" di hujung.
- **Nama:** tekan bulatan di kanan atas. Nama keluar sebelah status yang anda tanda.

## Tambah bulan baru

1. Buat `data/YYYY-MM.json` ikut bentuk `data/2026-12.json`:
   - `id`, `label`, `targets`, `offDays` (0 = Ahad … 3 = Rabu), `notes`, `sessions` (turun padang: `date`, `label`, `outlet`, `tips`)
   - `items`: setiap video ada `id` (unik, mula dengan `YYYY-MM-`, contoh `2027-01-05`), `name` (sama dengan nama task ClickUp), `post`, `shoot` (YYYY-MM-DD, sama dengan due date ClickUp), `mix`, `sub`, `outlet` (AOR, PDG, KUL atau kosong untuk base SP), `hooks`, `beats`, `cta`, `note`, `script` (perenggan skrip penuh loghat Kedah), `ad` (untuk Promo, atau `null`) dan `sb` (storyboard bergambar, pilihan, biasanya untuk Trend).
   - `sb`: senarai frame `{k, b, s, bg, text, ts, pos, host, props, lbl, sub, cam, sfx}`. `b` = indeks beat (-1 untuk hook), `s` = indeks baris skrip, `*kata*` = kata kunci kuning serif. Latar, pose hos dan prop yang ada tersenarai dalam `storyboard.js`.
2. Tambah `{ "id": "YYYY-MM", "label": "Nama Bulan YYYY" }` dalam `data/months.json`.
3. Commit dan push. App pilih bulan semasa secara automatik; bulan lain boleh dipilih di atas.

Status disimpan ikut `id` video, jadi bulan baru tak bertindih dengan bulan lama.

## Status dikongsi (Apps Script)

- Google Sheet **KLIKI Status Skrip Konten**, tab **Status** (kolum Kunci, Tajuk task, Status, Dikemas kini, Oleh).
- Apps Script terikat pada sheet tu, kod dalam `apps-script/Code.gs`, di-deploy sebagai Web app (Execute as Me, Anyone). URL dalam `API_URL` di atas `app.js`.
- Ubah kod: tampal `Code.gs` dalam editor, Save, Deploy > Manage deployments > edit > Version: **New version** > Deploy. URL kekal sama.

## Tarikh shoot dari ClickUp

App hantar id task ClickUp bulan semasa ke Apps Script (`doGet?ids=...`). Apps Script baca due date semua task dalam list Content Pipeline (cache 5 minit) dan pulangkan tarikh dalam waktu Malaysia. App guna tarikh tu sebagai tarikh shoot, dan tarikh turun padang ikut tarikh shoot paling banyak bagi outlet tu. Kalau ClickUp tak dapat dibaca, app guna `shoot` dalam data bulan. Tukar due date dalam ClickUp, app ikut dalam masa lebih kurang 5 minit.

## Status dua hala dengan ClickUp

- App ke ClickUp: Dah shoot = shooting (athirah), Dah settle = approval to edit (hq), Reset = approval to shoot (gm/hq).
- ClickUp ke app (ikut `CU_SETTLE` dalam Code.gs): shooting (athirah) = Dah shoot; approval to edit, editing, approval to post, revision, approved, published = Dah settle; yang lain = Belum shoot. Status ClickUp menang; sheet jadi sandaran bila ClickUp tak dapat dibaca. Cache 5 minit, dikosongkan setiap kali app berjaya tukar status.

## Keselamatan

Repo ni public, jadi skrip boleh dibaca sesiapa yang ada link. URL Apps Script nampak dalam kod, jadi sesiapa yang jumpa boleh tukar status. Untuk tutup akses: Deploy > Manage deployments > Archive, buat deployment baru dan tukar `API_URL`.

## Struktur

```
index.html, style.css, app.js   app (vanilla JS, tiada build)
storyboard.js                   lukisan frame storyboard 9:16 dari medan `sb`
data/months.json                senarai bulan
data/YYYY-MM.json               kandungan satu bulan
sw.js, manifest.webmanifest     PWA (rangkaian dulu, cache bila offline)
icons/                          ikon dan logo
apps-script/Code.gs             API status (doGet baca, doPost tulis)
```
