# KLIKI Skrip Konten

PWA untuk hos dan team: jadual shoot talking head, skrip penuh loghat Kedah, mod rakam (teleprompter) dan status shoot yang dikongsi.

## Apa yang app buat

- **Shoot hari ni:** video yang kena shoot hari tu ikut due date ClickUp, berserta video lewat yang belum shoot. Hari Rabu hos cuti.
- **Mod rakam:** skrin penuh, tulisan besar, satu perenggan pada satu masa. Tekan perenggan atau "Seterusnya". Skrin kekal hidup. Butang A−/A+ ubah saiz tulisan.
- **Status:** Belum shoot, Dah shoot, Dah settle. Semua staf nampak status yang sama, dengan nama dan masa.
- **Kalendar:** 31 video ikut tarikh shoot, nama sama dengan task ClickUp (list CONTENT PIPELINE), dengan hook, beat, teks skrin, visual dan bahan iklan SEIUWTOA.

## Setup status dikongsi (sekali sahaja)

1. Buat Google Sheet baru, contoh "KLIKI Status Skrip Konten".
2. Extensions > Apps Script. Padam kod contoh, tampal semua isi `apps-script/Code.gs`, Save.
3. Deploy > New deployment > jenis **Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy, benarkan akses, salin URL yang berakhir dengan `/exec`.
4. Tampal URL tu dalam `API_URL` dalam `index.html`, commit dan push.

Sebelum langkah ni, status disimpan dalam phone masing-masing sahaja.

Bila ubah `Code.gs`: Deploy > Manage deployments > edit > Version: New version. URL kekal sama.

## Pasang di phone

Safari > Share > Add to Home Screen, atau Chrome > menu > Install app.

## Keselamatan

Repo ni public, jadi skrip boleh dibaca sesiapa yang ada link. URL Apps Script pun boleh dilihat dalam kod, jadi sesiapa yang jumpa boleh tukar status. Untuk tutup akses: Deploy > Manage deployments > Archive, buat deployment baru dan tukar `API_URL`.

## Struktur

```
index.html              app (skrip, kalendar, status, mod rakam), tiada build
manifest.webmanifest    PWA
sw.js                   cache app shell; status sentiasa terus dari Apps Script
icons/                  ikon app
apps-script/Code.gs     API status (doGet baca, doPost tulis)
```

Kandungan skrip dijana dari `~/Desktop/Claude/2-Video/Plan-Talking-Head-Disember-2026/` (artifact skrip Disember).
