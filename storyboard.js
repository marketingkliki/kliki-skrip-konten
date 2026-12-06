/* KLIKI Skrip Konten: storyboard bergambar. Setiap frame 9:16 dilukis dari medan `sb` dalam data bulan
   (latar, hos, prop, teks skrin), supaya hos nampak rupa video siap sebelum rakam. */
(function () {
  const NV = '#0B2A6B', SK = '#E2B48A', HR = '#231C18', DK = '#1B2433', SC = '#4AA3FF', Y = '#FAD02C';
  const e = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const g = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;

  /* ---------- prop (dilukis sekitar titik 0,0) ---------- */
  const phone = (scr = SC, body = DK, extra = '') => `<rect x="-6" y="-11" width="12" height="22" rx="2.2" fill="${body}"/><rect x="-5" y="-9.6" width="10" height="18.4" rx="1.2" fill="${scr}"/>${extra}`;
  const flag = (c) => `<rect x="-1" y="-22" width="2" height="34" rx="1" fill="#8A6A45"/><path d="M1-22h20l-5 7 5 7H1z" fill="${c}"/>`;
  const PROPS = {
    phone: () => phone(),
    phoneLama: () => phone('#9DB4C8', '#6B7280', '<rect x="-2" y="-10.4" width="4" height=".8" rx=".4" fill="#4B5563"/>'),
    phoneRetak: () => phone('#3B82C4', DK, '<path d="M-3-7 0-2-2 2 1 6M0-2 3-4M-2 2-4 4" stroke="#fff" stroke-width=".6" fill="none"/>'),
    phoneKelip: () => phone('#2A3550', DK, '<path d="M-5-4h10M-5 0h7M-5 3h10" stroke="#7DF9FF" stroke-width="1.2"/><path d="M-5-6h4M1 5h4" stroke="#FF5C8A" stroke-width="1.2"/>'),
    phoneBuka: () => `<rect x="-8" y="-13" width="16" height="26" rx="2.4" fill="#4B5563"/><rect x="-6.5" y="-11" width="13" height="10" rx="1" fill="#6B7280"/><rect x="-6.5" y="0" width="13" height="10" rx="1" fill="#3F4A5A"/><circle cx="3" cy="-7" r="1.5" fill="#9CA3AF"/><rect x="9" y="-14" width="13" height="24" rx="2" fill="${SC}" transform="rotate(12)"/>`,
    alat: () => `<rect x="-1" y="-12" width="2" height="16" rx="1" fill="#9CA3AF"/><rect x="-2" y="2" width="4" height="9" rx="1.5" fill="${Y}"/><path d="M5-10l2 18" stroke="#9CA3AF" stroke-width="1.6" stroke-linecap="round"/>`,
    tangan: () => `<path d="M-14 10q6-14 14-12q5 1 6 6l-4 2q-2-3-5-2q-4 2-6 10z" fill="${SK}"/>`,
    jatuh: () => `<g transform="rotate(-25)">${phone()}</g><path d="M-10-16v-7M-4-18v-9M2-16v-7" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>`,
    laci: () => `<rect x="-22" y="-10" width="44" height="30" rx="2" fill="#A66A3C"/><path d="M-26-20h52l-4 10h-44z" fill="#6E4325"/><rect x="-16" y="-19" width="7" height="9" rx="1" fill="#6B7280"/><rect x="-6" y="-19" width="7" height="9" rx="1" fill="${DK}"/><rect x="4" y="-19" width="7" height="9" rx="1" fill="#9DB4C8"/><rect x="-26" y="-10" width="52" height="12" rx="1.5" fill="#C0844F"/><rect x="-5" y="-5.5" width="10" height="2.4" rx="1.2" fill="#6E4325"/>`,
    laciTutup: () => `<rect x="-22" y="-14" width="44" height="34" rx="2" fill="#A66A3C"/><rect x="-21" y="-12" width="42" height="12" rx="1.5" fill="#C0844F"/><rect x="-5" y="-7.5" width="10" height="2.4" rx="1.2" fill="#6E4325"/>`,
    kotak: () => `<path d="M-14-6h28v18h-28z" fill="#C8935A"/><path d="M-14-6l-6-6h12l6 6zM14-6l6-6H8l-6 6z" fill="#DDAA70"/><rect x="-9" y="-12" width="6" height="9" rx="1" fill="#6B7280"/><rect x="2" y="-11" width="6" height="9" rx="1" fill="${DK}"/><rect x="-14" y="2" width="28" height="2" fill="#B07B45"/>`,
    parcel: () => `<path d="M-13-4h26v16h-26z" fill="#C8935A"/><path d="M-13-4l-5-7h12l5 7zM13-4l5-7H6l-5 7z" fill="#DDAA70"/><rect x="-3" y="-14" width="7" height="12" rx="1.2" fill="#E25C9C"/><path d="M-13 3h26" stroke="#E9D5B5" stroke-width="2"/>`,
    benderaM: () => flag('#E11D2A'),
    benderaH: () => flag('#22C55E'),
    kertas: () => `<rect x="-9" y="-12" width="18" height="24" rx="1.2" fill="#fff"/><path d="M-6-7h12M-6-3h12M-6 1h9" stroke="#94A3B8" stroke-width="1"/>`,
    kertas2: () => `<rect x="-14" y="-18" width="28" height="36" rx="1.5" fill="#fff"/><text x="-11" y="-9" font-size="4.2" font-family="Inter" font-weight="700" fill="${NV}">1. Minum air</text><text x="-11" y="-2" font-size="4.2" font-family="Inter" font-weight="700" fill="${NV}">2. Tidur awal</text><path d="M-11 5h22M-11 11h16" stroke="#CBD5E1" stroke-width="1"/><path d="M8 14l7-12" stroke="${NV}" stroke-width="1.6" stroke-linecap="round"/>`,
    kertas3: () => `<rect x="-14" y="-18" width="28" height="36" rx="1.5" fill="#fff"/><text x="-11" y="-9" font-size="4.2" font-family="Inter" font-weight="700" fill="#94A3B8">1. Minum air</text><text x="-11" y="-2" font-size="4.2" font-family="Inter" font-weight="700" fill="#94A3B8">2. Tidur awal</text><text x="-11" y="5" font-size="4.2" font-family="Inter" font-weight="800" fill="${NV}">3. Laci phone</text><path d="M3 9l3 3 6-7" stroke="#16A34A" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    jam: () => `<circle r="11" fill="#fff" stroke="${NV}" stroke-width="2"/><path d="M0 0v-7M0 0l5 3" stroke="${NV}" stroke-width="1.6" stroke-linecap="round"/><path d="M-14-6a15 15 0 0 1 6-8" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
    checkout: () => `<rect x="-17" y="-6" width="34" height="12" rx="6" fill="#FF6A1A"/><text y="2.4" text-anchor="middle" font-size="6" font-family="Inter" font-weight="800" fill="#fff">Checkout</text><path d="M6 4l3 9 2-3 3 3 1.5-1.5-3-3 3-2z" fill="#fff" stroke="${DK}" stroke-width=".6"/>`,
    duit: () => `<rect x="-11" y="-6" width="22" height="12" rx="1.5" fill="#3E9E5B" transform="rotate(-8)"/><rect x="-11" y="-6" width="22" height="12" rx="1.5" fill="#4CBB6C"/><circle r="3.2" fill="none" stroke="#E7F8EC" stroke-width="1"/><text y="1.6" text-anchor="middle" font-size="4" font-family="Inter" font-weight="800" fill="#E7F8EC">RM</text>`,
    kaunter: () => `<rect x="-50" y="-14" width="100" height="40" fill="#046AD8"/><rect x="-50" y="-17" width="100" height="5" fill="#F8FAFC"/><text y="4" text-anchor="middle" font-size="9" font-family="Inter" font-weight="800" fill="#fff" letter-spacing="-.3">KLIKI</text>`,
    rak: () => [0, 1, 2].map((r) => `<rect x="-26" y="${-24 + r * 18}" width="52" height="2" fill="#CBD5E1"/>` + [0, 1, 2, 3].map((c) => `<rect x="${-22 + c * 12}" y="${-36 + r * 18}" width="8" height="12" rx="1.4" fill="${['#111827', '#E5E7EB', '#3B82F6', '#A78BFA'][(c + r) % 4]}"/>`).join('')).join(''),
    almari: () => `<rect x="-20" y="-40" width="40" height="64" rx="2" fill="#A66A3C"/><rect x="-18" y="-38" width="17" height="60" rx="1" fill="#C0844F"/><rect x="1" y="-38" width="17" height="60" rx="1" fill="#B97B47"/><rect x="2" y="-30" width="15" height="14" fill="#E9D5B5"/><rect x="-3" y="-6" width="1.6" height="8" rx=".8" fill="#6E4325"/>`,
    panah: () => `<path d="M-6 0h10M1-4l4 4-4 4" stroke="#002272" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    flip: () => [-1, 0, 1].map((i) => `<rect x="${i * 14 - 6}" y="-10" width="12" height="20" rx="2" fill="#000E36"/><path d="M${i * 14 - 6} 0h12" stroke="#1E3A8A" stroke-width=".8"/><text x="${i * 14}" y="5" text-anchor="middle" font-size="13" font-family="Inter" font-weight="800" fill="${Y}">?</text>`).join(''),
    pin: () => `<path d="M0 14c-8-9-12-15-12-21a12 12 0 0 1 24 0c0 6-4 12-12 21z" fill="#fff"/><circle cy="-7" r="4.5" fill="#C60000"/>`,
    outlet: () => ['Sungai Petani', 'Alor Setar', 'Kelang Lama', 'Pendang'].map((t, i) => `<rect x="-30" y="${-22 + i * 13}" width="60" height="10" rx="5" fill="#fff"/><text y="${-15 + i * 13}" text-anchor="middle" font-size="5" font-family="Inter" font-weight="800" fill="#002272">${t}</text>`).join(''),
    bintang: () => `<path d="M0-8 2.3-2.4 8-2.4 3.4 1.2 5.2 7 0 3.6-5.2 7-3.4 1.2-8-2.4-2.3-2.4z" fill="${Y}"/>`,
    bungaApi: () => Array.from({ length: 10 }, (_, i) => { const a = i * 36 * Math.PI / 180; return `<path d="M${Math.cos(a) * 4} ${Math.sin(a) * 4}L${Math.cos(a) * 12} ${Math.sin(a) * 12}" stroke="${i % 2 ? Y : '#7DD3FC'}" stroke-width="1.6" stroke-linecap="round"/>`; }).join('') + `<circle r="1.8" fill="#fff"/>`,
  };
  const prop = (n, x, y, s) => (PROPS[n] ? g(x, y, s, PROPS[n]()) : '');

  /* ---------- latar (90 x 160) ---------- */
  const shop = `<rect width="90" height="160" fill="url(#kd)"/>${[34, 58].map((y) => `<rect x="6" y="${y}" width="78" height="2" fill="#B9C7D9"/>` + Array.from({ length: 7 }, (_, i) => `<rect x="${9 + i * 11}" y="${y - 11}" width="6" height="10" rx="1.2" fill="${['#1F2937', '#CBD5E1', '#3B82F6', '#94A3B8'][(i + y) % 4]}"/>`).join('')).join('')}<rect x="0" y="118" width="90" height="42" fill="#C9D6E6"/>`;
  const tint = (c, o) => `<rect width="90" height="160" fill="${c}" opacity="${o}"/>`;
  const card = (a, b, c) => `<defs><linearGradient id="cg${a.slice(1)}" x1="0" y1="0" x2=".55" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="90" height="160" fill="url(#cg${a.slice(1)})"/><ellipse cx="4" cy="4" rx="46" ry="40" fill="url(#gl)"/>`;
  const BG = {
    kedai: () => shop,
    'kedai-merah': () => shop + tint('#C60000', .28),
    'kedai-navy': () => shop + `<rect width="90" height="160" fill="url(#nv)"/>`,
    rumah: () => `<rect width="90" height="160" fill="#F1E3CF"/><rect x="8" y="20" width="30" height="36" rx="2" fill="#BFE3FF" stroke="#fff" stroke-width="2.5"/><path d="M23 20v36M8 38h30" stroke="#fff" stroke-width="1.5"/><rect x="0" y="128" width="90" height="32" fill="#D7B58A"/><rect x="0" y="126" width="90" height="3" fill="#C49A6A"/>`,
    meja: () => `<rect width="90" height="160" fill="#C48A57"/>${[18, 52, 86, 120, 150].map((y) => `<path d="M0 ${y}q45 6 90 0" stroke="#B07746" stroke-width="1.2" fill="none"/>`).join('')}`,
    'meja-repair': () => `<rect width="90" height="160" fill="#16324F"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${i * 11} 0v160" stroke="#24476B" stroke-width=".6"/>`).join('')}${Array.from({ length: 15 }, (_, i) => `<path d="M0 ${i * 11}h90" stroke="#24476B" stroke-width=".6"/>`).join('')}`,
    navy: () => card('#0F3FA8', '#002272', '#000E36'),
    'kad-navy': () => card('#0F3FA8', '#002272', '#000E36'),
    'kad-biru': () => card('#1585F2', '#046AD8', '#0343A6'),
    'kad-kuning': () => card('#FFE074', '#FAD02C', '#E9A800'),
    'kad-merah': () => card('#EE2B2B', '#C60000', '#780000'),
    'kad-hijau': () => card('#22C55E', '#15803D', '#0B4D25'),
  };
  const DEFS = `<defs><linearGradient id="kd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EEF3F9"/><stop offset="1" stop-color="#DCE5F0"/></linearGradient>
    <linearGradient id="nv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#002272"/><stop offset=".3" stop-color="#002272" stop-opacity=".92"/><stop offset=".5" stop-color="#002272" stop-opacity=".55"/><stop offset=".67" stop-color="#002272" stop-opacity="0"/></linearGradient>
    <linearGradient id="sc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000E36" stop-opacity=".72"/><stop offset=".22" stop-color="#000E36" stop-opacity=".45"/><stop offset=".42" stop-color="#000E36" stop-opacity="0"/></linearGradient>
    <radialGradient id="gl"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;

  /* ---------- hos (asal di bawah tengah, kepala pada 0,-88) ---------- */
  const FACE = {
    senyum: '<circle cx="-5" cy="-89" r="1.5"/><circle cx="5" cy="-89" r="1.5"/><path d="M-5-82q5 5 10 0" stroke="#5B2B1E" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
    cakap: '<circle cx="-5" cy="-89" r="1.5"/><circle cx="5" cy="-89" r="1.5"/><path d="M-7-94h4M3-94h4" stroke="#231C18" stroke-width="1" stroke-linecap="round"/><ellipse cx="0" cy="-81" rx="3.4" ry="2.4" fill="#7A2E22"/>',
    panik: '<circle cx="-5" cy="-89" r="2.8" fill="#fff"/><circle cx="5" cy="-89" r="2.8" fill="#fff"/><circle cx="-5" cy="-89" r="1.2"/><circle cx="5" cy="-89" r="1.2"/><path d="M-8-95l5-1.5M8-95l-5-1.5" stroke="#231C18" stroke-width="1.1" stroke-linecap="round"/><ellipse cx="0" cy="-80" rx="2.6" ry="3.6" fill="#7A2E22"/><path d="M14-98q2 4 0 5.5q-2-1.5 0-5.5z" fill="#7DD3FC"/>',
    terkejut: '<circle cx="-5" cy="-89" r="2.4" fill="#fff"/><circle cx="5" cy="-89" r="2.4" fill="#fff"/><circle cx="-5" cy="-89" r="1.1"/><circle cx="5" cy="-89" r="1.1"/><path d="M-8-95q3-2 5 0M3-95q3-2 5 0" stroke="#231C18" stroke-width="1" fill="none"/><circle cx="0" cy="-80.5" r="2" fill="#7A2E22"/>',
    keliru: '<circle cx="-5" cy="-89" r="1.5"/><circle cx="5" cy="-89" r="1.5"/><path d="M-8-93l5 1M3-95l5-1.5" stroke="#231C18" stroke-width="1" stroke-linecap="round"/><path d="M-5-81q2.5-2 5 0t5 0" stroke="#5B2B1E" stroke-width="1.3" fill="none" stroke-linecap="round"/><text x="17" y="-100" font-size="13" font-family="Inter" font-weight="800" fill="#FAD02C">?</text>',
    gembira: '<path d="M-7-88q2-3 4 0M3-88q2-3 4 0" stroke="#231C18" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M-6-83h12q-1 6-6 6t-6-6z" fill="#7A2E22"/><path d="M-4.5-83h9" stroke="#fff" stroke-width="1.2"/>',
    bosan: '<path d="M-7-89h4M3-89h4" stroke="#231C18" stroke-width="1.4" stroke-linecap="round"/><path d="M-4-81h8" stroke="#5B2B1E" stroke-width="1.3" stroke-linecap="round"/>',
  };
  function host(h) {
    const f = h.f || 'sederhana', x = h.x ?? 45;
    const [ty, s] = f === 'dekat' ? [172, 1.6] : f === 'jauh' ? [128, .62] : [160, 1];
    const holding = h.hold && PROPS[h.hold];
    const armR = holding ? '<path d="M22-56q8 14-6 10" stroke="#0B2A6B" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="12" cy="-47" r="4.2" fill="' + SK + '"/>' : '<path d="M22-56q5 20 1 34" stroke="#0B2A6B" stroke-width="9" fill="none" stroke-linecap="round"/>';
    const held = holding ? g(10, -58, h.hold.startsWith('bendera') ? 1 : 1.15, PROPS[h.hold]()) : '';
    const body = `<path d="M-27 20v-70q0-18 18-18h18q18 0 18 18v70z" fill="${NV}"/><path d="M-6-68l6 9 6-9" fill="#E8EEF8"/><rect x="-18" y="-50" width="7" height="3" rx="1" fill="${Y}"/>
      <rect x="-5" y="-77" width="10" height="11" fill="#C99A72"/><circle cx="-15" cy="-88" r="3" fill="${SK}"/><circle cx="15" cy="-88" r="3" fill="${SK}"/><circle cy="-88" r="15" fill="${SK}"/>
      <path d="M-15.5-89q-1-16 15.5-16t15.5 16q-4-7-10-8q-6 3-12 1q-6 0-9 7z" fill="${HR}"/>
      <g fill="#231C18">${FACE[h.p] || FACE.cakap}</g>
      <path d="M-22-56q-5 20-1 34" stroke="#0B2A6B" stroke-width="9" fill="none" stroke-linecap="round"/>${armR}${held}`;
    return `<g transform="translate(${x} ${ty}) scale(${s})">${body}</g>`;
  }

  /* ---------- teks skrin ---------- */
  const em = (s) => e(s).replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]/g, '<span class="sbf">[$1]</span>');
  function overlay(f) {
    const cls = `sbt t-${f.ts || 'tajuk'} p-${f.pos || 'atas'}${f.bg === 'kad-kuning' ? ' on-y' : ''}`;
    return `<div class="${cls}">${f.lbl ? `<span class="sbl">${e(f.lbl)}</span>` : ''}<span class="sbx">${em(f.text)}</span>${f.sub ? `<span class="sbs">${em(f.sub)}</span>` : ''}</div>`;
  }
  function frame(f) {
    const svg = `<svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DEFS}${(BG[f.bg] || BG.kedai)()}${(f.props || []).filter((p) => p[0] === 'kaunter' ? false : true).map((p) => prop(...p)).join('')}${f.host ? host(f.host) : ''}${(f.props || []).filter((p) => p[0] === 'kaunter').map((p) => prop(...p)).join('')}${/^(kedai|kedai-merah|rumah|meja|meja-repair)$/.test(f.bg) ? '<rect width="90" height="160" fill="url(#sc)"/>' : ''}</svg>`;
    return `<div class="sbfr">${svg}<span class="sbwm">© KLIKI</span>${overlay(f)}</div>`;
  }

  /* ---------- maklumat frame ---------- */
  const secs = (t) => Math.max(2, Math.round(String(t || '').split(/\s+/).filter(Boolean).length / 2.4));
  const info = (it, f) => {
    const b = f.b >= 0 ? it.beats[f.b] : null, say = it.script[f.s] ?? (b ? b.line : it.hooks[0].say);
    return { say, vis: b ? b.visual : 'Hook: ' + it.hooks[0].mech, dur: /^\[.*\]$/.test(say.trim()) ? 3 : secs(say) };
  };
  function strip(it) {
    if (!it.sb || !it.sb.length) return '';
    let t = 0;
    const cells = it.sb.map((f, i) => {
      const n = info(it, f), a = t; t += n.dur;
      return `<button type="button" class="sbc" data-sb="${e(it.id)}" data-i="${i}" aria-label="Frame ${e(f.k)}, buka besar">
        ${frame(f)}<span class="sbk"><b>${e(f.k)}</b><span>${a}–${t}s</span></span><span class="sbd">${e(f.cam || n.vis)}</span></button>`;
    }).join('');
    return `<div class="sbw"><div class="lab">Storyboard video siap, lebih kurang ${t} saat. Tekan frame untuk lihat besar.</div><div class="sbstrip">${cells}</div>
      <p class="note sbn">Lakaran susun atur sahaja: hos, prop, latar dan teks skrin seperti dalam video siap. Muka dan kedai sebenar ikut rakaman.</p></div>`;
  }

  /* ---------- paparan besar ---------- */
  let VI = null, VK = 0;
  function paint() {
    const it = VI, f = it.sb[VK], n = info(it, f), b = f.b >= 0 ? it.beats[f.b] : null;
    document.getElementById('sbvF').innerHTML = frame(f);
    document.getElementById('sbvT').textContent = `${f.k === 'Hook' || f.k === 'End' ? f.k : 'Beat ' + f.k} · ${VK + 1}/${it.sb.length}`;
    document.getElementById('sbvI').innerHTML = `
      <div><div class="lab">Hos cakap</div><p class="sbsay">"${e(n.say)}"</p></div>
      <div><div class="lab">Visual</div><p>${e(n.vis)}</p></div>
      ${f.cam ? `<div><div class="lab">Kamera</div><p>${e(f.cam)}</p></div>` : ''}
      ${f.sfx ? `<div><div class="lab">Bunyi</div><p>${e(f.sfx)}</p></div>` : ''}
      <div><div class="lab">Teks skrin</div><p>${e((b ? b.screen : f.text).replace(/\*/g, ''))}</p></div>`;
    document.getElementById('sbvP').disabled = VK === 0;
    document.getElementById('sbvN').disabled = VK === it.sb.length - 1;
  }
  function open(it, i) { VI = it; VK = i; document.getElementById('sbvH').textContent = it.name; document.getElementById('sbv').hidden = false; document.body.style.overflow = 'hidden'; paint(); document.getElementById('sbvX').focus(); }
  function close() { document.getElementById('sbv').hidden = true; document.body.style.overflow = ''; VI = null; }
  function step(d) { if (!VI) return; VK = Math.min(VI.sb.length - 1, Math.max(0, VK + d)); paint(); }
  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('sbvX').onclick = close;
    document.getElementById('sbvP').onclick = () => step(-1);
    document.getElementById('sbvN').onclick = () => step(1);
    document.getElementById('sbv').addEventListener('click', (ev) => { if (ev.target.id === 'sbv') close(); });
    document.addEventListener('keydown', (ev) => { if (!VI) return; if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') step(1); if (ev.key === 'ArrowLeft') step(-1); });
    let x0 = null; const F = document.getElementById('sbvF');
    F.addEventListener('touchstart', (ev) => { x0 = ev.touches[0].clientX; }, { passive: true });
    F.addEventListener('touchend', (ev) => { if (x0 == null) return; const dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); x0 = null; });
  });
  window.SB = { strip, open };
})();
