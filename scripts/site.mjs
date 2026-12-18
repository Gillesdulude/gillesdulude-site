// Génère toutes les pages du site de Gilles Jr. Dulude.
// Les inscriptions viennent de build.mjs (déjà filtrées : seulement les fiches en vigueur).

import { T, R, JS } from "./en.mjs";
import { existsSync, readFileSync } from "node:fs";
import { pageEssai, piedDePage, PIED_CSS, bandePhoto, trioPhotos, CARROUSEL_JS, DISTINCTIONS, NOTE_RLP } from "./essai.mjs";
import { motifGD, MOTION_JS } from "./motif.mjs";
import { ARTICLES, LIENS_RLP, TEXTES as TEXTES_BLOGUE, ARTICLES_RLP, TEXTES_RLP } from "./blogue.mjs";
const norm = (s) => String(s).replace(/&nbsp;|\u00a0|\u202f/g, " ").replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Adresse de l'agence sur des lignes séparées, pour ne jamais couper une ligne au mauvais endroit.
const nb = (t) => esc(t).replace(/ (?=\S+$)/, "&nbsp;").replace(/\(Québec\) /, "(Québec)&nbsp;");
const adresseLignes = (c, sansDesignation) => [...String(c.agence || "").split(/,\s*/).filter((l) => !(sansDesignation && /^agence immobili/i.test(l))), ...String(c.adresseAgence || "").replace(/^(\d+,\s*[^,]+),\s*/, "$1\n").split("\n")]
  .filter(Boolean).map((l) => `<span class="al">${nb(l)}</span>`).join("");
const dateFr = (iso) => { const d = new Date(iso + "T12:00:00"); return isNaN(d) ? "" : `${d.getDate() === 1 ? "1er" : d.getDate()} ${["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][d.getMonth()]} ${d.getFullYear()}`; };
const telHref = (t) => "tel:" + String(t || "").replace(/[^0-9+]/g, "");

const PAGES = [
  { file: "index.html", nav: "Accueil" },
  { file: "vendre.html", nav: "Vendre", visible: true },
  { file: "acheter.html", nav: "Acheter", visible: true },
  { file: "investir.html", nav: "Investir", visible: true },
  { file: "proprietes.html", nav: "Propriétés", visible: true },
  { file: "blogue.html", nav: "Blogue", visible: true },
  { file: "marche.html", nav: "Marché" },
  { file: "a-propos.html", nav: "À propos" },
  { file: "contact.html", nav: "Contact" },
  { file: "galerie.html", nav: "Galerie" },
];
// Variante du panneau de navigation (hamburger) : "deroulant", "tiroir" ou "plein"
const NAV_VARIANTE = process.env.NAV_VARIANTE || "deroulant";

const CSS_EPURE = `
${PIED_CSS}
/* ===== Style de la page d'essai appliqué à tout le site ===== */
:root{--nb:#130F0C;--ch:#444444;--gr:#B0ADA6;--r:0;--warm:#EDEDEB;--be:#EDEDEB;--bc:#F9F6F4;--line:rgba(19,15,12,.16)}
*,*::before,*::after{border-radius:0!important}
body{background:#F9F6F4}
.wrap{max-width:1240px;padding:0 40px}
section{padding:130px 0}
@media (max-width:860px){.wrap{padding:0 24px}section{padding:84px 0}}
/* Petits titres : majuscules grises avec trait */
section:not(.hero) .over{font:500 12px/1.4 Gantari,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--ch);display:flex;align-items:center;gap:14px;margin:0 0 22px}
section:not(.hero) .over::after{content:"";height:1px;width:56px;background:currentColor;opacity:.6}
.dark .over,section.dark .over{color:rgba(249,246,244,.6)!important}
/* Grands titres */
h2{font-size:clamp(28px,3vw,42px);font-weight:600;text-transform:uppercase;line-height:1.05;letter-spacing:.01em;margin:0 0 26px}
h1 em,h2 em{font-family:inherit;font-style:normal;font-weight:inherit}
h3{text-transform:uppercase;letter-spacing:.02em;font-weight:600}
.lead{font-size:18px;color:var(--ch)}
.dark .lead{color:rgba(249,246,244,.7)}
/* Boutons carrés */
.btn{padding:18px 28px;font-size:13px;letter-spacing:.16em;font-weight:600}
/* Sections grises */
section.beige,section[style*="warm"]{background:var(--warm)}
/* Tuiles en colonnes séparées par des traits */
.tiles{gap:0;border-top:1px solid var(--nb)}
.tile{background:transparent;border:0;border-right:1px solid var(--line);padding:44px 36px 48px;gap:16px}
.tile:first-child{padding-left:0}.tile:last-child{border-right:0;padding-right:0}
.tile:hover{transform:none;box-shadow:none}
.tile:hover .go{text-decoration:underline}
.tile .ic{background:transparent;border:0;width:auto;height:auto;place-items:start;margin:0}
.tile .ic svg{width:44px;height:44px}
.tile h3{font-size:26px}
.tile p{font-size:16px}
.tile .go{font-size:12px;letter-spacing:.16em;text-transform:uppercase}
@media (max-width:860px){.tile,.tile:first-child,.tile:last-child{border-right:0;border-bottom:1px solid var(--line);padding:34px 0}}
/* Avis : colonnes avec traits, sans boîtes */
.cards3,.avis-grid{gap:0;border-top:1px solid var(--nb)}
.quote{background:transparent;border:0;border-right:1px solid var(--line);padding:40px 36px 24px}
.cards3 .quote:first-child{padding-left:0}.cards3 .quote:last-child{border-right:0}
.avis-grid .quote{border-bottom:1px solid var(--line)}.avis-grid .quote:nth-child(2n+1){padding-left:0}.avis-grid .quote:nth-child(2n){border-right:0}
.quote p{font:400 18px/1.6 Gantari,system-ui,sans-serif}
@media (max-width:900px){.quote,.cards3 .quote:first-child,.avis-grid .quote{border-right:0;border-bottom:1px solid var(--line);padding:30px 0}}
/* Propriétés : photos en bande, infos par-dessus */
.grid{gap:0;grid-template-columns:repeat(auto-fill,minmax(320px,1fr))}
.card{position:relative;border:0;background:var(--nb);color:#F9F6F4;aspect-ratio:3/4;overflow:hidden}
.card:hover{transform:none;box-shadow:none}
.card .ph{position:absolute;inset:0;aspect-ratio:auto;background:var(--nb)}
.card .ph img{opacity:.92;transition:transform 1.2s ease,opacity .6s}
.card:hover .ph img{transform:scale(1.035);opacity:1}
.card .ph::after{content:"";position:absolute;inset:38% 0 0;background:linear-gradient(to top,rgba(0,0,0,.88),transparent)}
.card .nphotos{display:none}
.card .body{position:absolute;left:30px;right:30px;bottom:26px;padding:0;z-index:2}
.card .price{font-size:26px;font-weight:500;color:#F9F6F4}
.card .addr{color:rgba(249,246,244,.88);font-weight:400;font-size:15px}
.card .city{color:rgba(249,246,244,.7);font-size:13px}
.card .facts{border-top-color:rgba(249,246,244,.22);color:rgba(249,246,244,.75)}
.card .facts b{color:#F9F6F4}
.card .ptype{font:500 11px/1.4 Gantari,system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:rgba(249,246,244,.7)}
/* Bandes d'appel : noires, comme le bas de la page d'essai */
.cta-warm{background:var(--nb);color:#F9F6F4;border:0;padding:80px 60px;text-align:left}
.cta-warm h2{color:#F9F6F4}.cta-warm p,.cta-warm .lead{color:rgba(249,246,244,.72);margin-left:0}
.cta-warm .btns{justify-content:flex-start}
.cta-warm .btn{background:#F9F6F4;color:#130F0C;border-color:#F9F6F4}.cta-warm .btn:hover{background:#B0ADA6;border-color:#B0ADA6}
.cta-warm .btn.ghost{background:transparent;color:#F9F6F4;border-color:#F9F6F4}
.cta-warm .over{color:rgba(249,246,244,.6)!important}
@media (max-width:860px){.cta-warm{padding:56px 28px}}
/* En-têtes des pages : noirs comme l'accueil */
.hero.light,.hero.light.small{background:var(--nb);color:#F9F6F4}
.hero.light .lead,.hero.light .over{color:rgba(249,246,244,.72)}
.hero.light .motif{filter:none;opacity:.13}
.hero.light.small .wrap{padding:110px 40px 90px}
.hero.light.small h1{font-size:clamp(40px,6vw,84px);line-height:.98}
.hero.light.small+section{padding-top:130px}
.hero.light .photo .arch{background:#444444;box-shadow:none}
@media (max-width:860px){.hero.light.small .wrap{padding:84px 24px 64px}.hero.light.small+section{padding-top:84px}}
/* Boîtes restantes : carrées, traits fins */
.prix div,.follow,.lecture,.pcta,.ok,.tags span,.kpi,.v8list div,.prem div,.steps3>div,.evalform{border:1px solid var(--line);box-shadow:none}
.mlslink:hover{background:var(--warm)}
.faq summary{font-size:19px}
.apercu{border-bottom:1px solid var(--line)}
.hero h1{text-transform:uppercase;letter-spacing:.01em;overflow-wrap:break-word}.hero .txt{min-width:0;max-width:100%}@media (max-width:480px){.hero.small h1{font-size:min(11vw,44px)}}
section:has(> .wrap > .cta-warm){background:var(--nb);border:0}
section:has(> .wrap > .cta-warm) .cta-warm{padding:0}
@media (max-width:860px){section:has(> .wrap > .cta-warm) .cta-warm{padding:0}}

/* Sections grises (gris du guide) : textes plus foncés, boîtes en blanc cassé */
section.beige p,section[style*="warm"] p,section.beige .lead,section[style*="warm"] .lead,section[style*="warm"] .over{color:#2A2622}
section[style*="warm"] .kpi,section[style*="warm"] .prem div,section[style*="warm"] .steps3>div,section[style*="warm"] .v8list div,section[style*="warm"] .prix div,section[style*="warm"] .lecture,section[style*="warm"] .follow{background:#F9F6F4}
section[style*="warm"] .faq,section[style*="warm"] .faq details{border-color:rgba(19,15,12,.25)}
section[style*="warm"] .faq details p{color:#2A2622}
/* Bandes d'appel en charcoal pour varier avec le noir brun */
section:has(> .wrap > .cta-warm),.cta-warm{background:#130F0C}

/* Note clavardage sous les FAQ */
.faq-chat{margin-top:26px;font-size:16px;color:var(--ch)}.faq-chat a{color:var(--nb);font-weight:600;white-space:nowrap}
/* Fenêtre de rendez-vous au style du site */
dialog{background:#F9F6F4}
.rdv-tel{display:none}@media (max-width:760px){.rdv-ordi{display:none}.rdv-tel{display:block;margin:4px 0 0}}
dialog#rdv{max-height:92dvh;overflow-y:auto;overflow-x:hidden}
dialog#rdv .rdv-tete{padding:34px 32px 10px}
@media (max-width:760px){dialog#rdv .rdv-tete{padding:28px 16px 10px}}
dialog .over{font:500 12px/1.4 Gantari,system-ui,sans-serif;font-style:normal;letter-spacing:.14em;text-transform:uppercase;color:var(--ch);display:flex;align-items:center;gap:14px;margin:0 0 14px}
dialog .over::after{content:"";height:1px;width:56px;background:currentColor;opacity:.6}
dialog#rdv h3{font-size:clamp(22px,2.6vw,32px);line-height:1.05;margin:0 0 16px}
dialog .close{border-radius:0}

/* Équipe */
.equipe{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--nb)}
.equipe div{padding:36px 24px 12px;border-right:1px solid var(--line)}
.equipe div:first-child{padding-left:0}.equipe div:last-child{border-right:0;padding-right:0}
.equipe h3{font-size:18px;margin:0 0 10px}.equipe p{font-size:15px;color:var(--ch);margin:0}
@media (max-width:1000px){.equipe{grid-template-columns:1fr 1fr}.equipe div,.equipe div:first-child,.equipe div:last-child{padding:28px 20px 20px 0;border-right:0;border-bottom:1px solid var(--line)}}
@media (max-width:560px){.equipe{grid-template-columns:1fr}}

.hero .over{font-size:23px;line-height:1.3;margin-bottom:14px}
@media (max-width:860px){.hero .over{font-size:20px}}

/* À propos : portrait fondu dans le gris, comme sur l'accueil */
section.portrait{position:relative;overflow:hidden;background:var(--warm);padding:0}
section.portrait .photo{position:absolute;left:0;top:0;bottom:0;width:48%}
section.portrait .photo img{width:100%;height:100%;object-fit:cover;object-position:center top;-webkit-mask-image:linear-gradient(to right,#000 55%,transparent);mask-image:linear-gradient(to right,#000 55%,transparent)}
section.portrait .wrap{position:relative;display:grid;grid-template-columns:1fr 1.05fr;gap:60px;min-height:760px;align-items:center;padding-top:120px;padding-bottom:120px}
section.portrait .wrap>div{grid-column:2}
section.portrait p{color:#2A2622}
section.portrait.noir{background:#0A0A0A}section.portrait.noir h2,section.portrait.noir .stats b{color:#F9F6F4}section.portrait.noir p,section.portrait.noir .stats span{color:rgba(249,246,244,.78)}section.portrait.noir .stats{border-color:rgba(249,246,244,.2)}section.portrait.noir .photo img{object-position:30% top}
@media (max-width:860px){section.portrait .photo{position:relative;width:100%;height:440px}section.portrait .photo img{-webkit-mask-image:linear-gradient(to bottom,#000 60%,transparent);mask-image:linear-gradient(to bottom,#000 60%,transparent)}section.portrait .wrap{grid-template-columns:1fr;min-height:0;padding-top:10px;padding-bottom:80px}section.portrait .wrap>div{grid-column:1}}

.rappel-equipe .wrap{display:grid;grid-template-columns:1.1fr 1fr;gap:60px;align-items:center}
.rappel-equipe h2{margin:0}
.rappel-equipe ul{list-style:none;margin:0 0 28px;padding:0;border-top:1px solid rgba(249,246,244,.6)}
.rappel-equipe li{padding:13px 0;border-bottom:1px solid rgba(249,246,244,.18);font-size:15px;letter-spacing:.1em;text-transform:uppercase;color:#F9F6F4}
.rappel-equipe .btn.ghost{background:transparent;color:#F9F6F4;border-color:#F9F6F4}.rappel-equipe .btn.ghost:hover{background:#F9F6F4;color:#130F0C}
@media (max-width:860px){.rappel-equipe .wrap{grid-template-columns:1fr;gap:28px}}
.dark .equipe{border-top-color:rgba(249,246,244,.6)}.dark .equipe div{border-color:rgba(249,246,244,.18)}.dark .equipe p{color:rgba(249,246,244,.72)}.dark .equipe h3{color:#F9F6F4}
.hero.light.small+section.portrait{padding-top:0!important}

/* Fenêtre de propriété : ne jamais dépasser l'écran visible (cellulaire) */
dialog{max-height:94vh;max-height:calc(100dvh - 24px)}
/* Vidéos des propriétés */
.ph video.boucle,.prop video.boucle{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s;z-index:1;pointer-events:none}
.ph video.boucle.joue,.prop video.boucle.joue{opacity:1}
.badge.vid{left:auto;right:14px;top:14px;background:rgba(19,15,12,.8);color:#F9F6F4;z-index:2}
.badge.new~.badge.vid{top:calc(14px + 3em)}
.badge,.nphotos{transition:opacity .4s}:has(>video.boucle.joue)>.badge,:has(>video.boucle.joue)>.nphotos{opacity:0}
#dlg .gal video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#130F0C;z-index:3}
#dlg .voirvid{position:absolute;left:16px;bottom:16px;z-index:2;background:#130F0C;color:#F9F6F4;border:0;padding:12px 18px;font:600 12px/1 Gantari,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
`;
const CSS = `
:root{--nb:#130F0C;--ch:#444444;--gr:#B0ADA6;--be:#E3DDCF;--bc:#F9F6F4;--line:rgba(19,15,12,.14);--r:4px}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:17px/1.65 Gantari,system-ui,sans-serif;color:var(--nb);background:var(--bc);-webkit-font-smoothing:antialiased}
img{display:block;max-width:100%}a{color:inherit}button,input,select,textarea{font:inherit;color:inherit}
.wrap{max-width:1180px;margin:0 auto;padding:0 24px}
.over{font:italic 400 17px/1.3 "Source Serif 4",Georgia,serif;color:var(--ch);margin:0 0 10px}
.dark .over{color:var(--gr)}
h1,h2,h3{font-family:Gantari,system-ui,sans-serif;font-weight:600;line-height:1.1;margin:0 0 18px;letter-spacing:-.01em}
h1{font-size:clamp(38px,6vw,68px);text-transform:uppercase;letter-spacing:.01em}
h2{font-size:clamp(28px,3.6vw,42px)}
h3{font-size:21px;font-weight:600}
p{margin:0 0 16px}
.lead{font-size:clamp(18px,2vw,21px);color:var(--ch)}
.dark{background:var(--nb);color:var(--bc)}.dark .lead,.dark p{color:#d9d4cb}
.beige{background:var(--be)}
section{padding:96px 0}
.rule{border:0;border-top:1px solid var(--line);margin:0}
.dark .rule{border-color:rgba(249,246,244,.18)}
.btn{display:inline-block;padding:15px 26px;border:1px solid var(--nb);background:var(--nb);color:var(--bc);text-decoration:none;font-weight:600;font-size:14px;letter-spacing:.12em;text-transform:uppercase;border-radius:var(--r);cursor:pointer;transition:background .2s,color .2s}
.btn:hover{background:transparent;color:var(--nb)}
.btn.ghost{background:transparent;color:var(--nb)}.btn.ghost:hover{background:var(--nb);color:var(--bc)}
.dark .btn{background:var(--bc);color:var(--nb);border-color:var(--bc)}.dark .btn:hover{background:transparent;color:var(--bc)}
.dark .btn.ghost{background:transparent;color:var(--bc)}.dark .btn.ghost:hover{background:var(--bc);color:var(--nb)}
.btns{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}


/* Section coup de cœur (propriétés) */
section.coeur{background:#EFEBE6;padding:0}
.coeur-g{display:grid;grid-template-columns:1fr 1fr;min-height:640px;max-width:none;padding:0}
.coeur-photo{margin:0;position:relative;overflow:hidden;min-height:100%}
.coeur-photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 60%;display:block;transition:transform 1.8s ease}
.coeur:hover .coeur-photo img{transform:scale(1.03)}
.coeur-txt{display:flex;flex-direction:column;justify-content:center;padding:96px clamp(40px,7vw,120px)}
.coeur-tag{display:flex;align-items:center;gap:16px;font:500 12px/1.4 Gantari,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#6E6862;margin:0 0 28px}
.coeur-tag::before{content:"";width:48px;height:1px;background:currentColor}
.coeur-txt h2{font-size:clamp(32px,3.2vw,48px);line-height:1.08;margin:0 0 26px;color:#130F0C;max-width:560px;text-wrap:balance}
.coeur-txt .lead{max-width:460px;color:#55504a;margin:0 0 40px}
.coeur-txt .btn{align-self:flex-start}
@media (max-width:860px){.coeur-g{grid-template-columns:1fr;min-height:0}.coeur-photo{aspect-ratio:4/3}.coeur-txt{padding:56px 24px 72px}}
/* En-tête */
.top{position:sticky;top:0;z-index:20;background:rgba(19,15,12,.97);color:var(--bc);border-bottom:1px solid rgba(249,246,244,.1)}
.top .wrap{display:flex;align-items:center;justify-content:space-between;height:76px;gap:20px}
.top .logo img{height:38px;width:auto}
.top .logo{position:relative;display:inline-block;line-height:0}
.menu{display:flex;gap:28px;align-items:center}
.menu a{text-decoration:none;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#d9d4cb;padding:6px 0;border-bottom:1px solid transparent}
.menu a:hover,.menu a[aria-current]{color:var(--bc);border-color:var(--be)}
.menu .cta{border:1px solid var(--be);padding:10px 16px;color:var(--bc);border-radius:var(--r)}
.menu .cta:hover{background:var(--be);color:var(--nb)}
.burger{display:none;background:none;border:0;color:var(--bc);padding:8px;cursor:pointer}
.menu a.mobile-seul{display:none}
@media (max-width:960px){
  .menu a.mobile-seul{display:block}
  .burger{display:block}
  .menu{display:none;position:absolute;top:100%;left:0;right:0;background:var(--nb);flex-direction:column;align-items:stretch;gap:0;padding:8px 24px 24px;border-bottom:1px solid rgba(249,246,244,.1)}
  .menu.open{display:flex}
  .menu a{padding:14px 0;border-bottom:1px solid rgba(249,246,244,.08)}
  .menu .cta{margin-top:14px;text-align:center}
  .top .logo img{height:32px}
}

/* Héros */
.hero{position:relative;overflow:hidden;background:var(--nb);color:var(--bc)}
.hero .wrap{position:relative;z-index:2;display:grid;grid-template-columns:1.15fr .85fr;align-items:end;gap:40px;min-height:min(88vh,760px);padding-top:64px}
.hero .txt{padding-bottom:96px}
.hero .photo{align-self:end;position:relative}
.hero .photo.detoure img{mask-image:linear-gradient(to bottom,#000 85%,transparent);-webkit-mask-image:linear-gradient(to bottom,#000 85%,transparent);max-height:640px;width:auto;margin:0 auto}
.hero .photo img{width:100%;height:auto;mask-image:radial-gradient(ellipse 62% 75% at 50% 42%,#000 55%,transparent 100%);-webkit-mask-image:radial-gradient(ellipse 62% 75% at 50% 42%,#000 55%,transparent 100%)}
.motif{position:absolute;z-index:1;opacity:.13;pointer-events:none;width:720px;height:auto;aspect-ratio:1;right:-160px;top:-90px}
.hero.small .wrap{grid-template-columns:1fr;min-height:0;padding:96px 24px 80px}
.hero.small .txt{padding:0}
@media (max-width:860px){
  .hero .wrap{grid-template-columns:1fr;min-height:0;padding-top:48px}
  .hero .txt{padding-bottom:8px}
  .hero .photo{max-width:420px;margin:0 auto}
  .motif{width:460px;right:-180px;top:-60px}
}

/* Grilles */
.cols{display:grid;gap:48px;grid-template-columns:1fr 1fr;align-items:center}
.cols.top-al{align-items:start}
@media (max-width:860px){.cols{grid-template-columns:1fr;gap:32px}section{padding:72px 0}}
.figure{position:relative}
.figure img{width:100%;aspect-ratio:1/1;object-fit:cover;background:#1d1814}
.figure .tag{position:absolute;left:-1px;bottom:-1px;background:var(--bc);padding:14px 18px;font:italic 16px "Source Serif 4",Georgia,serif}
.stats{display:flex;gap:40px;flex-wrap:wrap;margin-top:28px;padding-top:24px;border-top:1px solid var(--line)}
.stats b{display:block;font-size:40px;line-height:1;font-weight:600}
.stats span{font-size:14px;color:var(--ch);letter-spacing:.04em}

.v8{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid rgba(249,246,244,.18);border-left:1px solid rgba(249,246,244,.18);margin-top:48px}
.v8 div{padding:28px 24px 32px;border-right:1px solid rgba(249,246,244,.18);border-bottom:1px solid rgba(249,246,244,.18)}
.v8 b{display:block;font:italic 400 15px "Source Serif 4",Georgia,serif;color:var(--gr);margin-bottom:10px}
.v8 h3{font-size:19px;margin:0 0 8px}
.v8 p{font-size:15px;margin:0;color:#bdb7ad}
@media (max-width:960px){.v8{grid-template-columns:1fr 1fr}}
@media (max-width:520px){.v8{grid-template-columns:1fr}}

.phase{display:grid;grid-template-columns:260px 1fr;gap:40px;padding:48px 0;border-top:1px solid var(--line)}
.phase:last-child{border-bottom:1px solid var(--line)}
.phase .lv{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:32px}
.phase h4{margin:0 0 4px;font-size:19px}
.phase .sub{font:italic 16px "Source Serif 4",Georgia,serif;color:var(--ch);margin-bottom:12px}
ul.lst{list-style:none;margin:0;padding:0}
ul.lst li{position:relative;padding:8px 0 8px 22px;border-top:1px solid var(--line);font-size:16px}
ul.lst li:first-child{border-top:0}
ul.lst li::before{content:"";position:absolute;left:0;top:19px;width:10px;height:1px;background:var(--nb)}
.dark ul.lst li{border-color:rgba(249,246,244,.14)}.dark ul.lst li::before{background:var(--be)}
@media (max-width:860px){.phase{grid-template-columns:1fr;gap:16px}}

.steps{counter-reset:s;display:grid;gap:0}
.steps>div{display:grid;grid-template-columns:90px 1fr;gap:24px;padding:28px 0;border-top:1px solid var(--line)}
.steps>div::before{counter-increment:s;content:"0" counter(s);font-size:40px;font-weight:600;line-height:1;color:var(--gr)}
.steps h3{margin-bottom:6px}.steps p{margin:0;color:var(--ch)}
.steps small{font:italic 15px "Source Serif 4",Georgia,serif;color:var(--ch);display:block;margin-bottom:4px}

.cards3{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
@media (max-width:900px){.cards3{grid-template-columns:1fr}}
.quote{background:var(--bc);padding:36px 32px;border:1px solid var(--line);display:flex;flex-direction:column}
.quote p{font:italic 19px/1.55 "Source Serif 4",Georgia,serif;color:var(--nb);flex:1}
.quote .who{font-size:13px;letter-spacing:.14em;text-transform:uppercase;font-weight:600;margin-top:14px}
.quote .who span{display:block;font-weight:400;letter-spacing:.04em;text-transform:none;color:var(--ch);font-size:14px;margin-top:2px}
.ben{display:grid;grid-template-columns:repeat(4,1fr);gap:32px}
.ben div{border-top:1px solid var(--nb);padding-top:18px}
.ben b{font-size:14px;color:var(--ch)}
@media (max-width:900px){.ben{grid-template-columns:1fr 1fr}}

.band{text-align:center}
.band h2{margin:0 auto 14px}
.band .lead{margin:0 auto}
.band .btns{justify-content:center}

/* Propriétés */
.grid{display:grid;gap:28px;grid-template-columns:repeat(auto-fill,minmax(310px,1fr))}
.card{background:#fff;border:1px solid var(--line);text-align:left;padding:0;color:inherit;cursor:pointer;text-decoration:none;display:block;transition:transform .2s,box-shadow .2s;border-radius:var(--r);overflow:hidden}
.card:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(19,15,12,.12)}
.card .ph{aspect-ratio:3/2;background:var(--be);position:relative;overflow:hidden}
.card .ph img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.card:hover .ph img{transform:scale(1.03)}
.badge{position:absolute;top:14px;left:14px;background:var(--bc);color:var(--nb);font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;padding:6px 10px}
.badge.pending{background:var(--nb);color:var(--bc)}
.badge.sold{background:#C8102E;color:#fff}
.hero.b h1{text-transform:none!important;letter-spacing:-.01em;font-weight:400;font-size:clamp(38px,4.1vw,58px);line-height:1.1;margin:0 0 44px}
.hero.b .over{font:500 13px/1.4 Gantari,system-ui,sans-serif!important;letter-spacing:.28em;text-transform:uppercase;color:rgba(249,246,244,.6)!important;font-style:normal;margin:0 0 26px}
.hero.b .txt{align-self:center;padding-bottom:0!important}
.hero.b .wrap{align-items:center;min-height:0!important;padding-top:28px!important;grid-template-columns:1.2fr .8fr}
.hero.b .photo{align-self:end}
.lien-b{display:inline-flex;gap:16px;align-items:center;font:600 13px/1 Gantari,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:inherit;padding-bottom:10px;border-bottom:1px solid currentColor;text-decoration:none;transition:gap .25s}
.lien-b:hover{gap:24px}
.rlp-b{display:block;width:max-content;margin-top:64px}
.rlp-b img{height:60px;width:auto;display:block}
.hero.b .photo.detoure img{max-height:680px}
.hero.b .txt{padding-bottom:40px!important}
@media (max-width:860px){.hero.b .wrap{min-height:0!important;padding-top:56px!important;grid-template-columns:1fr!important;gap:8px}.hero.b .photo{max-width:380px;margin:0 auto;width:100%}.hero.b .txt{padding-bottom:0!important}.hero.b.page .lead{font-size:17px}.hero.b h1{margin-bottom:32px}.rlp-b{margin-top:40px}.rlp-b img{height:50px}}
.hero.b h1 em{font-style:normal;font-family:inherit}
.hero.b.page h1{margin-bottom:24px}
.hero.b.page .lead{color:rgba(249,246,244,.72);font-size:19px;max-width:520px;margin:0}
.hero.b.page .wrap{grid-template-columns:1fr!important;padding-top:76px!important;padding-bottom:72px}
.hero.b.page .txt{max-width:760px}
.hero.b.page .motif{width:760px;top:-150px;transform:none;right:max(-120px,calc((100vw - 1240px)/2 - 120px));opacity:.16}
@media (max-width:860px){.hero.b.page .motif{width:420px;top:-90px;right:-150px}}
@media (max-width:860px){.hero.b.page .wrap{padding-top:52px!important;padding-bottom:48px}}
.cta-eval{background:var(--bc);border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.cta-eval .wrap{display:flex;justify-content:space-between;align-items:flex-end;gap:40px;flex-wrap:wrap}
.cta-eval h2{margin:0 0 14px}.cta-eval .lead{margin:0}
.cta-eval .lien-b{color:var(--nb)}
.prix-ligne{padding:72px 0!important;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.prix-ligne .over{margin-bottom:30px}
.prix-ligne ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);column-gap:48px}
.prix-ligne ul{border-bottom:1px solid var(--line)}.prix-ligne li{display:flex;flex-direction:column;gap:8px;padding:22px 0;border-top:1px solid var(--line)}
.prix-ligne .an{font:300 30px/1 Gantari,system-ui,sans-serif;color:#B0ADA6}
.prix-ligne .nm{font:500 14px/1.35 Gantari,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:var(--nb)}
@media (max-width:860px){.prix-ligne ul{grid-template-columns:1fr 1fr;column-gap:24px}}
.prix-logos{display:flex;align-items:center;gap:44px;margin:0 0 44px;flex-wrap:wrap}.prix-logos img{height:auto}.prix-logos .haut{width:96px}.prix-logos .rond{width:128px}.prix-logos .large{width:180px}
.prix-note{font-size:12px;line-height:1.5;color:#6b6866;margin:22px 0 0}.prix-note a{text-decoration:underline}.prix-note sup{font-size:.6em}
@media (max-width:600px){.prix-logos{display:grid;grid-template-columns:1fr 1fr;gap:28px 20px;justify-items:center}.prix-logos .haut{width:88px}.prix-logos .rond{width:120px}.prix-logos .large{width:100%;max-width:160px}}
.rlp-hero{display:inline-block;margin-bottom:22px}.rlp-hero img{height:52px;width:auto;display:block}
@media (max-width:860px){.rlp-hero img{height:44px}}
.badge.new{left:auto;right:14px;background:#B5532F;color:#fff}
.nphotos{position:absolute;right:14px;bottom:14px;background:rgba(19,15,12,.7);color:var(--bc);font-size:12px;padding:4px 9px}
.card .body{padding:20px 22px 22px}
.price{font-size:26px;font-weight:600;line-height:1.2}
.addr{margin-top:4px;font-weight:500}
.city{color:var(--ch);font-size:15px}
.facts{display:flex;gap:16px;flex-wrap:wrap;margin-top:14px;padding-top:14px;border-top:1px solid var(--line);font-size:14px;color:var(--ch)}
.facts b{color:var(--nb);font-weight:600}
.ptype{margin-top:12px;font:italic 15px "Source Serif 4",Georgia,serif;color:var(--ch)}
.filters{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;padding:22px 0;border-bottom:1px solid var(--line);margin-bottom:36px}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{border:1px solid var(--line);background:transparent;padding:8px 14px;font-size:14px;cursor:pointer;border-radius:var(--r)}
.chip[aria-pressed="true"]{background:var(--nb);color:var(--bc);border-color:var(--nb)}
select{font-size:14px;padding:8px 10px;border:1px solid var(--line);background:#fff;border-radius:var(--r)}
.empty{padding:60px 0;text-align:center;color:var(--ch)}
dialog{border:0;padding:0;width:min(1080px,96vw);max-height:94vh;background:#fff;color:var(--nb);border-radius:var(--r)}
dialog::backdrop{background:rgba(19,15,12,.75)}
.dlg{display:grid;grid-template-columns:1.25fr 1fr;max-height:94vh}
.gal{position:relative;background:var(--nb);min-height:320px}
.gal img{width:100%;height:100%;object-fit:contain;position:absolute;inset:0}
.gal .nav{position:absolute;top:50%;transform:translateY(-50%);width:44px;height:44px;border:0;background:rgba(249,246,244,.92);font-size:24px;line-height:1;cursor:pointer}
.gal .prev{left:12px}.gal .next{right:12px}
.gal .idx{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(19,15,12,.7);color:var(--bc);font-size:13px;padding:4px 10px}
.info{padding:30px 30px 26px;overflow:auto}
.close{position:absolute;top:10px;right:12px;z-index:3;width:40px;height:40px;border:0;background:var(--bc);font-size:24px;cursor:pointer}
.specs{display:grid;grid-template-columns:1fr 1fr;margin:20px 0;border-top:1px solid var(--line)}
.specs div{padding:10px 0;border-bottom:1px solid var(--line);font-size:15px}
.specs span{display:block;color:var(--ch);font-size:12px;letter-spacing:.08em;text-transform:uppercase}
.desc{white-space:pre-line;font-size:15.5px;color:var(--ch)}
.pcta{background:var(--be);padding:20px;margin-top:22px}
.pcta strong{display:block;margin-bottom:14px}
input[type=checkbox]{width:18px!important;height:18px;min-width:18px;flex:0 0 18px;margin-left:0;padding:0}
.pcta .btn{margin:12px 8px 0 0;padding:12px 18px}
.mls{margin-top:14px;font-size:13px;color:var(--ch)}
@media (max-width:800px){.dlg{grid-template-columns:1fr;overflow:auto}.gal{min-height:0;aspect-ratio:4/3}}

/* Contact */
.form{display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}.form input,.form select,.form textarea{min-width:0;width:100%;box-sizing:border-box}
.form label{display:grid;gap:6px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;font-weight:600}
.form input,.form select,.form textarea{padding:14px;border:1px solid var(--line);background:#fff;font-size:16px;letter-spacing:0;text-transform:none;font-weight:400;border-radius:var(--r)}
.form textarea{min-height:140px;resize:vertical}
.form select{appearance:none;-webkit-appearance:none;padding-right:48px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23130F0C' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E") no-repeat right 18px center}
.form .row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}
@media (max-width:600px){.form .row{grid-template-columns:minmax(0,1fr)}}
.note{font-size:14px;color:var(--ch)}
.coord{display:grid;gap:0}
.coord a,.coord div{display:block;padding:18px 0;border-top:1px solid var(--line);text-decoration:none}
.coord span{display:block;font:italic 15px "Source Serif 4",Georgia,serif;color:var(--ch)}
.coord b{font-size:20px;font-weight:600}
.coord .suivez .socrow{display:flex;gap:28px;flex-wrap:wrap;margin:8px 0 0}
.coord .suivez a.socx{display:inline-flex;align-items:center;gap:8px;padding:0;border:0;font-size:18px;font-weight:600;color:var(--nb)}
.coord .suivez a.socx span{display:inline;font:inherit;color:inherit}
.ok{display:none;background:var(--be);padding:14px 16px;font-size:15px}
.docs .ok{background:#fff}
.docs .note{display:block;font-size:14px;color:var(--ch)}

/* Pied */
footer{background:var(--nb);color:#bdb7ad;padding:72px 0 28px;font-size:15px}
footer .g{display:grid;grid-template-columns:1.25fr .8fr 1.25fr .8fr;gap:36px}
.al{display:block;white-space:nowrap}
.coord span.al{font:inherit;font-size:17px;color:var(--nb);font-style:normal}
.socs{display:flex;flex-direction:column;gap:10px}
.soc{display:inline-flex;align-items:center;gap:10px}
.follow{display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;background:var(--warm);border-radius:24px;padding:32px 36px}
.suivez-sec{border-top:0!important}
.suivez-sec+section{border-top:0;padding-top:48px}
.follow-btns{display:flex;gap:12px;flex-wrap:wrap}
.soc-btn{display:inline-flex;align-items:center;gap:10px}
footer a{text-decoration:none;color:#d9d4cb}footer a:hover{color:var(--bc)}
footer h4{color:var(--bc);font-size:13px;letter-spacing:.14em;text-transform:uppercase;margin:0 0 14px}
footer .logo{height:40px;width:auto;margin-bottom:18px}
footer .rlp{height:58px;width:auto;margin-top:6px}
footer ul{list-style:none;margin:0;padding:0}footer li{padding:4px 0}
.prose{}
.prose h2{font-size:24px;margin:40px 0 10px}
.prose ul{padding-left:20px}
.prose li{margin:6px 0}
.prose a{color:inherit}
.etoiles{color:var(--nb);letter-spacing:2px}
.avis-top{display:flex;justify-content:space-between;align-items:flex-end;gap:24px;flex-wrap:wrap;margin-bottom:36px}
.note-g{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.note-g b{font-size:34px;line-height:1}.note-g span:last-child{color:var(--ch);font-size:14px}
.avis-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}
@media (max-width:800px){.avis-grid{grid-template-columns:1fr}}
.prix{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:14px}
.prix div{background:#fff;border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;gap:4px}
.prix b{font-size:22px}.prix span{color:var(--ch);font-size:14px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px}
.kpi{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 22px;display:flex;flex-direction:column;gap:6px}
.kpi span{font-size:13px;color:var(--ch)}.kpi b{font-size:26px;line-height:1.15}
.var{font-size:14px;font-weight:600}.var.up{color:#2F7D4F}.var.dn{color:#B5532F}.var.eq{color:var(--ch)}
.lecture{margin-top:22px;background:var(--warm);border-radius:18px;padding:22px 26px;}
.delais div{background:#fff;border:1px solid var(--line)}
.calc{display:grid;grid-template-columns:1.2fr 1fr;gap:28px;margin-top:28px;align-items:start}
.calc .res{display:grid;gap:12px}
.kpi.big.pos{background:#E7F2EA}.kpi.big.neg{background:#F6E5DD}
@media (max-width:860px){.calc{grid-template-columns:1fr}}
@media (max-width:600px){.kpis{grid-template-columns:1fr 1fr;gap:10px}.kpi{padding:14px 16px}.kpi b{font-size:20px}.delais{grid-template-columns:repeat(3,1fr)!important;gap:8px}.delais div{padding:12px}.delais b{font-size:17px}}
.v8list{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:36px}
.v8list div{background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px 22px}
.v8list b{font:italic 400 15px "Source Serif 4",Georgia,serif;color:var(--ch)}
.v8list h3{margin:4px 0 6px;font-size:19px}.v8list p{margin:0;font-size:15px;color:var(--ch)}
@media (max-width:1000px){.v8list{grid-template-columns:1fr 1fr}}@media (max-width:560px){.v8list{grid-template-columns:1fr}}
.faq{border-top:1px solid var(--line)}
.faq details{border-bottom:1px solid var(--line)}
.faq summary{cursor:pointer;list-style:none;padding:20px 40px 20px 0;position:relative;font-size:18px;font-weight:500}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";position:absolute;right:6px;top:14px;font-size:26px;font-weight:400;color:var(--ch)}
.faq details[open] summary::after{content:"–"}
.faq details p{margin:0 0 22px;color:var(--ch);font-size:16px}
.prem{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:32px}
.prem div{background:#fff;border:1px solid var(--line);border-radius:18px;padding:22px 24px}
.prem h3{margin:0 0 6px;font-size:19px}.prem p{margin:0;font-size:15px;color:var(--ch)}
@media (max-width:960px){.prem{grid-template-columns:1fr 1fr}}@media (max-width:560px){.prem{grid-template-columns:1fr}}
.defs{display:grid;grid-template-columns:1fr 1fr;gap:0 40px}
.defs div{border-top:1px solid var(--line);padding:18px 0}
.defs b{display:block;font-size:17px;margin-bottom:4px}.defs span{color:var(--ch);font-size:15px}
@media (max-width:700px){.defs{grid-template-columns:1fr}}
.menu a{white-space:nowrap}
@media (min-width:961px) and (max-width:1400px){.menu{gap:20px}.menu a{letter-spacing:.1em}}
@media (min-width:961px) and (max-width:1120px){.menu{gap:13px}.menu a{letter-spacing:.04em;font-size:12px}.menu .cta{padding:9px 12px}}
.facon .tile h3{font:italic 400 24px/1.25 "Source Serif 4",Georgia,serif}
/* Propriétés : tuiles pleine largeur comme à l'accueil */
.grid.tuiles{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.tuiles .card{position:relative;display:block;width:100%;max-width:none;margin:0;font:inherit;cursor:pointer;height:clamp(420px,40vw,600px);border:0;border-radius:0;background:#130F0C;color:#F9F6F4;overflow:hidden;padding:0;text-align:left;box-shadow:none!important;transform:none!important}
.tuiles .card .ph{position:absolute;inset:0;aspect-ratio:auto;height:auto}
.tuiles .card .ph img{width:100%;height:100%;object-fit:cover;filter:brightness(.85);opacity:1;transition:transform 1.4s ease}
.tuiles .card:hover .ph img{transform:scale(1.06)}
.tuiles .card::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,15,12,0) 35%,rgba(19,15,12,.82));pointer-events:none;z-index:1}
.tuiles .card .body{position:absolute;left:40px;right:40px;bottom:42px;z-index:2;padding:0;background:none;display:flex;flex-direction:column}
.tuiles .card .ptype{order:-1;font:500 12px/1 Gantari,system-ui,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:rgba(249,246,244,.75)}
.tuiles .card .price{font:600 clamp(28px,2.6vw,38px)/1.05 Gantari,system-ui,sans-serif;margin:14px 0 10px;color:#F9F6F4}
.tuiles .card .addr{font:400 16px/1.5 Gantari,system-ui,sans-serif;color:rgba(249,246,244,.88)}
.tuiles .card .city{font-size:14px;color:rgba(249,246,244,.7)}
.tuiles .card .facts{display:flex;gap:16px;margin-top:14px;font-size:13px;color:rgba(249,246,244,.8);border:0;padding:0}
.tuiles .card .facts b{color:#F9F6F4}
.tuiles .card .badge{position:absolute;top:28px;left:40px;z-index:3;font:600 11px/1 Gantari,system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#F9F6F4;border:1px solid rgba(249,246,244,.7);padding:9px 14px;background:rgba(19,15,12,.25)}
.tuiles .card .badge.new{left:auto;right:28px;background:#F9F6F4;color:#130F0C;border-color:#F9F6F4}
.tuiles .card .badge.sold{background:#b3261e;border-color:#b3261e}
.tuiles .card .badge.vid{top:28px!important;bottom:auto!important;left:auto!important;right:28px!important;width:auto!important;max-width:max-content}.tuiles .card .badge.new~.badge.vid{top:72px!important}
.tuiles .card .nphotos{position:absolute;right:28px;bottom:28px;z-index:3;font-size:12px;color:rgba(249,246,244,.75)}
.tuiles .card video.boucle{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.tuiles .empty{grid-column:1/-1;padding:60px 24px;text-align:center}
@media (max-width:900px){.grid.tuiles{grid-template-columns:1fr 1fr}}
@media (max-width:600px){.grid.tuiles{grid-template-columns:1fr}.tuiles .card .body{left:24px;right:24px;bottom:30px}.tuiles .card .badge{left:24px}}
.evalform{background:#fff;border:1px solid var(--line);border-radius:22px;padding:36px 40px}
#recherche .entete-rech,#recherche-immeuble .entete-rech{max-width:760px;margin-bottom:36px}
.evalform .evh{margin:14px 0 0;font-size:20px;padding-top:14px;border-top:1px solid var(--line)}.evalform .evh:first-child{border:0;padding-top:0;margin-top:0}
.form .row3{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.form .row4{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}.form .row5{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.form .span2{grid-column:span 2}
.evalform label{min-width:0}.evalform input:not([type=checkbox]),.evalform select,.evalform textarea{width:100%;min-width:0;box-sizing:border-box}
.grp .glab{display:block;font-size:13px;letter-spacing:.1em;text-transform:uppercase;font-weight:600;margin-bottom:8px}
.chks{display:flex;flex-wrap:wrap;gap:10px}.form .chk{display:inline-flex;align-items:center;gap:8px;text-transform:none;letter-spacing:0;font-weight:400;font-size:15px;border:1px solid var(--line);border-radius:999px;padding:8px 14px;background:var(--bc)}
@media (max-width:900px){.form .row3,.form .row4,.form .row5{grid-template-columns:1fr 1fr}.form .span2{grid-column:span 2}}
@media (max-width:600px){.form .row3,.form .row4{grid-template-columns:1fr}.form .span2{grid-column:auto}.evalform{padding:22px 18px}}
@media (max-width:600px){.evalform{padding:20px}}
.cards3 .quote .etoiles{display:block;margin-bottom:8px}
footer .legal{margin-top:56px;padding-top:22px;border-top:1px solid rgba(249,246,244,.12);display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:13px;color:#8f8a82}
@media (max-width:860px){footer .g{grid-template-columns:1fr}}
.apercu{background:var(--be);color:var(--nb);text-align:center;padding:8px 16px;font-size:14px}

/* ---- Touche chaleureuse ---- */
:root{--r:14px;--warm:#EFE9DD}
body{background:var(--bc)}
h1{text-transform:none;letter-spacing:-.02em;font-size:clamp(36px,5.4vw,60px)}
h1 em,h2 em{font-family:"Source Serif 4",Georgia,serif;font-style:italic;font-weight:400}
.btn{border-radius:999px;letter-spacing:.06em;padding:14px 24px}
.menu .cta{border-radius:999px}
.menu a.lang{border:1px solid rgba(249,246,244,.35);border-radius:999px;padding:6px 10px;font-size:12px;letter-spacing:.1em}
.menu a.lang:hover{border-color:var(--be)}
@media (max-width:960px){.menu a.lang{align-self:flex-start;margin-top:12px;padding:6px 14px}}
.hero.light{background:var(--warm);color:var(--nb)}
.hero.light .lead{color:var(--ch)}
.hero.light .over{color:var(--ch)}
.hero.light .wrap{min-height:0;padding-top:72px;align-items:center}
.hero.light .txt{padding-bottom:72px}
.hero.light .photo{align-self:center;padding:0 0 56px}
.hero.light .photo{position:relative;align-self:center;padding:0 0 56px}
.hero.light .photo .arch{border-radius:220px 220px 24px 24px;background:#DCD3C1;overflow:hidden;aspect-ratio:4/5;display:flex;align-items:flex-end;justify-content:center;box-shadow:0 30px 60px rgba(19,15,12,.14)}
.hero.light .photo img{mask-image:none;-webkit-mask-image:none;width:100%;height:auto;display:block}
.hero.light .txt{padding-bottom:96px}
@media (max-width:860px){.hero.light .txt{padding-bottom:16px}.hero.light .photo{max-width:340px;padding-bottom:40px}}
.hero.light .motif{filter:invert(1);opacity:.06}
.hero.light.small{background:var(--warm)}
.hero.light.small .wrap{padding:48px 24px 40px}
.hero.dark:not(.small){padding:0}
.hero.dark:not(.small) .wrap{min-height:0;padding-top:40px}
.hero.dark:not(.small) .txt{padding-bottom:72px}
@media (max-width:860px){.hero.dark:not(.small) .txt{padding-bottom:8px}.hero.dark:not(.small) .wrap{padding-top:28px;gap:16px}}
.hero.light.small{padding:0}
.hero.light.small .txt{padding:0}
.hero.light.small h1{margin:.1em 0 .25em}
.hero.light.small .lead{margin:0}
.hero.light.small+section{padding-top:56px}
@media (max-width:860px){.hero.light.small .wrap{padding:32px 20px 28px}.hero.light.small+section{padding-top:40px}}
section+section{border-top:1px solid var(--line)}
.beige+section,section[style*=warm]+section{border-top:0}
.figure img{border-radius:24px}
.figure .tag{border-radius:0 14px 0 24px}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.tile{background:#fff;border-radius:22px;padding:30px 28px;text-decoration:none;display:flex;flex-direction:column;gap:8px;border:1px solid var(--line);transition:transform .2s,box-shadow .2s}
.tile:hover{transform:translateY(-3px);box-shadow:0 18px 40px rgba(19,15,12,.10)}
.tile .ic{width:48px;height:48px;border-radius:50%;background:var(--warm);display:grid;place-items:center;margin-bottom:6px}
.tile h3{margin:0;font-size:22px}.tile p{margin:0;color:var(--ch);font-size:16px}
.tile .go{margin-top:auto;padding-top:10px;font-size:14px;font-weight:600}
@media (max-width:860px){.tiles{grid-template-columns:1fr}}
.chipsv8{display:flex;flex-wrap:wrap;gap:10px;margin-top:24px}
.chipsv8 span{background:#fff;border:1px solid var(--line);border-radius:999px;padding:9px 16px;font-size:15px}
.chipsv8 b{font:italic 400 15px "Source Serif 4",Georgia,serif;color:var(--ch);margin-right:6px}
.quote{border-radius:22px;background:#fff}
.card{border-radius:18px}
.steps3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;counter-reset:s}
.steps3>div{background:#fff;border-radius:22px;padding:28px;border:1px solid var(--line)}
.steps3>div::before{counter-increment:s;content:counter(s);display:grid;place-items:center;width:40px;height:40px;border-radius:50%;background:var(--nb);color:var(--bc);font-weight:600;margin-bottom:14px}
.steps3 h3{margin:0 0 6px}.steps3 p{margin:0;color:var(--ch);font-size:16px}
@media (max-width:860px){.steps3{grid-template-columns:1fr}}
.cta-warm{background:var(--warm);border-radius:28px;padding:56px 40px;text-align:center}
.cta-warm h2{margin:0 auto 10px}
.cta-warm[style*="text-align:left"] h2{margin:0 0 12px}
@media (max-width:860px){.cta-warm[style*="grid"]{grid-template-columns:1fr!important;padding:36px 24px}}.cta-warm .lead{margin:0 auto}.cta-warm .btns{justify-content:center}
.pill{display:inline-block;background:#fff;border-radius:999px;padding:6px 14px;font-size:14px;margin-bottom:16px;border:1px solid var(--line)}
section{padding:80px 0}

/* Fiche : photo en haut, texte en bas */
dialog#dlg{overflow-y:auto;overflow-x:hidden;max-width:100vw}dialog#dlg .info{overflow-wrap:break-word}
#dlg .dlg{display:block;max-height:none}
#dlg .gal{min-height:0;aspect-ratio:16/9;background:var(--nb)}
#dlg .gal img{object-fit:cover}
#dlg .thumbs{position:relative;display:flex;gap:6px;overflow-x:auto;padding:8px;background:var(--nb);scrollbar-width:thin}
#dlg .thumbs img{width:84px;height:56px;object-fit:cover;border-radius:6px;opacity:.55;cursor:pointer;flex:none;transition:opacity .2s}
#dlg .thumbs img.on,#dlg .thumbs img:hover{opacity:1}
#dlg .info{display:grid;grid-template-columns:1.35fr 1fr;gap:32px;padding:28px 32px 32px;overflow:visible}
#dlg .info .side .pcta:first-child{margin-top:0}
.details{margin-top:24px}
@media (min-width:801px){#dlg .side{position:sticky;top:16px;align-self:start}}
.dsec{border-top:1px solid var(--line);padding:18px 0 6px}
.dsec h4{margin:0 0 12px;font-size:17px;font-weight:600}
.dsec dl{display:grid;grid-template-columns:1fr 1fr;gap:10px 24px;margin:0}
.dsec dl div{display:flex;flex-direction:column}
.dsec dt{font-size:12.5px;color:var(--ch);letter-spacing:.02em}
.dsec dd{margin:0;font-size:15px}
.dtxt{white-space:pre-line;font-size:15px;color:var(--ch);margin:0 0 12px}
.dtab{overflow-x:auto;margin-bottom:12px}
.dtab table{width:100%;border-collapse:collapse;font-size:14.5px}
.dtab th{text-align:left;font-weight:500;font-size:12.5px;color:var(--ch);padding:6px 10px 6px 0;border-bottom:1px solid var(--line)}
.dtab td{padding:7px 10px 7px 0;border-bottom:1px solid var(--line);vertical-align:top}
.dtab tr.lv td{font-weight:600;padding-top:12px;border-bottom:0}
.vac{display:inline-block;font-size:11px;background:#E7F2EA;border-radius:999px;padding:1px 8px;margin-left:4px}
.tags{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.tags span{background:var(--warm);border-radius:999px;padding:4px 12px;font-size:14px}
@media (max-width:560px){.dsec dl{grid-template-columns:1fr}}
.mlslink{display:inline-block;margin-top:16px;padding:10px 16px;border:1px solid var(--line);border-radius:999px;text-decoration:none;color:var(--nb);font-size:14px;transition:background .2s}
.mlslink:hover{background:var(--warm)}
#dlg .close{position:sticky;top:10px;float:right;margin:10px 12px -50px 0;border-radius:50%;box-shadow:0 4px 14px rgba(0,0,0,.2)}
@media (max-width:800px){#dlg .gal{aspect-ratio:4/3}#dlg .info{grid-template-columns:minmax(0,1fr);padding:22px 20px}#dlg .info>*{min-width:0}}
/* ===== En-tête : menu court + hamburger (déc. 2026) ===== */
.top .wrap{gap:28px}
.top .logo{flex:0 0 auto}
.top .logo img{height:38px;width:auto;max-width:none}
.top .menu{display:flex;gap:30px;align-items:center;margin-left:auto;position:static;background:none;padding:0;border:0;flex-direction:row}
.top .outils{display:flex;align-items:center;gap:18px}
.top .outils a.lang{text-decoration:none;font-size:12px;letter-spacing:.12em;color:#d9d4cb;border:1px solid rgba(249,246,244,.35);padding:6px 10px}
.top .outils a.lang:hover{border-color:var(--be);color:var(--bc)}
.top .outils .cta{text-decoration:none;font-size:13px;letter-spacing:.14em;text-transform:uppercase;border:1px solid var(--be);padding:10px 16px;color:var(--bc);white-space:nowrap}
.top .outils .cta:hover{background:var(--be);color:var(--nb)}
.top .burger{display:flex;align-items:center;gap:12px;background:none;border:0;color:var(--bc);padding:8px 0 8px 4px;cursor:pointer;font:500 12px/1 Gantari,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase}
.top .burger .b-txt{display:none}
.top .b-ico{position:relative;width:26px;height:14px;display:block}
.top .b-ico i{position:absolute;left:0;right:0;height:1.5px;background:currentColor;transition:transform .35s ease,opacity .2s,top .35s ease}
.top .b-ico i:nth-child(1){top:0}.top .b-ico i:nth-child(2){top:6px;left:8px}.top .b-ico i:nth-child(3){top:12px}
.nav-ouvert .top .b-ico i:nth-child(1){top:6px;transform:rotate(45deg)}
.nav-ouvert .top .b-ico i:nth-child(2){opacity:0}
.nav-ouvert .top .b-ico i:nth-child(3){top:6px;transform:rotate(-45deg)}
.top .menu a.mobile-seul{display:none}
.pn-voile{display:none}
.pn-liens li.pn-mobile{display:none}
.pn-no .pn-c{display:none}
.panneau-nav{position:fixed;z-index:19;background:var(--nb);color:var(--bc);visibility:hidden;opacity:0;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.7,.2,1),visibility 0s .45s;overflow:auto}
.nav-ouvert .panneau-nav{visibility:visible;opacity:1;transform:none;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.7,.2,1)}
.pn-sur{font:500 11px/1 Gantari,system-ui,sans-serif;letter-spacing:.24em;text-transform:uppercase;color:var(--gr);margin:0 0 26px;display:flex;align-items:center;gap:14px}
.pn-sur::after{content:"";height:1px;width:48px;background:currentColor;opacity:.6}
.pn-liens{list-style:none;margin:0;padding:0}
.pn-liens a{display:flex;align-items:baseline;gap:18px;text-decoration:none;color:var(--bc);transition:color .2s,padding .3s}
.pn-liens a:hover{color:var(--gr)}
.pn-liens a[aria-current]{color:var(--gr)}
.pn-no{font:400 11px/1 Gantari,system-ui,sans-serif;letter-spacing:.12em;color:var(--gr);min-width:20px}
.pn-pied{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;border-top:1px solid rgba(249,246,244,.14);padding-top:22px;margin-top:34px}
.pn-coord a{display:block;text-decoration:none;color:#d9d4cb;font-size:15px;line-height:1.9}
.pn-coord a:hover{color:var(--bc)}
.pn-lang a.lang{display:none;text-decoration:none;font-size:12px;letter-spacing:.12em;color:#d9d4cb;border:1px solid rgba(249,246,244,.35);padding:6px 12px}
/* Variante A : panneau déroulant sous l'en-tête */
.nav-deroulant .panneau-nav{top:var(--haut-nav,76px);left:0;right:0;max-height:calc(100vh - var(--haut-nav,76px));transform:translateY(-12px);border-bottom:1px solid rgba(249,246,244,.1)}
.nav-deroulant .pn-in{max-width:1240px;margin:0 auto;padding:14px 40px 36px}
.nav-deroulant .pn-liens{display:grid;grid-template-columns:repeat(3,1fr);gap:0 48px}
.nav-deroulant .pn-liens a{font:400 24px/1.2 Gantari,system-ui,sans-serif;padding:18px 0;border-bottom:1px solid rgba(249,246,244,.1)}
.nav-deroulant .pn-liens a:hover{padding-left:6px}
.nav-ouvert .nav-deroulant .pn-voile{display:block;position:fixed;inset:var(--haut-nav,76px) 0 0 0;background:rgba(19,15,12,.45);z-index:18}
/* Variante B : tiroir latéral à droite */
.nav-tiroir .panneau-nav{top:0;right:0;bottom:0;width:min(460px,100vw);transform:translateX(100%);border-left:1px solid rgba(249,246,244,.1);z-index:25}
.nav-tiroir .pn-in{min-height:100%;display:flex;flex-direction:column;padding:120px 52px 44px}
.nav-tiroir .pn-liens a{font:400 28px/1.15 Gantari,system-ui,sans-serif;padding:13px 0}
.nav-tiroir .pn-liens a:hover{padding-left:8px}
.nav-tiroir .pn-pied{margin-top:auto}
.pn-fermer{display:none}
.nav-tiroir .pn-fermer{display:flex;align-items:center;gap:14px;align-self:flex-end;background:none;border:0;color:var(--bc);cursor:pointer;font:500 12px/1 Gantari,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;padding:8px 0;margin:-84px 0 60px}
.pn-fermer .f-ico{position:relative;width:20px;height:20px;display:block}
.pn-fermer .f-ico i{position:absolute;left:0;right:0;top:9px;height:1.5px;background:currentColor;transform:rotate(45deg)}.pn-fermer .f-ico i+i{transform:rotate(-45deg)}
.nav-ouvert .nav-tiroir .pn-voile{display:block;position:fixed;inset:0;background:rgba(19,15,12,.55);z-index:24;backdrop-filter:blur(2px)}
/* Variante C : plein écran éditorial */
.nav-plein .burger .b-txt{display:inline}
.nav-plein .panneau-nav{inset:var(--haut-nav,76px) 0 0 0;transform:translateY(-8px)}
.nav-plein .pn-in{max-width:1240px;margin:0 auto;padding:64px 24px 48px;min-height:100%;display:flex;flex-direction:column}
.nav-plein .pn-liens{display:grid;grid-template-columns:1fr 1fr;gap:0 80px}
.nav-plein .pn-liens a{font:italic 400 clamp(30px,3.4vw,46px)/1.15 "Source Serif 4",Georgia,serif;padding:14px 0;border-bottom:1px solid rgba(249,246,244,.1)}
.nav-plein .pn-liens a:hover{padding-left:10px}
.nav-plein .pn-no{font-style:normal}
.nav-plein .pn-pied{margin-top:auto}
.nav-ouvert{overflow:hidden}
.nav-ouvert .top .panneau-nav{transform:none}
@media (min-width:961px) and (max-width:1180px){.top .menu{gap:20px}.top .menu a{letter-spacing:.1em;font-size:12px}.top .wrap{gap:20px}.top .outils{gap:14px}.top .logo img{height:32px}}
@media (max-width:960px){
  .top .menu{display:none}
  .top .outils>a.lang,.top .outils .cta{display:none}
  .top .burger{display:flex}
  .top .logo img{height:32px}
  .pn-lang a.lang{display:inline-block}
  .pn-liens li.pn-mobile{display:block}
  .pn-no .pn-o{display:none}.pn-no .pn-c{display:inline}
  .nav-deroulant .pn-liens,.nav-plein .pn-liens{grid-template-columns:1fr}
  .nav-deroulant .pn-in{padding:6px 24px 32px}.nav-plein .pn-in{padding:28px 24px 36px}
  .nav-deroulant .pn-liens a{font-size:22px;padding:15px 0}
  .nav-plein .pn-liens a{font-size:30px;padding:11px 0}
  .nav-tiroir .pn-in{padding:96px 28px 36px}
  .nav-tiroir .pn-liens a{font-size:24px;padding:11px 0}
  .nav-tiroir .pn-fermer{margin:-72px 0 40px}
}
@media (max-width:420px){.top .logo img{height:28px}}

`;


const SECTEURS = ["Chambly", "Carignan", "La Prairie", "Saint-Jean-sur-Richelieu", "Saint-Hubert", "Longueuil", "Brossard", "Mont-Saint-Hilaire", "Beloeil"];
const PRIX = [
  ["Cercle Sélect", "2026"], ["Top 5 % national", "2026"], ["Top 10 % national", "2026"], ["Attestation Diamant", "2026"],
  ["Rubis", "2025"], ["Top 5 % national", "2022"], ["Rubis", "2022"], ["Prix Diamant rouge", "2021"],
  ["Attestation Diamant", "2020"], ["Attestation Platine de directeur", "2019"], ["Palme d'or du président", "2018"],
];
function jsonLd(cfg) {
  const c = cfg.courtier, r = cfg.reseaux || {};
  const site = cfg.page?.domainePersonnalise ? "https://" + cfg.page.domainePersonnalise + "/" : (c.siteWeb || "");
  const data = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: "Gilles Jr. Dulude, courtier immobilier résidentiel et commercial",
    alternateName: ["Gilles Dulude", "Gilles Jr Dulude", "Équipe Dulude Immobilier"],
    description: "Courtier immobilier résidentiel et commercial sur la Rive-Sud de Montréal, spécialisé en propriétés résidentielles et en immeubles à revenus (plex). Ancien entrepreneur général avec 10 ans d'expérience en construction et rénovation.",
    url: site, image: site + "assets/gilles-apropos.jpg",
    telephone: c.telephone, email: c.courriel,
    address: { "@type": "PostalAddress", streetAddress: "559, rue Pierre-Caisse", addressLocality: "Saint-Jean-sur-Richelieu", addressRegion: "QC", postalCode: "J3A 1P1", addressCountry: "CA" },
    parentOrganization: { "@type": "RealEstateAgent", name: "Royal LePage Distinction" },
    areaServed: SECTEURS.map((v) => ({ "@type": "City", name: v })),
    knowsAbout: ["Vente de propriétés résidentielles", "Achat de propriété", "Immeubles à revenus", "Duplex, triplex et plex", "Évaluation de propriété", "Construction et rénovation"],
    award: PRIX.map(([n, y]) => `${n} Royal LePage ${y}`),
    knowsLanguage: ["fr", "en"],
    slogan: "Courtier immobilier résidentiel et commercial sur la Rive-Sud de Montréal",
    employee: { "@type": "Person", name: "Gilles Jr. Dulude", jobTitle: "Courtier immobilier résidentiel et commercial", worksFor: { "@type": "RealEstateAgent", name: "Royal LePage Distinction" }, knowsLanguage: ["fr", "en"] },
    sameAs: [r.facebook, r.instagram, "https://www.royallepage.ca/fr/agent/quebec/st-jean-sur-richelieu/gilles-jr-dulude/53410/"].filter(Boolean),
  };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

const AVIS_GOOGLE = [
  ["Grâce au travail de toute son équipe, notre maison s'est vendue très rapidement. Nous recommandons Gilles Jr. Dulude sans hésitation à toute personne qui cherche un courtier immobilier professionnel, disponible, efficace et humain.", "Laurence L.", "2026"],
  ["Toujours un plaisir de faire affaire avec Junior et ce depuis maintes années. Pour une expérience sans tracas, juste, agréable et sereine, il est vraiment le courtier immobilier à contacter et en plus, il a les plus belles pancartes en ville !", "France A.", "Janvier 2025"],
  ["Super équipe, confiance entière.", "Lise C.", "Décembre 2023"],
  ["Une équipe authentique, efficace et qui travaille pour vous! N'hésitez pas à les contacter.", "YOMA", "Janvier 2023"],
];
const AVIS_URL = "https://www.google.com/search?q=%C3%89quipe+Dulude+-+Immobilier";
const avisGoogle = () => `<section><div class="wrap">
  <div class="avis-top"><div><p class="over">Avis Google</p><h2>Ce que mes clients <em>en disent.</em></h2></div>
  <div class="note-g"><b>5,0</b><span class="etoiles" aria-label="5 étoiles sur 5">★★★★★</span><span>${AVIS_GOOGLE.length} avis sur Google</span></div></div>
  <div class="avis-carrousel" data-carrousel>${AVIS_GOOGLE.map(([q, n], i) => `<figure${i ? " hidden" : ""}><div class="et">★★★★★</div><blockquote>« ${q} »</blockquote><figcaption>${n} · Avis Google</figcaption></figure>`).join("")}<nav><button type="button" data-prec aria-label="Avis précédent">←</button><span data-pos>1 / ${AVIS_GOOGLE.length}</span><button type="button" data-suiv aria-label="Avis suivant">→</button></nav></div>${CARROUSEL_JS}
  <p style="margin-top:28px"><a class="btn ghost" href="${AVIS_URL}" target="_blank" rel="noopener">Voir les avis sur Google</a></p>
</div></section>`;

const prixSection = () => `<section class="prix-ligne"><div class="wrap">
  <p class="over">Distinctions Royal LePage</p>
  <div class="prix-logos">${DISTINCTIONS.prix.map((x) => `<img class="${x.haut ? "haut" : x.large ? "large" : "rond"}" src="assets/prix/${x.logo}" alt="${x.nom} ${DISTINCTIONS.annee}" loading="lazy" decoding="async">`).join("")}</div>
  <ul>${PRIX.map(([n, y]) => `<li><span class="an">${y}</span><span class="nm">${n}</span></li>`).join("")}</ul>
  ${NOTE_RLP("prix-note")}
</div></section>`;

function head(cfg, title, desc, extra = "") {
  return `<!DOCTYPE html>
<html lang="fr-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="courtier immobilier résidentiel et commercial, courtier immobilier Rive-Sud, immeubles à revenus, plex, Saint-Jean-sur-Richelieu, Chambly, Carignan, La Prairie, Royal LePage Distinction">
<meta property="og:site_name" content="Gilles Jr. Dulude, courtier immobilier résidentiel et commercial">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://gillesdulude.com/assets/partage.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://gillesdulude.com/assets/partage.jpg">
${jsonLd(cfg)}${extra}
<link rel="icon" href="assets/favicon.png?v=2">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gantari:wght@400;500;600&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;1,8..60,400&display=swap" rel="stylesheet">
<style>${CSS}${CSS_EPURE}</style>
</head>
<body>`;
}

function header(cfg, current) {
  const cur = (f) => (f === current ? ' aria-current="page"' : "");
  const visibles = PAGES.filter((p) => p.visible).map((p) => `<a href="${p.file}"${cur(p.file)}>${p.nav}</a>`).join("");
  const panneau = [["vendre.html", "Vendre"], ["acheter.html", "Acheter"], ["investir.html", "Investir"], ["marche.html", "Marché"], ["proprietes.html", "Propriétés"], ["blogue.html", "Blogue"], ["a-propos.html", "À propos"], ["evaluation.html", "Évaluation gratuite"], ["contact.html", "Contact", "pn-mobile"], ["galerie.html", "Galerie"]];
  // Numéro au cellulaire (toutes les entrées) et à l'ordi (sans les entrées pn-mobile)
  const no = (n) => String(n).padStart(2, "0");
  let nOrdi = 0;
  const tous = panneau.map(([f, nom, cl], i) => { if (!cl) nOrdi++; const num = cl || nOrdi === i + 1 ? no(i + 1) : `<span class="pn-o">${no(nOrdi)}</span><span class="pn-c">${no(i + 1)}</span>`; return `<li${cl ? ` class="${cl}"` : ""}><a href="${f}"${cur(f)}><span class="pn-no">${num}</span>${nom}</a></li>`; }).join("");
  const c = cfg.courtier || {};
  const coord = [c.telephone ? `<a href="${telHref(c.telephone)}">${esc(c.telephone)}</a>` : "", c.courriel ? `<a href="mailto:${esc(c.courriel)}">${esc(c.courriel)}</a>` : ""].join("");
  return `{{APERCU}}
<header class="top nav-${NAV_VARIANTE}"><div class="wrap">
  <a class="logo" href="index.html" aria-label="Accueil"><img src="assets/logo-h-light.png" alt="Gilles Jr. Dulude, courtier immobilier résidentiel et commercial" width="308" height="38"></a>
  <nav class="menu" aria-label="Navigation">${visibles}</nav>
  <div class="outils">{{LANG}}<a class="cta" href="contact.html"${cur("contact.html")}>Contact</a>
  <button class="burger" type="button" aria-label="Menu" aria-expanded="false" aria-controls="panneau-nav" onclick="navBascule()"><span class="b-txt">Menu</span><span class="b-ico" aria-hidden="true"><i></i><i></i><i></i></span></button></div>
</div>
<div class="pn-voile" onclick="navBascule(false)"></div>
<div class="panneau-nav" id="panneau-nav"><div class="pn-in">
  <button class="pn-fermer" type="button" aria-label="Fermer" onclick="navBascule(false)"><span>Fermer</span><span class="f-ico" aria-hidden="true"><i></i><i></i></span></button>
  <ul class="pn-liens">${tous}</ul>
  <div class="pn-pied"><div class="pn-coord">${coord}</div><div class="pn-lang">{{LANG}}</div></div>
</div></div>
<script>function navBascule(o){const h=document.documentElement,t=document.querySelector(".top");if(o===undefined)o=!h.classList.contains("nav-ouvert");h.style.setProperty("--haut-nav",Math.max(0,t.getBoundingClientRect().bottom)+"px");h.classList.toggle("nav-ouvert",o);document.querySelector(".top .burger").setAttribute("aria-expanded",o)}document.addEventListener("keydown",e=>{if(e.key==="Escape")navBascule(false)})</script>
</header>`;
}


// ---------- Réseaux sociaux ----------
const ICO_FB = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21h2.9z"/></svg>';
const ICO_IG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/></svg>';
function socialLinks(cfg, cls = "soc") {
  const r = cfg.reseaux || {};
  const a = [];
  if (r.facebook) a.push(`<a class="${cls}" href="${esc(r.facebook)}" target="_blank" rel="noopener">${ICO_FB}<span>Facebook</span></a>`);
  if (r.instagram) a.push(`<a class="${cls}" href="${esc(r.instagram)}" target="_blank" rel="noopener">${ICO_IG}<span>Instagram</span></a>`);
  return a.join("");
}
function suivezMoi(cfg) {
  if (!cfg.reseaux) return "";
  return `<section class="suivez-sec" style="padding:0"><div class="wrap"><div class="follow">
  <div><p class="over" style="margin:0 0 6px">Suivez-moi</p><h3 style="margin:0">Mes nouvelles propriétés et mes conseils immobiliers.</h3></div>
  <div class="follow-btns">${socialLinks(cfg, "btn soc-btn")}</div>
</div></div></section>`;
}

function footer(cfg, { sansClavardage = false } = {}) {
  const c = cfg.courtier;
  const modal = cfg.rendezVous ? `<dialog id="rdv" aria-label="Prendre rendez-vous" style="width:min(760px,96vw)"><button class="close" aria-label="Fermer" onclick="this.closest('dialog').close()">×</button><div class="rdv-tete"><p class="over">Prendre rendez-vous</p><h3>Choisissez le moment qui vous convient</h3><div id="rdvbox"></div></div></dialog>
<script>(()=>{const d=document.getElementById("rdv"),box=document.getElementById("rdvbox");
document.addEventListener("click",e=>{const a=e.target.closest("a[data-rdv]");if(!a||!d.showModal||matchMedia("(max-width:760px)").matches)return;e.preventDefault();
if(!box.firstChild)box.innerHTML=${JSON.stringify(rdvFrame(cfg.rendezVous, 700))};d.showModal()});
d.addEventListener("click",e=>{if(e.target===d)d.close()})})();</script>
<script src="https://link.avaclient.com/js/form_embed.js" async></script>` : "";
  const y = new Date().getFullYear();
  const chat = cfg.clavardage && !sansClavardage ? `<script src="https://widgets.leadconnectorhq.com/loader.js" data-resources-url="https://widgets.leadconnectorhq.com/chat-widget/loader.js" data-widget-id="${esc(cfg.clavardage)}"></script>` : "";
  return modal + chat + BOUCLES_JS + ANTI_ROBOT_JS + piedDePage(cfg, "", { horizon: true });
}

const end = `${MOTION_JS}</body></html>`;

// ---------- Fragments partagés ----------

const V8 = [
  ["V1", "Vérité brute", "On part avec le vrai, sans filtre. Forces, défauts, ce qui peut nuire à la vente."],
  ["V2", "Vision marché", "Votre rue, votre quartier, vos comparables et les acheteurs actifs en ce moment."],
  ["V3", "Valeur stratégique", "Le bon prix, celui qui crée de la demande plutôt que de la faire fuir."],
  ["V4", "Valorisation intelligente", "Maximiser sans surinvestir. Chaque dollar investi doit rapporter."],
  ["V5", "Visibilité maximale", "Photos, vidéo et campagnes ciblées qui attirent les bons acheteurs."],
  ["V6", "Volume d'acheteurs", "Visiteurs qualifiés, visites bien gérées et pression sur la demande."],
  ["V7", "Verrouillage négociation", "Chaque offre est travaillée : prix, conditions, délais, inclusions."],
  ["V8", "Vendu optimal", "Une transaction sécurisée jusqu'au notaire, sans surprise de dernière minute."],
];

const v8Grid = () => `<div class="v8">${V8.map(([n, t]) => `<div><b>${n}</b><h3 style="margin:0">${t}</h3></div>`).join("")}</div>`;
const RDV = (cfg) => cfg.rendezVous || "contact.html?sujet=evaluation";
const rdvAttrs = (cfg) => (cfg.rendezVous ? ' target="_blank" rel="noopener" data-rdv' : "");
let rdvN = 0;
// Le script d'Ava (form_embed.js) ajuste la hauteur seulement si l'iframe a un id « <id du calendrier>_<numéro> ».
const rdvFrame = (url, h = 760) => `<iframe src="${esc(url)}" id="${esc(String(url).split("/").filter(Boolean).pop())}_${Date.now()}${++rdvN}" title="Prendre rendez-vous avec Gilles Jr. Dulude" style="width:100%;min-height:${h}px;border:0;background:#F9F6F4"></iframe>`;

const TEMOIGNAGES = [
  ["Une aventure que nous trouvions intimidante a été grandement simplifiée. Notre maison s'est vendue en 12 jours au prix demandé.", "Patricia D.", "Vendue en 12 jours"],
  ["Attentif, patient et très professionnel. Il nous a guidés à chaque étape et nous avons vendu en toute confiance.", "Nathalie C.", "Prix plein obtenu"],
  ["Son attention, sa disponibilité et son souci du détail font de lui un partenaire fiable. Je recommande sans hésitation !", "Marie-Ève L.", "Recommande fortement"],
];

const temoignages = () => `<section><div class="wrap">
  <div class="avis-top"><div><p class="over">Avis Google</p><h2>Ils m'ont fait <em>confiance.</em></h2></div>
  <div class="note-g"><b>5,0</b><span class="etoiles" aria-label="5 étoiles sur 5">★★★★★</span><span>${AVIS_GOOGLE.length} avis sur Google</span></div></div>
  <div class="avis-carrousel" data-carrousel>${AVIS_GOOGLE.map(([q, n], i) => `<figure${i ? " hidden" : ""}><div class="et">★★★★★</div><blockquote>« ${q} »</blockquote><figcaption>${n} · Avis Google</figcaption></figure>`).join("")}<nav><button type="button" data-prec aria-label="Avis précédent">←</button><span data-pos>1 / ${AVIS_GOOGLE.length}</span><button type="button" data-suiv aria-label="Avis suivant">→</button></nav></div>${CARROUSEL_JS}
  <div class="btns" style="margin-top:24px"><a class="btn ghost" href="${AVIS_URL}" target="_blank" rel="noopener">Voir tous les avis</a><a class="btn ghost" href="a-propos.html">Qui est Gilles?</a></div>
</div></section>`;

const band = (titre, texte, bouton = "Réserver un appel", href = "contact.html", attrs = "") => `<section><div class="wrap"><div class="cta-warm">
  <h2>${titre}</h2>
  <p class="lead">${texte}</p>
  <div class="btns"><a class="btn" href="${href}"${attrs}>${bouton}</a></div>
</div></div></section>`;

const ICON = {
  maison: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>',
  cle: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/></svg>',
  plex: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2"/></svg>',
};

const pageHero = (over, titre, texte) => `<section class="hero dark b page">
  ${motifGD("motif")}
  <div class="wrap">
    <div class="txt"><p class="over">${over}</p><h1>${titre}</h1>${texte ? `<p class="lead">${texte}</p>` : ""}</div>
  </div>
</section>`;

// ---------- Cartes de propriétés ----------

const NOTE_FN = String.raw`function MAILHTML(t){return String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br>")}function NOTE(f,titre){const out=[titre],vu={};for(const el of f.elements){if(!el.name||vu[el.name]||el.name==="_site"||el.type==="submit")continue;vu[el.name]=1;let v=(el.type==="checkbox"||el.type==="radio")?[...f.querySelectorAll('[name="'+el.name+'"]:checked')].map(x=>x.value).join(", "):(el.value||"").trim();if(!v)continue;if(el.tagName==="SELECT"&&el.selectedIndex>=0)v=el.options[el.selectedIndex].text;let lab="";const g=el.closest(".grp");if(g&&g.querySelector(".glab"))lab=g.querySelector(".glab").textContent;else{const l=el.closest("label");if(l)lab=[...l.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ");else if(el.previousElementSibling&&el.previousElementSibling.tagName==="LABEL")lab=el.previousElementSibling.textContent}lab=(lab||el.name).replace(/\*/g,"").replace(/\s+/g," ").trim();out.push(lab+" : "+v)}return out.join("\n")}`;
export const ANTI_ROBOT_JS = "<script>"+NOTE_FN+"</script><script>(()=>{const t0=Date.now();let robot=false;\nconst bizarre=v=>{v=(v||\"\").trim();if(!v)return false;const maj=(v.slice(1).match(/[A-Z]/g)||[]).length;return(v.length>=10&&!/[\\s-]/.test(v)&&maj>=3)||/[bcdfghjklmnpqrstvwxz]{6,}/i.test(v)};\nconst pointsGmail=c=>{c=(c||\"\").toLowerCase();const m=c.match(/^([^@]+)@(gmail|googlemail)\\.com$/);return!!m&&(m[1].match(/\\./g)||[]).length>=3};\nconst piege=f=>{if(f.querySelector('input[name=\"_site\"]'))return;const i=document.createElement(\"input\");i.type=\"text\";i.name=\"_site\";i.tabIndex=-1;i.autocomplete=\"off\";i.setAttribute(\"aria-hidden\",\"true\");i.style.cssText=\"position:absolute;left:-9999px;width:1px;height:1px;opacity:0\";f.appendChild(i)};\nconst tous=()=>document.querySelectorAll(\"form\").forEach(piege);tous();new MutationObserver(tous).observe(document.documentElement,{childList:true,subtree:true});\ndocument.addEventListener(\"submit\",e=>{const f=e.target,d=Object.fromEntries(new FormData(f));\n robot=!!d._site||Date.now()-t0<3000||bizarre(d.prenom)||bizarre(d.nomfamille)||bizarre(d.nom)||pointsGmail(d.courriel);\n const h=f.querySelector('input[name=\"_site\"]');if(h)h.disabled=true;setTimeout(()=>{if(h)h.disabled=false},0)},true);\nconst vrai=window.fetch.bind(window);window.fetch=(u,o)=>{if(robot&&/leadconnectorhq|msgsndr|avaclient/.test(String(u))){robot=false;return Promise.resolve(new Response(null,{status:200}))}try{if(/leadconnectorhq|msgsndr|avaclient/.test(String(u))){const x=new URL(String(u)),p=x.searchParams,n=p.get(\"note\");if(n&&!p.get(\"email_sujet\")){p.set(\"email_sujet\",n.split(\"\\n\")[0]+\" : \"+(p.get(\"nom\")||\"\"));p.set(\"email_corps\",MAILHTML(n)+\"<br><br><span style=\\\"color:#888;font-size:12px\\\">La fiche et l'opportunité sont créées dans Ava.</span>\");u=x.toString()}}}catch(e){}return vrai(u,o)};})();</script>";
export const BOUCLES_JS = "<script>(()=>{const play=v=>{v.play().then(()=>v.classList.add(\"joue\")).catch(()=>{})},stop=v=>{v.pause();v.classList.remove(\"joue\")};\nconst box=e=>e.target.closest&&e.target.closest(\".card,.prop\");\nif(matchMedia(\"(hover:hover)\").matches){document.addEventListener(\"mouseover\",e=>{const b=box(e),v=b&&b.querySelector(\"video.boucle\");if(v&&!v.classList.contains(\"joue\"))play(v)});\ndocument.addEventListener(\"mouseout\",e=>{const b=box(e),v=b&&b.querySelector(\"video.boucle\");if(v&&!b.contains(e.relatedTarget))stop(v)})}\nelse if(\"IntersectionObserver\"in window){const io=new IntersectionObserver(es=>es.forEach(x=>x.isIntersecting&&x.intersectionRatio>.6?play(x.target):stop(x.target)),{threshold:[0,.6]});\nconst scan=()=>document.querySelectorAll(\"video.boucle:not([data-o])\").forEach(v=>{v.dataset.o=1;io.observe(v)});scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true})}})();</script>";
const CARDS_JS = `
const esc=(s)=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=(n)=>n?n.toLocaleString("fr-CA",{maximumFractionDigits:0})+" $":"";
const priceOf=(l)=>l.vendu?"Vendu":l.prix?money(l.prix):l.loyer?money(l.loyer)+" / mois":"Prix sur demande";
const kind=(l)=>l.sousType||l.type||"Propriété";
const isNew=(l)=>{if(l.vendu)return false;const t=Date.parse(l.enVigueurDepuis||"");return t&&Date.now()-t<30*864e5};
const dateOf=(l)=>Date.parse(l.enVigueurDepuis||"")||0;
function facts(l){const f=[];
 if(l.logements)f.push('<span><b>'+l.logements+'</b> logements</span>');
 if(l.chambres)f.push('<span><b>'+l.chambres+'</b> ch.</span>');
 if(l.sallesDeBain)f.push('<span><b>'+l.sallesDeBain+'</b> s.d.b.</span>');
 if(l.superficie)f.push('<span><b>'+esc(l.superficie)+'</b></span>');
 return f.join("")}
function card(l,tag){return '<'+tag+' class="card" '+(tag==="a"?'href="proprietes.html#'+esc(l.id)+'"':'data-id="'+esc(l.id)+'"')+' aria-label="Voir '+esc(l.adresse)+'">'+
 '<div class="ph">'+(l.photos[0]?'<img loading="lazy" src="'+esc(l.photos[0].url)+'" alt="'+esc(l.adresse)+'">':'')+
 '<span class="badge '+(l.vendu?"sold":l.statut!=="Active"?"pending":"")+'">'+esc(l.statutTexte)+'</span>'+(isNew(l)?'<span class="badge new">Nouveauté</span>':'')+
 (l.photos.length>1?'<span class="nphotos">'+l.photos.length+' photos</span>':'')+(l.boucle?'<video class="boucle" muted loop playsinline preload="none" src="'+esc(l.boucle)+'"></video><span class="badge vid">▶ Vidéo</span>':'')+'</div>'+
 '<div class="body"><div class="price">'+priceOf(l)+'</div><div class="addr">'+esc(l.adresse)+'</div><div class="city">'+esc(l.ville)+'</div>'+
 (facts(l)?'<div class="facts">'+facts(l)+'</div>':'')+'<div class="ptype">'+esc(kind(l))+'</div></div></'+tag+'>'}
`;

const dataTag = (obj) => `<script id="data" type="application/json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

// ---------- Pages ----------

// ---------- FAQ ----------
const delai = (cfg, t) => cfg.marche?.delais?.[t]?.[0];
const FAQ = {
  vendre: (cfg) => [
    ["Quels sont les frais à prévoir quand je vends?", "Les principaux frais sont : la rémunération du courtier immobilier, convenue avec vous et écrite au contrat de courtage; la pénalité hypothécaire, si vous remboursez votre prêt avant la fin du terme; un nouveau certificat de localisation, s'il faut le refaire; la préparation de la propriété, comme de menus travaux; et, au besoin, des tests ou des expertises. Les frais de notaire sont habituellement payés par l'acheteur. On fait le calcul ensemble dès le départ, pour que vous sachiez exactement ce qui vous restera."],
    ["Combien de temps ça prend pour vendre?", delai(cfg, "Unifamiliale") ? `Sur la Rive-Sud, une maison unifamiliale se vend en moyenne en ${delai(cfg, "Unifamiliale")} jours, une copropriété en ${delai(cfg, "Copropriété")} jours (${(cfg.marche.mois || "").toLowerCase()}). Une propriété bien préparée et affichée au bon prix part plus vite.` : "Ça dépend du secteur, du type de propriété et du prix demandé. Une propriété bien préparée et affichée au bon prix part plus vite."],
    ["Est-ce que je dois rénover avant de vendre?", "Non. Je vends votre propriété telle qu'elle est, en mettant en valeur tout ce qu'elle a à offrir."],
    ["Je dois vendre avant d'acheter?", "Les deux se font. Selon votre situation, votre capacité financière et vos objectifs, je vous propose plusieurs stratégies et je vous explique les avantages et les inconvénients de chacune. Par exemple, on peut rendre votre offre d'achat conditionnelle à la vente de votre propriété, ou planifier les dates pour éviter de payer deux hypothèques en même temps."],
  ],
  acheter: () => [
    ["Combien de mise de fonds faut-il?", "Au minimum 5 % jusqu'à 500 000 $, puis 10 % sur la portion au-delà de 500 000 $, pour une propriété de moins de 1,5 M$. Sous 20 %, l'assurance prêt hypothécaire est obligatoire."],
    ["C'est quoi la taxe de bienvenue?", "Ce sont les droits de mutation, payés une fois à la ville après l'achat. Sur la Rive-Sud, ils se calculent par tranches sur le prix (ou l'évaluation municipale, si elle est plus élevée). En 2026 : 0,5 % sur les premiers 62 900 $, 1 % de 62 900 $ à 315 000 $, puis 1,5 % au-delà de 315 000 $. Exemple pour 500 000 $ : 314,50 $ + 2 521 $ + 2 775 $ = environ 5 611 $. Les tranches sont indexées chaque année, et certaines villes appliquent un taux plus élevé au-delà de 500 000 $. Note : le calcul pour la ville de Montréal est différent. La facture arrive quelques semaines après le notaire, alors gardez cette somme de côté."],
    ["Ça coûte combien d'avoir un courtier quand j'achète?", "Dans la plupart des cas, rien de votre poche : ma rémunération est habituellement payée à même la vente. On en parle clairement avant de commencer, et c'est écrit au contrat."],
    ["L'inspection est-elle obligatoire?", "Non, mais je la recommande toujours. Pendant les visites, mon expérience en construction m'aide à remarquer des points qui méritent votre attention. Je reste toutefois votre courtier, pas un inspecteur : c'est l'inspecteur en bâtiment qui examine la propriété en détail et vous fait un rapport complet."],
  ],
  investir: () => [
    ["Combien de mise de fonds pour un multilogement?", "À partir de 5 logements, c'est un financement commercial : le prêteur regarde surtout la rentabilité de l'immeuble et sa valeur économique. La mise de fonds varie selon le prêteur et le type de prêt. Mon équipe hypothécaire peut vous donner l'heure juste pour votre projet."],
    ["Qu'est-ce qu'un bon MRB?", "Il n'y a pas de chiffre magique. Un MRB se compare à celui des immeubles semblables vendus dans le même secteur, en tenant compte de l'état de l'immeuble et des loyers par rapport au marché."],
    ["Les locataires restent-ils quand j'achète?", "Oui. Les baux suivent l'immeuble : les locataires restent, aux mêmes conditions. C'est pourquoi on lit chaque bail avant de faire une offre."],
    ["Est-ce le bon moment pour investir?", "Ça dépend moins du marché que de l'immeuble et de votre plan. Je suis les chiffres du marché chaque mois, et on peut analyser un immeuble précis ensemble."],
  ],
};
const faqSection = (items, titre = "Questions fréquentes", bg = "") => `<section${bg ? ` style="background:${bg}"` : ""}><div class="wrap">
  <p class="over">FAQ</p>
  <h2 style="margin-bottom:28px">${titre}</h2>
  <div class="faq">${items.map(([q, r]) => `<details><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join("")}</div>
  <p class="faq-chat">Pour toute autre question, posez-la dans le clavardage, la bulle en bas à droite de l'écran. <a href="contact.html" onclick="try{if(window.leadConnector&&leadConnector.chatWidget){leadConnector.chatWidget.openWidget();return false}}catch(e){}">Poser ma question →</a></p>
</div></section>`;
const faqLd = (items) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) }).replace(/</g, "\\u003c")}</script>`;

function pageAccueil(cfg, listings) {
  const c = cfg.courtier;
  const aVendre = listings.filter((l) => !l.vendu);
  const vedette = aVendre.slice(0, 3);
  return head(cfg, `${c.nom} | Courtier immobilier résidentiel et commercial, Rive-Sud de Montréal`, "Gilles Jr. Dulude, courtier immobilier résidentiel et commercial chez Royal LePage Distinction, sur la Rive-Sud. Vendre, acheter ou investir, accompagné par un ancien entrepreneur en construction.") +
    header(cfg, "index.html") + `
<section class="hero dark b">
  ${motifGD("motif")}
  <div class="wrap">
    <div class="txt">
      <p class="over">Courtier immobilier · Rive-Sud</p>
      <h1>Votre prochain chapitre commence ici.</h1>
      <a class="lien-b" href="${RDV(cfg)}"${rdvAttrs(cfg)}>Réserver un appel<span aria-hidden="true">→</span></a>
      <a class="rlp-b" href="https://distinction.royallepage.ca/" target="_blank" rel="noopener" aria-label="Royal LePage Distinction"><img src="assets/rlp-mono.png" alt="Royal LePage Distinction"></a>
    </div>
    <div class="photo detoure"><img src="assets/gilles-hero-detoure.webp" alt="Gilles Jr. Dulude" width="870" height="1100"></div>
  </div>
</section>

<section><div class="wrap">
  <p class="over">Comment je peux vous aider</p>
  <h2 style="margin-bottom:32px">Un projet, <em>un seul interlocuteur.</em></h2>
  <div class="tiles">
    <a class="tile" href="vendre.html"><span class="ic">${ICON.maison}</span><h3>Vendre</h3><p>Obtenir le meilleur prix, sans stress inutile.</p><span class="go">En savoir plus →</span></a>
    <a class="tile" href="acheter.html"><span class="ic">${ICON.cle}</span><h3>Acheter</h3><p>Trouver la bonne propriété et savoir exactement ce que vous achetez.</p><span class="go">En savoir plus →</span></a>
    <a class="tile" href="investir.html"><span class="ic">${ICON.plex}</span><h3>Investir</h3><p>Duplex, triplex et multilogements.</p><span class="go">En savoir plus →</span></a>
  </div>
</div></section>

<section style="padding-top:0"><div class="wrap">
  <p class="over">À votre façon</p>
  <h2 style="margin-bottom:32px">Chacun son style. <em>Je m'adapte au vôtre.</em></h2>
  <div class="tiles facon">
    <a class="tile" href="vendre.html#etapes"><h3>« Expliquez-moi simplement. »</h3><p>Je vous explique chaque étape, sans jargon. Vous n'êtes jamais seul avec une question.</p><span class="go">Comment ça se passe →</span></a>
    <a class="tile" href="${RDV(cfg)}"${rdvAttrs(cfg)}><h3>« Allons droit au but. »</h3><p>Combien, combien de temps, quoi faire. En 15 minutes, vous avez l'heure juste.</p><span class="go">Réserver 15 minutes →</span></a>
    <a class="tile" href="marche.html"><h3>« Montrez-moi les chiffres. »</h3><p>Prix médians, délais de vente, MRB, rendement, comparables. Les données d'abord, la décision vous revient.</p><span class="go">Voir le marché →</span></a>
  </div>
</div></section>

<section style="padding-top:0"><div class="wrap"><div class="cta-warm" style="text-align:left;display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:center">
  <div>
    <p class="over">Qui je suis</p>
    <h2>Un ancien constructeur <em>devenu courtier.</em></h2>
    <p class="lead" style="margin:0">J'ai passé 10 ans sur les chantiers avant l'immobilier. Je vois ce qui fait la valeur d'une propriété, et ce qui peut nuire à sa vente.</p>
  </div>
  <div>
    <div class="stats" style="margin-top:0;border:0;padding:0"><div><b>10+</b><span>ans en construction</span></div><div><b>10+</b><span>ans en courtage</span></div></div>
    <div class="btns"><a class="btn ghost" href="a-propos.html">Mon histoire</a></div>
  </div>
</div></div></section>

${vedette.length ? `<section class="beige" style="background:var(--warm)"><div class="wrap">
  <div class="cols" style="align-items:end;margin-bottom:32px">
    <div><p class="over">À vendre</p><h2 style="margin:0">Mes propriétés <em>en ce moment</em></h2></div>
    <div style="text-align:right"><a class="btn ghost" href="proprietes.html">Tout voir (${aVendre.length})</a></div>
  </div>
  <div class="grid" id="vedette"></div>
</div></section>
${dataTag({ listings: vedette })}
<script>${CARDS_JS}
const D=JSON.parse(document.getElementById("data").textContent);
document.getElementById("vedette").innerHTML=D.listings.map(l=>card(l,"a")).join("");
</script>` : ""}

${temoignages()}

${suivezMoi(cfg)}

${band("Parlons de votre projet.", "Un appel de 15 minutes, sans engagement.", "Réserver un appel", RDV(cfg), rdvAttrs(cfg))}
` + footer(cfg) + end;
}

// Rappel « Mon équipe » sur les pages Vendre, Acheter et Investir (renvoie à À propos#equipe)
const EQUIPE_NOMS = ["Représentants hypothécaires", "Inspecteurs en bâtiment", "Notaires", "Service administratif", "Maintenance Solutions"];
const rappelEquipe = () => `<section class="rappel-equipe dark"><div class="wrap">
  <div><p class="over">Mon équipe</p><h2>Quand vous m'engagez, <em>c'est toute une équipe.</em></h2></div>
  <div><ul>${EQUIPE_NOMS.map((n) => `<li>${n}</li>`).join("")}</ul><a class="btn ghost" href="a-propos.html#equipe">Découvrir mon équipe</a></div>
</div></section>`;

function pageAPropos(cfg) {
  return head(cfg, "À propos | Gilles Jr. Dulude, courtier immobilier résidentiel et commercial", "Ancien entrepreneur en construction devenu courtier immobilier résidentiel et commercial, Gilles Jr. Dulude accompagne les familles et les investisseurs de la Rive-Sud.") +
    header(cfg, "a-propos.html") +
    pageHero("À propos", "Le terrain <em>et le marché.</em>", "Plus de 20 ans d'expérience combinée en construction et en immobilier.") + `
<section class="portrait dark noir"><div class="photo"><img src="assets/gilles-portrait-noir.jpg" srcset="assets/gilles-portrait-noir-m.jpg 800w, assets/gilles-portrait-noir.jpg 1500w" sizes="(max-width:860px) 100vw, 48vw" alt="Gilles Jr. Dulude" loading="lazy"></div><div class="wrap">
  <div>
    <p class="over">Mon parcours</p>
    <h2>Je vois ce que <em>les autres ne voient pas.</em></h2>
    <p>Je vois ce qui fait la valeur d'une propriété, et ce qui peut nuire à sa vente. Je suis direct et transparent : mon rôle, c'est de protéger mes clients et de les aider à prendre les bonnes décisions.</p>
    <p>Avant de devenir courtier, j'ai été menuisier, puis entrepreneur général en construction neuve et en rénovation. J'ai aussi mené plusieurs projets d'optimisation et de flip de propriétés.</p>
    <p>Je suis moi-même investisseur immobilier : je connais la réalité des propriétaires et des investisseurs de l'intérieur.</p>
    <p>Courtier résidentiel et commercial chez Royal LePage Distinction, je me spécialise dans les propriétés résidentielles et les immeubles à revenus sur la Rive-Sud, en français comme en anglais : ${SECTEURS.slice(0,-1).join(", ")} et ${SECTEURS.at(-1)}.</p>
    <div class="stats"><div><b>10+</b><span>ans en construction</span></div><div><b>10+</b><span>ans en courtage</span></div></div>
  </div>
</div></section>

${bandePhoto("", "erables-cuisine", "Le souci du détail, de la première rencontre à la remise des clés.", "Obtenir mon évaluation", "evaluation.html")}

<section><div class="wrap">
  <p class="over">Mes engagements</p>
  <h2 style="margin-bottom:32px">Ce que vous pouvez <em>attendre de moi.</em></h2>
  <div class="steps3">
    <div><h3>L'honnêteté</h3><p>Je vous dis la vérité, même quand elle est moins agréable à entendre.</p></div>
    <div><h3>L'intégrité</h3><p>Vos intérêts passent en premier. Je fais ce que je dis, et je dis ce que je fais.</p></div>
    <div><h3>La performance</h3><p>Je livre la marchandise, coûte que coûte. Votre résultat, c'est ma priorité.</p></div>
  </div>
</div></section>

<section id="equipe" class="dark"><div class="wrap">
  <p class="over">Mon équipe</p>
  <h2>Quand vous m'engagez, <em>c'est toute une équipe.</em></h2>
  <p class="lead" style="margin-bottom:40px">Une équipe rodée, mise à l'épreuve au cours des dix dernières années, qui réunit tous les intervenants dont vous avez besoin.</p>
  <div class="equipe">
    <div><h3>Maintenance Solutions</h3><p>Les réparations et l'entretien, réglés rapidement et bien faits.</p></div>
    <div><h3>Service administratif</h3><p>Un service hors pair : vos documents et votre dossier suivis de près, à chaque étape.</p></div>
    <div><h3>Représentants hypothécaires</h3><p>Des représentants d'expérience, pour le bon financement aux meilleures conditions.</p></div>
    <div><h3>Inspecteurs en bâtiment</h3><p>Parmi les meilleurs, pour savoir exactement ce que vous achetez.</p></div>
    <div><h3>Notaires</h3><p>Ils mènent et sécurisent les transactions, et voient à tous les aspects légaux.</p></div>
  </div>
  <p class="lead" style="margin-top:36px">En bref, tout le monde est là pour que votre transaction soit menée de façon professionnelle et paisible.</p>
</div></section>

${prixSection()}
${avisGoogle()}
${band("On se parle ?", "Un appel de 15 minutes, sans engagement.", "Réserver un appel", RDV(cfg), rdvAttrs(cfg))}
` + footer(cfg) + end;
}

function pageVendre(cfg) {
  const faq = FAQ.vendre(cfg);
  return head(cfg, "Vendre | Gilles Jr. Dulude, courtier immobilier résidentiel et commercial", "Vendre votre propriété au meilleur prix avec la Méthode 8V. Réservez un appel avec Gilles Jr. Dulude.", faqLd(faq)) +
    header(cfg, "vendre.html") +
    pageHero("Vendre", "Vendre <em>autrement.</em>", "Ce n'est pas compliqué de vendre. C'est difficile de vendre au maximum.") + `
<section><div class="wrap">
  <div>
    <p class="over">La Méthode 8V</p>
    <h2>8 leviers pour vendre <em>au meilleur prix.</em></h2>
    <p class="lead">Vendre, c'est simple. Vendre au maximum, ça prend une méthode.</p>
  </div>
</div>
<div class="wrap"><div class="v8list">${V8.map(([n, t, d], i) => `<div><b>V${i + 1}</b><h3>${t}</h3><p>${d}</p></div>`).join("")}</div></div>
</section>

<section id="etapes"><div class="wrap">
  <p class="over">Comment ça commence</p>
  <h2 style="margin-bottom:32px">Simple, <em>sans engagement.</em></h2>
  <div class="steps3">
    <div><h3>Un appel</h3><p>15 minutes pour parler de votre projet.</p></div>
    <div><h3>Une visite</h3><p>On évalue votre propriété et on discute de la stratégie, en vous donnant l'heure juste.</p></div>
    <div><h3>Le plan</h3><p>Une mise en marché haut de gamme, pour aller chercher le meilleur résultat possible.</p></div>
  </div>
  <div class="btns" style="margin-top:32px"><a class="btn" href="${RDV(cfg)}"${rdvAttrs(cfg)}>Réserver un appel</a></div>
</div></section>

${bandePhoto("", "erables-salon", "Chaque propriété mérite d'être vue sous son meilleur jour.", "Obtenir mon évaluation", "evaluation.html")}

${rappelEquipe()}
${temoignages()}
${faqSection(faq, "Les questions <em>qu'on me pose souvent.</em>", "var(--warm)")}

` + footer(cfg) + end;
}

function pageAcheter(cfg) {
  const faq = FAQ.acheter(cfg);
  return head(cfg, "Acheter | Gilles Jr. Dulude, courtier immobilier résidentiel et commercial", "Acheter une maison, un condo ou un plex sur la Rive-Sud avec un courtier qui comprend le bâtiment. Mise de fonds, CELIAPP, taxe de bienvenue : l'essentiel du premier achat.", faqLd(faq)) +
    header(cfg, "acheter.html") +
    pageHero("Acheter", "Achetez <em>l'esprit tranquille.</em>", "Avec un ancien entrepreneur à vos côtés pendant les visites.") + `
<section><div class="wrap">
  <p class="over">Comment je vous aide</p>
  <h2 style="margin-bottom:32px">De la recherche <em>jusqu'aux clés.</em></h2>
  <div class="steps3">
    <div><h3>On cible</h3><p>Vos réels besoins, votre budget et votre secteur. Je vous avise dès qu'une nouveauté correspond.</p></div>
    <div><h3>On visite</h3><p>Je vous fais profiter de mon expérience terrain en construction : je repère ce qui mérite votre attention, les travaux à prévoir et le potentiel de la propriété.</p></div>
    <div><h3>On négocie</h3><p>Le meilleur prix et les meilleures conditions possibles, puis je coordonne tout jusqu'au notaire.</p></div>
  </div>
</div></section>

${bandePhoto("", "erables-salle-a-manger", "Trouver la bonne propriété, et savoir exactement ce que vous achetez.", "Commencer ma recherche", "#recherche")}

<section id="recherche"><div class="wrap">
  <div class="entete-rech"><p class="over">Votre recherche</p><h2>Dites-moi <em>ce que vous cherchez.</em></h2><p class="lead">Quelques questions, et je commence à chercher pour vous. Je vous avise dès qu'une propriété correspond, souvent avant qu'elle soit affichée partout.</p></div>
  <form class="form evalform" id="rechf">
    <h3 class="evh">Votre projet</h3>
    <div class="row3"><label>Type de propriété *<select name="type" required><option value="">Choisir</option><option>Maison</option><option>Copropriété</option><option>Duplex ou triplex</option><option>Multilogement</option><option>Chalet</option><option>Terrain</option><option>Autre</option></select></label>
    <label>Budget ciblé *<select name="budget" required><option value="">Choisir</option><option>Moins de 400 000 $</option><option>400 000 $ à 550 000 $</option><option>550 000 $ à 700 000 $</option><option>700 000 $ à 900 000 $</option><option>900 000 $ à 1 200 000 $</option><option>Plus de 1 200 000 $</option></select></label>
    <label>Chambres minimum<select name="chambres"><option>Peu importe</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5 et plus</option></select></label></div>
    <label>Secteurs recherchés *<input name="secteurs" required placeholder="Ex. : La Prairie, Chambly, Saint-Jean-sur-Richelieu"></label>
    <div class="grp"><span class="glab">Essentiels</span><div class="chks"><label class="chk"><input type="checkbox" name="essentiels" value="Garage"> Garage</label><label class="chk"><input type="checkbox" name="essentiels" value="Grand terrain"> Grand terrain</label><label class="chk"><input type="checkbox" name="essentiels" value="Piscine"> Piscine</label><label class="chk"><input type="checkbox" name="essentiels" value="Sous-sol aménagé"> Sous-sol aménagé</label><label class="chk"><input type="checkbox" name="essentiels" value="Bureau à domicile"> Bureau à domicile</label><label class="chk"><input type="checkbox" name="essentiels" value="Près des écoles"> Près des écoles</label><label class="chk"><input type="checkbox" name="essentiels" value="Logement intergénération"> Logement intergénération</label></div></div>
    <div class="row3"><label>Quand voulez-vous acheter? *<select name="echeance" required><option value="">Choisir</option><option>Le plus tôt possible</option><option>D'ici 3 mois</option><option>D'ici 6 mois</option><option>Dans un an ou plus</option><option>Je regarde pour l'instant</option></select></label>
    <label>Financement<select name="preapprobation"><option>Préapprobation à venir</option><option>Préapprobation en cours</option><option>Préapprobation faite</option><option>Achat comptant</option></select></label>
    <label>Une propriété à vendre avant?<select name="avendre"><option>Non</option><option>Oui</option><option>Je ne sais pas encore</option></select></label></div>
    <h3 class="evh">Contact</h3>
    <div class="row4"><label>Votre prénom *<input name="prenom" required autocomplete="given-name" placeholder="Entrez votre prénom"></label>
    <label>Votre nom *<input name="nomfamille" required autocomplete="family-name" placeholder="Entrez votre nom"></label>
    <label>Votre téléphone *<input name="telephone" type="tel" required autocomplete="tel" placeholder="Ex. : 555-000-0000"></label>
    <label>Votre courriel *<input name="courriel" type="email" required autocomplete="email" placeholder="Ex. : votrenom@domaine.com"></label></div>
    <label>Autre chose à savoir?<textarea name="autre" style="min-height:90px"></textarea></label>
    <label style="display:flex;gap:8px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:400;font-size:14px"><input type="checkbox" required style="margin-top:4px"><span> J'accepte que Gilles Jr. Dulude utilise ces renseignements pour répondre à ma demande et faire un suivi. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>
    <div><button class="btn" type="submit">Envoyer ma recherche</button></div>
    <div class="ok" id="rechok"></div>
  </form>
  <script>(()=>{const f=document.getElementById("rechf"),AVA=${JSON.stringify(cfg.ava?.webhook || "")};
  f.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(f),d=Object.fromEntries(fd);
   const ess=fd.getAll("essentiels").join(", ");
   const resume="Recherche acheteur : "+d.type+" | Budget : "+d.budget+" | Secteurs : "+d.secteurs+" | Chambres : "+d.chambres+(ess?" | Essentiels : "+ess:"")+" | Achat : "+d.echeance+" | Financement : "+d.preapprobation+" | Propriété à vendre : "+d.avendre+(d.autre?" | "+d.autre:"");
   const o={prenom:d.prenom,nomfamille:d.nomfamille,nom:d.prenom+" "+d.nomfamille,courriel:d.courriel,telephone:d.telephone,type_propriete:d.type,budget:d.budget,secteurs:d.secteurs,chambres:d.chambres,essentiels:ess,echeance:d.echeance,preapprobation:d.preapprobation,propriete_a_vendre:d.avendre,autre:d.autre||"",message:resume,demande:"recherche acheteur",tag:"acheteur",tag_source:"site web",tag_extra:"recherche",note:NOTE(f,"Formulaire de recherche acheteur (site web)"),source:"site web gillesdulude.com",consentement:true};
   const k=document.getElementById("rechok");
   if(AVA){fetch(AVA+(AVA.includes("?")?"&":"?")+new URLSearchParams(o),{mode:"no-cors"}).then(()=>{k.textContent="Merci! Gilles va vous contacter sous peu pour établir votre recherche avec vous.";k.style.display="block";f.reset()});return}
   location.href="mailto:info@gillesdulude.com,gilles@gillesdulude.com?subject="+encodeURIComponent("Recherche acheteur : "+d.prenom+" "+d.nomfamille)+"&body="+encodeURIComponent(d.prenom+" "+d.nomfamille+" "+d.courriel+" "+d.telephone+" | "+resume)});})();</script>
</div></section>

<section id="premier" style="background:var(--warm)"><div class="wrap">
  <p class="over">Premier achat</p>
  <h2>Votre première propriété, <em>sans mauvaise surprise.</em></h2>
  <p class="lead">L'essentiel à savoir avant de commencer les visites.</p>
  <div class="prem">
    <div><h3>La mise de fonds</h3><p>5 % minimum jusqu'à 500 000 $, puis 10 % sur la portion au-delà. Sous 20 %, une assurance prêt hypothécaire s'ajoute au prêt.</p></div>
    <div><h3>Le CELIAPP</h3><p>Jusqu'à 8 000 $ par année, 40 000 $ au total. Déductible d'impôt, et retiré sans impôt pour votre premier achat.</p></div>
    <div><h3>Le RAP</h3><p>Jusqu'à 60 000 $ par personne retirés de vos REER pour la mise de fonds, à rembourser sur 15 ans.</p></div>
    <div><h3>La préapprobation</h3><p>À faire avant de visiter. Vous connaissez votre vrai budget, et votre offre est plus solide face aux autres acheteurs.</p><p style="margin-top:10px"><a href="contact.html?sujet=achat" style="font-weight:600">Je travaille avec d'excellents courtiers hypothécaires. Contactez-moi pour une référence →</a></p></div>
    <div><h3>La taxe de bienvenue</h3><p>Environ 5 600 $ pour une propriété de 500 000 $ en 2026. Elle arrive après le notaire et ne s'ajoute pas au prêt.</p></div>
    <div><h3>Les autres frais</h3><p>Notaire, inspection, ajustement des taxes, déménagement. Comptez quelques milliers de dollars en plus de la mise de fonds.</p></div>
  </div>
  <p class="note" style="margin-top:20px">Montants à titre indicatif. Votre institution financière ou votre courtier hypothécaire confirme ce qui s'applique à votre situation.</p>
</div></section>

<section id="investir"><div class="wrap cols">
  <div><p class="over">Investisseurs</p><h2>Duplex, triplex <em>et multilogements.</em></h2><p class="lead">Revenus, dépenses, baux, état de l'immeuble. Un bon investissement se juge sur du concret.</p></div>
  <div><a class="tile" href="investir.html"><span class="ic">${ICON.plex}</span><h3>Investir avec moi</h3><p>Ce que j'analyse avant chaque offre, les chiffres que je regarde et le calculateur de rendement.</p><span class="go">Découvrir mon approche →</span></a></div>
</div></section>

${cfg.marche ? `<section><div class="wrap"><p class="over">Le marché, ${esc((cfg.marche.moisTitre || cfg.marche.mois).toLowerCase())}</p><h2 style="margin-bottom:28px">Les chiffres <em>de la Rive-Sud.</em></h2>${marcheStats(cfg)}<div class="btns" style="margin-top:24px"><a class="btn ghost" href="investir.html#calculateur">Calculer le rendement d'un multilogement</a></div></div></section>` : ""}
${rappelEquipe()}
${faqSection(faq, "Les questions <em>qu'on me pose souvent.</em>", "var(--warm)")}
${band("Vous cherchez votre prochaine propriété ?", "Dites-moi ce que vous cherchez, je m'occupe du reste.", "Réserver un appel", RDV(cfg), rdvAttrs(cfg))}
` + footer(cfg) + end;
}

function pageInvestir(cfg) {
  const faq = FAQ.investir(cfg);
  return head(cfg, "Investir en multilogement sur la Rive-Sud | Gilles Jr. Dulude", "Acheter ou vendre un immeuble de 5 logements et plus sur la Rive-Sud. Analyse des revenus, des dépenses, des baux et de l'état de l'immeuble avec un courtier immobilier résidentiel et commercial.", faqLd(faq)) +
    header(cfg, "investir.html") +
    pageHero("Investir", "Un multilogement, <em>ça se calcule.</em>", "Immeubles de 5 logements et plus : on vérifie que les chiffres tiennent avant que vous signiez.") + `
<section><div class="wrap">
  <p class="over">Avant chaque offre</p>
  <h2 style="margin-bottom:8px">Ce que je vérifie <em>pour vous.</em></h2>
  <div class="v8list">
    <div><b>01</b><h3>Les revenus</h3><p>Je compare chaque loyer au bail signé et aux loyers du secteur. Un loyer bas, c'est du potentiel. Un loyer gonflé, c'est un risque.</p></div>
    <div><b>02</b><h3>Les dépenses</h3><p>Taxes, assurances, chauffage, entretien, logements vacants. Toutes les dépenses, pas seulement celles qu'on vous montre.</p></div>
    <div><b>03</b><h3>Le bâtiment</h3><p>Toiture, fondation, électricité, plomberie, fenêtres. Grâce à mon expérience en construction, je repère les points à faire examiner par l'inspecteur et les experts, pour que vous sachiez à quoi vous attendre avant de vous engager.</p></div>
    <div><b>04</b><h3>Le financement</h3><p>Un immeuble de 5 logements et plus se finance selon sa rentabilité et la valeur économique établie par le prêteur, pas seulement selon votre revenu. Je vérifie que les chiffres tiennent, et mon équipe hypothécaire vous accompagne pour le montage du prêt.</p></div>
  </div>
</div></section>

${bandePhoto("", "https://images.unsplash.com/photo-1579632652768-6cb9dcf85912?auto=format&fit=crop&w=2000&q=80", "Des immeubles à revenus qui rapportent vraiment.", "Trouver mon prochain immeuble", "#recherche-immeuble")}

<section style="background:var(--warm)"><div class="wrap">
  <p class="over">Pour les analytiques</p>
  <h2 style="margin-bottom:28px">Les chiffres <em>que je regarde.</em></h2>
  <div class="defs">
    <div><b>MRB (multiplicateur de revenus bruts)</b><span>Le prix divisé par les loyers d'une année. Plus il est bas, moins vous payez chaque dollar de revenu.</span></div>
    <div><b>Taux de capitalisation</b><span>Le revenu net (loyers moins dépenses) divisé par le prix. Il compare des immeubles sans tenir compte du financement.</span></div>
    <div><b>Cashflow</b><span>Ce qui reste chaque mois une fois les dépenses et l'hypothèque payées. Positif, l'immeuble se paie seul.</span></div>
    <div><b>Prix par porte</b><span>Le prix divisé par le nombre de logements. Utile pour comparer rapidement des immeubles du même secteur.</span></div>
  </div>
  <div class="btns" style="margin-top:28px"><a class="btn ghost" href="marche.html">Voir les chiffres du mois</a></div>
</div></section>

<section id="calculateur"><div class="wrap">
  <p class="over">Calculateur</p>
  <h2>Calculez le rendement <em>d'un multilogement.</em></h2>
  <p class="lead">Entrez les chiffres de l'immeuble. Le calcul est fait sur votre écran, rien n'est envoyé.</p>
  <div class="calc">
    <form class="form" id="calc" onsubmit="return false">
      <div class="row"><label>Prix de l'immeuble ($)<input name="prix" type="number" inputmode="numeric" value="1450000" min="0" step="1000"></label>
      <label>Loyers par mois, tous les logements ($)<input name="loyers" type="number" inputmode="numeric" value="10500" min="0" step="50"></label></div>
      <div class="row"><label>Dépenses par année ($)<input name="depenses" type="number" inputmode="numeric" value="40000" min="0" step="100"></label>
      <label>Mise de fonds (%)<input name="mdf" type="number" inputmode="decimal" value="25" min="0" max="100" step="1"></label></div>
      <div class="row"><label>Taux hypothécaire (%)<input name="taux" type="number" inputmode="decimal" value="4.5" min="0" step="0.05"></label>
      <label>Amortissement (années)<select name="amort"><option>25</option><option selected>30</option><option>40</option></select></label></div>
      <p class="note" style="margin:0">Dépenses : taxes municipales et scolaires, assurances, électricité et chauffage payés par le propriétaire, entretien, vacance.</p>
    </form>
    <div class="res" id="res" aria-live="polite"></div>
  </div>
  <p class="note" style="margin-top:20px">Calcul approximatif, à titre indicatif seulement. Il ne remplace pas l'analyse complète d'un immeuble ni les conseils d'un professionnel du financement.</p>
  <div class="btns" style="margin-top:16px"><a class="btn" ${rdvAttrs(cfg)} href="${RDV(cfg)}">Analyser un immeuble avec moi</a></div>
</div></section>
<script>(()=>{const f=document.getElementById("calc"),r=document.getElementById("res");
const $=(n)=>parseFloat(f.elements[n].value)||0;
const m$=(n)=>(Math.round(n)).toLocaleString("fr-CA")+" $";
function calc(){const prix=$("prix"),rev=$("loyers")*12,dep=$("depenses"),mdf=$("mdf")/100,t=$("taux")/100,n=$("amort")*12;
 const pret=prix*(1-mdf),i=Math.pow(1+t/2,1/6)-1,pmt=i?pret*i/(1-Math.pow(1+i,-n)):pret/n;
 const net=rev-dep,cash=net/12-pmt;
 const mrb=rev?prix/rev:0,brut=prix?rev/prix*100:0,cap=prix?net/prix*100:0;
 r.innerHTML='<div class="kpi"><span>Multiplicateur de revenus (MRB)</span><b>'+(mrb?mrb.toFixed(1).replace(".",","):"–")+'</b></div>'+
 '<div class="kpi"><span>Rendement brut</span><b>'+brut.toFixed(1).replace(".",",")+' %</b></div>'+
 '<div class="kpi"><span>Taux de capitalisation</span><b>'+cap.toFixed(1).replace(".",",")+' %</b></div>'+
 '<div class="kpi"><span>Paiement hypothécaire</span><b>'+m$(pmt)+' / mois</b></div>'+
 '<div class="kpi big '+(cash>=0?"pos":"neg")+'"><span>Cashflow approximatif</span><b>'+(cash>=0?"+":"")+m$(cash)+' / mois</b></div>'}
f.addEventListener("input",calc);calc();})();</script>
</div></section>

<section id="recherche-immeuble" style="background:var(--warm)"><div class="wrap">
  <div class="entete-rech"><p class="over">Votre prochain immeuble</p><h2>Parlez-moi <em>de votre projet.</em></h2><p class="lead">Immeubles de 5 logements et plus. Donnez-moi vos critères, je vous présente seulement les occasions qui en valent la peine.</p></div>
  <form class="form evalform" id="immf">
    <h3 class="evh">L'immeuble recherché</h3>
    <div class="row3"><label>Taille de l'immeuble *<select name="taille" required><option value="">Choisir</option><option>5 à 11 logements</option><option>12 à 24 logements</option><option>25 logements et plus</option><option>Immeuble mixte (commercial et résidentiel)</option><option>Ouvert à tout</option></select></label>
    <label>Prix ciblé *<select name="budget" required><option value="">Choisir</option><option>Moins de 1 M$</option><option>1 M$ à 2 M$</option><option>2 M$ à 4 M$</option><option>4 M$ à 7 M$</option><option>Plus de 7 M$</option></select></label>
    <label>Mode d'achat<select name="mode"><option>Je préfère en parler</option><option>Comptant</option><option>Financement approuvé</option><option>Financement en discussion</option><option>Financement à venir</option></select></label></div>
    <label>Secteurs recherchés *<input name="secteurs" required placeholder="Ex. : Rive-Sud, Saint-Jean-sur-Richelieu, Granby"></label>
    <div class="grp"><span class="glab">Votre stratégie</span><div class="chks"><label class="chk"><input type="checkbox" name="strategie" value="Revenus stables"> Revenus stables</label><label class="chk"><input type="checkbox" name="strategie" value="Loyers sous le marché"> Loyers sous le marché</label><label class="chk"><input type="checkbox" name="strategie" value="Rénovation et optimisation"> Rénovation et optimisation</label><label class="chk"><input type="checkbox" name="strategie" value="Immeuble récent"> Immeuble récent</label><label class="chk"><input type="checkbox" name="strategie" value="Ajout de logements"> Ajout de logements</label></div></div>
    <div class="row3"><label>Votre expérience<select name="experience"><option>Premier immeuble</option><option>Je possède déjà des plex</option><option>Je possède déjà des 5 logements et plus</option></select></label>
    <label>Quand voulez-vous acheter? *<select name="echeance" required><option value="">Choisir</option><option>Le plus tôt possible</option><option>D'ici 3 mois</option><option>D'ici 6 mois</option><option>Dans un an ou plus</option><option>Je regarde pour l'instant</option></select></label>
    <label>Une propriété à vendre aussi?<select name="avendre"><option>Non</option><option>Oui, un immeuble</option><option>Oui, une maison ou un condo</option><option>Peut-être</option></select></label></div>
    <h3 class="evh">Contact</h3>
    <div class="row4"><label>Votre prénom *<input name="prenom" required autocomplete="given-name" placeholder="Entrez votre prénom"></label>
    <label>Votre nom *<input name="nomfamille" required autocomplete="family-name" placeholder="Entrez votre nom"></label>
    <label>Votre téléphone *<input name="telephone" type="tel" required autocomplete="tel" placeholder="Ex. : 555-000-0000"></label>
    <label>Votre courriel *<input name="courriel" type="email" required autocomplete="email" placeholder="Ex. : votrenom@domaine.com"></label></div>
    <label>Autre chose à savoir?<textarea name="autre" style="min-height:90px"></textarea></label>
    <label style="display:flex;gap:8px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:400;font-size:14px"><input type="checkbox" required style="margin-top:4px"><span> J'accepte que Gilles Jr. Dulude utilise ces renseignements pour répondre à ma demande et faire un suivi. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>
    <div><button class="btn" type="submit">Envoyer mes critères</button></div>
    <div class="ok" id="immok"></div>
  </form>
  <script>(()=>{const f=document.getElementById("immf"),AVA=${JSON.stringify(cfg.ava?.webhook || "")};
  f.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(f),d=Object.fromEntries(fd);
   const st=fd.getAll("strategie").join(", ");
   const resume="Recherche investisseur 5 logements et plus : "+d.taille+" | Prix ciblé : "+d.budget+" | Mode d'achat : "+d.mode+" | Secteurs : "+d.secteurs+(st?" | Stratégie : "+st:"")+" | Expérience : "+d.experience+" | Propriété à vendre : "+d.avendre+" | Achat : "+d.echeance+(d.autre?" | "+d.autre:"");
   const o={prenom:d.prenom,nomfamille:d.nomfamille,nom:d.prenom+" "+d.nomfamille,courriel:d.courriel,telephone:d.telephone,taille_immeuble:d.taille,budget:d.budget,mode_achat:d.mode,secteurs:d.secteurs,strategie:st,experience:d.experience,propriete_a_vendre:d.avendre,echeance:d.echeance,autre:d.autre||"",message:resume,demande:"recherche investisseur",tag:"investisseur",tag_source:"site web",tag_extra:"recherche",note:NOTE(f,"Formulaire de recherche investisseur (site web)"),source:"site web gillesdulude.com",consentement:true};
   const k=document.getElementById("immok");
   if(AVA){fetch(AVA+(AVA.includes("?")?"&":"?")+new URLSearchParams(o),{mode:"no-cors"}).then(()=>{k.textContent="Merci! J'analyse vos critères et je vous reviens rapidement avec les occasions qui correspondent.";k.style.display="block";f.reset()});return}
   location.href="mailto:info@gillesdulude.com,gilles@gillesdulude.com?subject="+encodeURIComponent("Recherche investisseur : "+d.prenom+" "+d.nomfamille)+"&body="+encodeURIComponent(d.prenom+" "+d.nomfamille+" "+d.courriel+" "+d.telephone+" | "+resume)});})();</script>
</div></section>

<section><div class="wrap"><div class="cta-warm" style="text-align:left;display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:center">
  <div><p class="over">Vous vendez un immeuble?</p><h2>Un dossier clair <em>vend plus vite.</em></h2>
  <p class="lead" style="margin:0">Je prépare pour les acheteurs un dossier complet : revenus, dépenses, baux et état de l'immeuble. Un investisseur qui comprend les chiffres fait une offre plus vite.</p></div>
  <div class="btns"><a class="btn" href="evaluation.html">Évaluer mon immeuble</a><a class="btn ghost" href="marche.html#stats">Recevoir les chiffres chaque mois</a></div>
</div></div></section>

${rappelEquipe()}
${faqSection(faq, "Les questions <em>des investisseurs.</em>", "var(--warm)")}
${band("Un immeuble en vue?", "Envoyez-moi l'annonce ou les chiffres. On regarde ensemble s'il est rentable, 15 minutes, sans engagement.", "Réserver un appel", RDV(cfg), rdvAttrs(cfg))}
` + footer(cfg) + end;
}

function pageProprietes(cfg, listings) {
  const nbActives = listings.filter((l) => !l.vendu).length;
  const c = cfg.courtier;
  return head(cfg, "Propriétés à vendre | Gilles Jr. Dulude", "Les inscriptions en vigueur de Gilles Jr. Dulude, courtier immobilier résidentiel et commercial : maisons, condos, plex et terrains sur la Rive-Sud de Montréal.") +
    header(cfg, "proprietes.html") +
    pageHero("Propriétés à vendre", "Mes inscriptions.", `${nbActives} propriété${nbActives > 1 ? "s" : ""} à vendre en ce moment.`) + `
<section style="padding-top:0"><div class="wrap">
  <div class="filters">
    <div class="chips" id="chips" role="group" aria-label="Filtrer par type"></div>
    <select id="sort" aria-label="Trier"><option value="new">Plus récentes</option><option value="desc">Prix décroissant</option><option value="asc">Prix croissant</option></select>
  </div>
</div>
  <div class="grid tuiles" id="grid"></div>
  <div class="wrap"><p class="note" id="maj" style="margin-top:40px"></p></div>
</section>
<dialog id="dlg" aria-label="Fiche de la propriété"></dialog>
<section class="coeur"><div class="coeur-g">
  <figure class="coeur-photo"><img src="https://images.unsplash.com/photo-1721149122657-7b5440f39160?auto=format&fit=crop&w=1600&q=80" srcset="https://images.unsplash.com/photo-1721149122657-7b5440f39160?auto=format&fit=crop&w=700&q=80 700w, https://images.unsplash.com/photo-1721149122657-7b5440f39160?auto=format&fit=crop&w=1600&q=80 1600w" sizes="(max-width:860px) 100vw, 50vw" alt="Maison de campagne illuminée à la tombée du jour" loading="lazy"></figure>
  <div class="coeur-txt">
    <p class="coeur-tag">Vous ne trouvez pas ce que vous cherchez ?</p>
    <h2>Votre coup de cœur n'est peut-être <em>pas encore affiché.</em></h2>
    <p class="lead">Dites-moi ce que vous recherchez. Je vous avise dès qu'une propriété qui correspond à vos critères arrive sur le marché, souvent avant tout le monde.</p>
    <a class="btn" href="acheter.html#recherche">M'aviser en premier</a>
  </div>
</div></section>
${dataTag({ listings, courtier: { nom: c.nom, titre: c.titre, telephone: c.telephone, courriel: c.courriel }, ava: cfg.ava?.webhook || "", majLe: new Date().toISOString() })}
<script>${CARDS_JS}
(()=>{
const {listings,courtier,ava,majLe}=JSON.parse(document.getElementById("data").textContent);
const $=(s)=>document.querySelector(s);
let filter="Toutes",sort="new";
const types=["Toutes",...new Set(listings.map(kind))];
const chips=$("#chips");
if(types.length>2){chips.innerHTML=types.map(t=>'<button class="chip" aria-pressed="'+(t===filter)+'" data-t="'+esc(t)+'">'+esc(t)+'</button>').join("");
 chips.addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;filter=b.dataset.t;chips.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.t===filter));draw()})}
$("#sort").addEventListener("change",e=>{sort=e.target.value;draw()});
function draw(){let rows=listings.filter(l=>filter==="Toutes"||kind(l)===filter);
 rows=rows.slice().sort((a,b)=>sort==="asc"?(a.prix||a.loyer||0)-(b.prix||b.loyer||0):sort==="new"?dateOf(b)-dateOf(a):(b.prix||b.loyer||0)-(a.prix||a.loyer||0));
 rows=[...rows.filter(l=>!l.vendu),...rows.filter(l=>l.vendu)];
 $("#grid").innerHTML=rows.length?rows.map(l=>card(l,"button")).join(""):'<div class="empty">Aucune propriété en ce moment. Revenez bientôt, ou contactez-moi pour être avisé des nouveautés.</div>'}
const dlg=$("#dlg");let cur=null,pi=0;
function det(d){if(!d)return"";let h="";
 const grid=(t,l)=>l&&l.length?'<div class="dsec"><h4>'+t+'</h4><dl>'+l.map(([a,b])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(b)+'</dd></div>').join("")+'</dl></div>':"";
 const txt=(t,v)=>v?'<div class="dsec"><h4>'+t+'</h4><p class="dtxt">'+esc(v)+'</p></div>':"";
 (d.sections||[]).forEach(s=>h+=grid(s.titre,s.lignes));
 if(d.logements){const L=d.logements;h+='<div class="dsec"><h4>Logements</h4>'+(L.resume?'<p class="dtxt" style="margin-bottom:10px">'+esc(L.resume)+'</p>':'')+(L.liste.length?'<div class="dtab"><table><thead><tr><th>Logement</th><th>Ch.</th><th>SdB</th><th>Inclus dans le loyer</th></tr></thead><tbody>'+L.liste.map((u,i)=>'<tr><td>'+(i+1)+'. '+esc(u.type)+(u.vacant?' <span class="vac">Vacant</span>':'')+'</td><td>'+esc(u.chambres)+'</td><td>'+esc(u.sdb)+'</td><td>'+esc(u.inclus||"–")+'</td></tr>').join("")+'</tbody></table></div>':'')+'</div>'}
 if(d.pieces&&d.pieces.length){let lv="";h+='<div class="dsec"><h4>Pièces</h4><div class="dtab"><table><thead><tr><th>Pièce</th><th>Dimensions</th><th>Plancher</th></tr></thead><tbody>'+d.pieces.map(r=>{let x="";if(r.niveau&&r.niveau!==lv){lv=r.niveau;x='<tr class="lv"><td colspan="3">'+esc(lv)+'</td></tr>'}return x+'<tr><td>'+esc(r.piece)+'</td><td>'+esc(r.dim)+'</td><td>'+esc(r.sol)+'</td></tr>'}).join("")+'</tbody></table></div></div>'}
 if(d.espaces&&d.espaces.length)h+='<div class="dsec"><h4>Espaces additionnels</h4><div class="dtab"><table><thead><tr><th>Espace</th><th>Dimensions</th><th>Usage</th></tr></thead><tbody>'+d.espaces.map(e=>'<tr><td>'+esc(e.type)+'</td><td>'+esc(e.dim)+'</td><td>'+esc(e.usage)+'</td></tr>').join("")+'</tbody></table></div></div>';
 h+=grid("Revenus, évaluation et dépenses",d.finances);
 if(d.renovations&&d.renovations.length)h+=grid("Rénovations",d.renovations.map(r=>[r.type,[r.annee,r.detail].filter(Boolean).join(", ")||"Oui"]));
 if(d.proches&&d.proches.length)h+='<div class="dsec"><h4>À proximité</h4><div class="tags">'+d.proches.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div></div>';
 h+=txt("Inclusions",d.inclusions)+txt("Exclusions",d.exclusions)+txt("Addenda",d.addenda);
 return h?'<div class="details">'+h+'</div>':""}
function open(id){cur=listings.find(l=>l.id===id);if(!cur)return;pi=0;
 const spec=(lab,v)=>v?'<div><span>'+lab+'</span>'+esc(v)+'</div>':'';
 const sujet=encodeURIComponent("Propriété "+cur.adresse+", "+cur.ville+" (MLS "+cur.id+")");
 dlg.innerHTML='<button class="close" aria-label="Fermer">×</button><div class="dlg"><div class="gal"><img id="gimg" alt="">'+
 (cur.photos.length>1?'<button class="nav prev" aria-label="Photo précédente">‹</button><button class="nav next" aria-label="Photo suivante">›</button>':'')+
 '<div class="idx" id="gidx"></div>'+(cur.video?'<button class="voirvid" type="button">▶ Voir la vidéo</button>':'')+'</div>'+(cur.photos.length>1?'<div class="thumbs" id="thumbs">'+cur.photos.map((p,i)=>'<img loading="lazy" data-i="'+i+'" src="'+esc(p.url)+'" alt="">').join("")+'</div>':'')+'<div class="info"><div class="main"><p class="over" style="margin:0 0 6px">'+esc(kind(cur))+' · '+esc(cur.statutTexte)+'</p>'+
 '<div class="price">'+priceOf(cur)+'</div><div class="addr">'+esc(cur.adresse)+'</div><div class="city">'+esc([cur.ville,cur.codePostal].filter(Boolean).join(", "))+'</div>'+
 '<div class="specs">'+spec("Logements",cur.logements)+spec("Chambres",cur.chambres)+spec("Salles de bain",cur.sallesDeBain)+spec("Salles d'eau",cur.sallesEau)+spec("Superficie habitable",cur.superficie)+spec("Terrain",cur.terrain)+spec("Année de construction",cur.anneeConstruction)+'</div>'+
 '<div class="desc">'+esc(cur.description)+'</div>'+det(cur.details)+(cur.lien?'<a class="mlslink" target="_blank" rel="noopener" href="'+esc(cur.lien)+'">No MLS '+esc(cur.id)+' · Voir l&#39;annonce complète ↗</a>':'<div class="mls">No MLS '+esc(cur.id)+'</div>')+'</div><div class="side">'+(cur.vendu?'<div class="pcta"><strong>Cette propriété est vendue.</strong><span class="note">Vous pensez vendre une propriété semblable? Je vous dis combien elle vaut, sans engagement.</span><div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="evaluation.html">Évaluation gratuite</a><a class="btn ghost" href="contact.html">Me joindre</a></div></div>':'')+
 '<form class="pcta docs" id="docs"><strong>Recevez tous les documents de cette propriété</strong><span class="note">Fiche descriptive, déclaration du vendeur, certificat, taxes et plus, envoyés par courriel.</span>'+
 '<div class="form" style="margin-top:12px;gap:10px"><div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px"><input name="prenom" placeholder="Prénom" required autocomplete="given-name"><input name="nomfamille" placeholder="Nom" required autocomplete="family-name"></div><input name="courriel" type="email" placeholder="Courriel" required autocomplete="email"><input name="telephone" type="tel" placeholder="Téléphone" autocomplete="tel">'+
 '<label style="display:flex;gap:8px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:400;font-size:13px"><input type="checkbox" required style="margin-top:3px"><span> J&#39;accepte que Gilles Jr. Dulude utilise ces renseignements pour m&#39;envoyer les documents et faire un suivi au sujet de cette propriété. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>'+
 '<button class="btn" type="submit">Recevoir les documents</button><div class="ok" id="docsok"></div></div></form>'+
 '<div class="pcta" style="background:transparent;border:1px solid var(--line)"><strong>Cette propriété vous intéresse ?</strong><div>'+
 '<a class="btn" href="contact.html?sujet=visite&mls='+encodeURIComponent(cur.id)+'&adresse='+encodeURIComponent(cur.adresse+(cur.ville?", "+cur.ville:""))+'">Demander une visite</a>'+
 (courtier.telephone?'<a class="btn ghost" href="tel:'+courtier.telephone.replace(/[^0-9+]/g,"")+'">'+esc(courtier.telephone)+'</a>':'')+
 (cur.visiteVirtuelle?'<a class="btn ghost" target="_blank" rel="noopener" href="'+esc(cur.visiteVirtuelle)+'">Visite virtuelle</a>':'')+
 '</div></div></div></div></div>';
 showPhoto();dlg.querySelector(".close").onclick=()=>{stopVid();dlg.close()};dlg.querySelector(".voirvid")?.addEventListener("click",playVid);
 if(cur.vendu){const x=dlg.querySelector("#docs");if(x){x.remove();const y=dlg.querySelector(".side .pcta[style]");if(y)y.remove()}}
 dlg.querySelector("#docs")&&dlg.querySelector("#docs").addEventListener("submit",async e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
  const payload={prenom:d.prenom,nomfamille:d.nomfamille,nom:d.prenom+" "+d.nomfamille,courriel:d.courriel,telephone:d.telephone||"",mls:cur.id,tag:"mls: "+cur.id,tag_source:"site web",tag_type:"acheteur",note:NOTE(f,"Demande de documents (site web)\\nPropriété : "+cur.adresse+", "+cur.ville+" (MLS "+cur.id+")"),adresse:cur.adresse+", "+cur.ville,source:"site web gillesdulude.com",demande:"documents",consentement:true};
  const ok=f.querySelector("#docsok");
  if(ava){try{await fetch(ava+(ava.includes("?")?"&":"?")+new URLSearchParams(payload),{mode:"no-cors"});
    ok.textContent="Merci ! Les documents s'en viennent dans votre boîte courriel (vérifiez aussi les indésirables).";ok.style.display="block";f.querySelector("button").disabled=true;return}catch(err){}}
  location.href="mailto:info@gillesdulude.com,gilles@gillesdulude.com?subject="+encodeURIComponent("Documents : "+cur.adresse+" (MLS "+cur.id+")")+"&body="+encodeURIComponent("Nom : "+d.prenom+" "+d.nomfamille+"\\nCourriel : "+d.courriel+"\\nTéléphone : "+(d.telephone||"")+"\\n\\nJ'aimerais recevoir les documents de la propriété No MLS "+cur.id+".");
 });
 dlg.querySelector(".prev")?.addEventListener("click",()=>step(-1));
 document.getElementById("thumbs")?.addEventListener("click",e=>{const t=e.target.closest("img[data-i]");if(t){pi=+t.dataset.i;showPhoto()}});dlg.querySelector(".next")?.addEventListener("click",()=>step(1));
 if(!dlg.open)dlg.showModal();history.replaceState(null,"","#"+encodeURIComponent(cur.id))}
function stopVid(){const v=dlg.querySelector(".gal video");if(v){v.pause();v.remove()}}
function playVid(){stopVid();const g=dlg.querySelector(".gal"),v=document.createElement("video");v.src=cur.video;v.controls=true;v.autoplay=true;v.playsInline=true;if(cur.affiche)v.poster=cur.affiche;g.appendChild(v);v.play().catch(()=>{})}
function showPhoto(){stopVid();const p=cur.photos[pi],img=$("#gimg");if(p){img.src=p.url;img.alt=p.legende||cur.adresse}
 const th=document.getElementById("thumbs");if(th){th.querySelectorAll("img").forEach((t,i)=>t.classList.toggle("on",i===pi));const a=th.children[pi];if(a)th.scrollTo({left:a.offsetLeft-(th.clientWidth-a.offsetWidth)/2,behavior:"smooth"})}$("#gidx").textContent=cur.photos.length?(pi+1)+" / "+cur.photos.length:""}
function step(d){if(!cur.photos.length)return;pi=(pi+d+cur.photos.length)%cur.photos.length;showPhoto()}
$("#grid").addEventListener("click",e=>{const c=e.target.closest(".card");if(c)open(c.dataset.id)});
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});
dlg.addEventListener("close",()=>history.replaceState(null,"",location.pathname+location.search));
document.addEventListener("keydown",e=>{if(!dlg.open)return;if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1)});
const d=new Date(majLe);$("#maj").textContent="Dernière mise à jour : "+d.toLocaleDateString("fr-CA",{day:"numeric",month:"long",year:"numeric"})+" à "+d.toLocaleTimeString("fr-CA",{hour:"2-digit",minute:"2-digit"});
draw();if(location.hash.length>1)open(decodeURIComponent(location.hash.slice(1)));
})();
</script>
` + footer(cfg) + end;
}

function pageContact(cfg) {
  const c = cfg.courtier;
  const action = cfg.formulaire?.action || "";
  return head(cfg, "Contact | Gilles Jr. Dulude, courtier immobilier résidentiel et commercial", "Joindre Gilles Jr. Dulude, courtier immobilier résidentiel et commercial : évaluation gratuite, projet de vente ou d'achat, visite d'une propriété.") +
    header(cfg, "contact.html") +
    pageHero("Contact", "Parlons de votre projet.", "Première rencontre sans engagement. Écrivez-moi ou appelez-moi, je vous réponds rapidement.") + `
<section><div class="wrap cols top-al">
  <div>
    <p class="over">Écrivez-moi</p>
    <form class="form" id="form" ${action ? `action="${esc(action)}" method="post"` : ""}>
      <div class="row"><label>Prénom<input name="prenom" required autocomplete="given-name"></label><label>Nom<input name="nomfamille" required autocomplete="family-name"></label></div>
      <div class="row"><label>Courriel<input name="courriel" type="email" required autocomplete="email"></label><label>Téléphone<input name="telephone" type="tel" autocomplete="tel"></label></div>
      <label>Votre projet<select name="sujet" id="sujet">
        <option value="evaluation">Évaluation gratuite de ma propriété</option>
        <option value="vente">Vendre ma propriété</option>
        <option value="achat">Acheter une propriété</option>
        <option value="visite">Visiter une propriété</option>
        <option value="autre">Autre question</option>
      </select></label>
      <label>Message<textarea name="message" id="message" placeholder="Adresse de la propriété, délais, questions..."></textarea></label>
      <label style="display:flex;gap:8px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:400;font-size:14px"><input type="checkbox" required style="margin-top:4px"><span> J'accepte que Gilles Jr. Dulude utilise ces renseignements pour répondre à ma demande et faire un suivi. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>
      <div><button class="btn" type="submit">Envoyer</button></div>
      <div class="ok" id="ok">Merci ! Votre message est prêt à être envoyé. Je vous réponds rapidement.</div>
    </form>
  </div>
  <div>
    ${cfg.rendezVous ? `<div style="margin-bottom:32px"><p class="over">Le plus simple</p><h3>Réservez un appel avec moi</h3><div class="rdv-ordi">${rdvFrame(cfg.rendezVous, 700)}</div><p class="rdv-tel"><a class="btn" href="${esc(cfg.rendezVous)}" target="_blank" rel="noopener">Choisir un moment</a></p></div>` : ""}
    <p class="over">Me joindre directement</p>
    <div class="coord">
      ${c.telephone ? `<a href="${telHref(c.telephone)}"><span>Téléphone</span><b>${esc(c.telephone)}</b></a>` : ""}
      ${c.courriel ? `<a href="mailto:${esc(c.courriel)}"><span>Courriel</span><b>${esc(c.courriel)}</b></a>` : ""}
      <div><span>Agence</span>${adresseLignes(c, true)}</div>
      ${cfg.reseaux ? `<div class="suivez"><span>Suivez-moi</span><p class="socrow">${socialLinks(cfg, "socx")}</p></div>` : ""}
      <div><span>Secteurs desservis</span><b>Rive-Sud de Montréal</b><br>${SECTEURS.map((v) => `<span style="display:inline;font:inherit;color:inherit;white-space:nowrap">${v}</span>`).join(", ")}</div>
      <div><span>Langues</span><b>Français et anglais</b></div>
    </div>
  </div>
</div></section>
<script>
(()=>{const p=new URLSearchParams(location.search);const s=p.get("sujet");if(s&&document.querySelector('#sujet option[value="'+s+'"]'))document.getElementById("sujet").value=s;
const mls=p.get("mls"),adr=p.get("adresse");if(adr||mls)document.getElementById("message").value=(adr?"Bonjour, j'aimerais visiter la propriété au "+adr:"Bonjour, j'aimerais visiter la propriété No MLS "+mls)+".\\n\\n";
const f=document.getElementById("form");
f.addEventListener("submit",e=>{
  if(f.getAttribute("action"))return;
  e.preventDefault();const d=new FormData(f);
  const AVA=${JSON.stringify(cfg.ava?.webhook || "")};
  if(AVA){const o=Object.fromEntries(d);o.nom=(o.prenom||"")+" "+(o.nomfamille||"");o.source="site web gillesdulude.com";o.demande=o.sujet;o.tag_source="site web";const ty={evaluation:"vendeur",vente:"vendeur",achat:"acheteur",visite:"acheteur"}[o.sujet];if(ty)o.tag_type=ty;o.note=NOTE(f,"Formulaire de contact (site web)"+(mls?"\\nPropriété : MLS "+mls:""));const pj=f.sujet.options[f.sujet.selectedIndex].text;o.email_sujet=pj+" : "+o.nom+(mls?" (MLS "+mls+")":"");o.email_corps=MAILHTML((o.message||"(aucun message)")+"\\n\\n"+o.nom+"\\n"+(o.telephone||"")+"\\n"+(o.courriel||""))+"<br><br><span style=\\\"color:#888;font-size:12px\\\">Envoyé depuis le formulaire de contact de gillesdulude.com. La fiche et l'opportunité sont créées dans Ava.</span>";if(mls){o.mls=mls;o.tag="mls: "+mls}
    fetch(AVA+(AVA.includes("?")?"&":"?")+new URLSearchParams(o),{mode:"no-cors"}).then(()=>{const k=document.getElementById("ok");k.textContent="Merci ! Votre message est envoyé. Je vous réponds rapidement.";k.style.display="block";f.reset()});return}const sujet=f.sujet.options[f.sujet.selectedIndex].text;
  const corps="Nom : "+d.get("prenom")+" "+d.get("nomfamille")+"\\nTéléphone : "+(d.get("telephone")||"")+"\\nCourriel : "+d.get("courriel")+"\\nProjet : "+sujet+"\\n\\n"+(d.get("message")||"");
  location.href="mailto:info@gillesdulude.com,gilles@gillesdulude.com?subject="+encodeURIComponent("Site web : "+sujet)+"&body="+encodeURIComponent(corps);
  document.getElementById("ok").style.display="block";
});})();
</script>
` + footer(cfg) + end;
}


function pageApprobation(cfg) {
  const HOOK = "https://services.leadconnectorhq.com/hooks/ILy8UOL6elLU6t3EBhkm/webhook-trigger/67e7b8fc-5a09-4d1c-b65b-c9495ef13dcc";
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Approbation d'un article | Gilles Jr. Dulude</title>
<style>body{margin:0;background:#F9F6F4;font:16px/1.6 Arial,Helvetica,sans-serif;color:#130F0C}.c{max-width:560px;margin:0 auto;padding:40px 22px}.carte{background:#fff;padding:34px 28px}h1{font-size:24px;line-height:1.25;margin:6px 0 18px}.sur{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#9E9993;margin:0}p{margin:0 0 16px}textarea{width:100%;box-sizing:border-box;min-height:200px;border:1px solid #CFC9C2;padding:14px;font:16px/1.5 Arial,sans-serif;margin:6px 0 18px}button{width:100%;border:0;background:#130F0C;color:#fff;padding:18px;font:bold 14px Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}button.b{background:#fff;color:#130F0C;border:2px solid #130F0C;margin-top:12px}button:disabled{opacity:.5}.ok{display:none;background:#EAF3EA;padding:18px;margin-top:6px}.lien{display:block;text-align:center;margin-top:18px;color:#9E9993;font-size:14px}.logo{display:block;width:150px;margin:0 auto 26px}</style></head><body><div class="c">
<img class="logo" src="assets/logo-h-dark.png" alt="Gilles Jr. Dulude" onerror="this.style.display='none'">
<div class="carte"><p class="sur">Article de blogue</p><h1 id="t">Article</h1>
<div id="vA"><p>Vous confirmez que l'article peut être publié tel quel sur le site ?</p><button id="bA">Oui, j'approuve l'article</button><button class="b" id="vers">Je veux plutôt des changements</button></div>
<div id="vM"><p>Écrivez ce que vous voulez changer, ou ce que vous n'aimez pas. Vous pouvez aussi demander un tout autre sujet.</p><textarea id="m" placeholder="Ex. : changer le titre, enlever le 2e paragraphe, prendre une autre photo, écrire sur un autre sujet..."></textarea><button id="bM">Envoyer mes changements</button></div>
<div class="ok" id="ok"></div></div>
<a class="lien" href="index.html">gillesdulude.com</a></div>
<script>(()=>{const q=new URLSearchParams(location.search),slug=(q.get("slug")||"").replace(/\\.html$/,""),act=q.get("a")||"approuver",HOOK=${JSON.stringify(HOOK)};
const t=document.getElementById("t"),vA=document.getElementById("vA"),vM=document.getElementById("vM"),ok=document.getElementById("ok");
t.textContent=q.get("t")||slug.replace(/^blogue-/,"").replace(/-/g," ");
const voir=a=>{vA.style.display=a==="approuver"?"":"none";vM.style.display=a==="modifier"?"":"none"};voir(act);
document.getElementById("vers").onclick=()=>voir("modifier");
const envoyer=(objet,message,b,txt)=>{if(!slug){ok.textContent="Lien incomplet : le nom de l'article manque.";ok.style.display="block";return}b.disabled=true;
 fetch(HOOK+"?"+new URLSearchParams({objet,message,slug,action:act}),{mode:"no-cors"}).then(()=>{vA.style.display="none";vM.style.display="none";ok.textContent=txt;ok.style.display="block"}).catch(()=>{b.disabled=false;ok.textContent="L'envoi n'a pas fonctionné. Réessayez dans un instant.";ok.style.display="block"})};
document.getElementById("bA").onclick=e=>envoyer("APPROUVÉ "+slug,"J'approuve l'article tel quel.",e.target,"Merci, c'est approuvé. L'article sera publié automatiquement d'ici quelques heures (vérifications à 10 h 17 et 15 h 17).");
document.getElementById("bM").onclick=e=>{const m=document.getElementById("m").value.trim();if(!m){document.getElementById("m").focus();return}
 envoyer("MODIFIER "+slug,m.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\\n/g,"<br>"),e.target,"Merci, vos changements sont envoyés. Une nouvelle version vous sera envoyée par courriel pour approbation.")};})();</script>
</body></html>`;
}

// Page Noël (carte de Noël avec code QR) : hors menu. Pour ajouter la vidéo, mettre un lien MP4 ou YouTube dans NOEL_VIDEO.
const NOEL_VIDEO = "assets/noel/video-fetes.mp4";
const NOEL_POSTER = "assets/noel/video-fetes.jpg"; // image affichée avant la lecture (iPhone n'affiche rien sinon)
function pageNoel(cfg) {
  const v = NOEL_VIDEO.trim();
  let video = "";
  const yt = v.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([\w-]{11})/);
  if (yt) video = `<div class="noel-video"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0" title="Vidéo des Fêtes de Gilles Jr. Dulude" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
  else if (v) video = `<div class="noel-video" id="nv"><video src="${esc(v)}"${NOEL_POSTER ? ` poster="${esc(NOEL_POSTER)}"` : ""} playsinline preload="metadata"></video>
    <button type="button" class="nv-go" aria-label="Faire jouer le conte de Noël"><span class="nv-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span><span class="nv-t">Appuyez sur play pour faire jouer<br>le conte de Noël</span><span class="nv-ed">Édition spéciale Dulude</span></button>
    <button type="button" class="nv-x" aria-label="Fermer la vidéo">Fermer <span aria-hidden="true">✕</span></button></div>
  <script>(()=>{const w=document.getElementById("nv"),vd=w.querySelector("video"),go=w.querySelector(".nv-go"),x=w.querySelector(".nv-x"),mob=matchMedia("(max-width:860px)");
const fermer=()=>{w.classList.remove("couche");document.documentElement.classList.remove("nv-lock")};
go.onclick=()=>{vd.controls=true;w.classList.add("joue");if(mob.matches){w.classList.add("couche");document.documentElement.classList.add("nv-lock")}vd.play().catch(()=>{})};
x.onclick=()=>{vd.pause();fermer()};vd.addEventListener("ended",()=>{fermer();vd.controls=false;w.classList.remove("joue");vd.load()})})();</script>`;
  const css = `<style>.noel{padding:90px 0 110px;text-align:center}.noel .wrap{max-width:760px}.noel .lead{max-width:560px;margin:0 auto 40px}.noel-video{position:relative;width:100%;aspect-ratio:16/9;background:#130F0C;margin:0 auto 44px}.noel-video iframe,.noel-video video{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;object-fit:contain;background:#130F0C}.nv-go{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;border:0;padding:20px;cursor:pointer;color:#F9F6F4;font:inherit;background:linear-gradient(rgba(19,15,12,.35),rgba(19,15,12,.72))}.nv-play{display:flex;align-items:center;justify-content:center;width:74px;height:74px;border:1px solid rgba(249,246,244,.85);background:rgba(19,15,12,.35);transition:background .3s}.nv-play svg{width:30px;height:30px;margin-left:4px}.nv-go:hover .nv-play{background:rgba(249,246,244,.14)}.nv-t{font-size:16px;line-height:1.45;max-width:420px}.nv-ed{font-size:10.5px;letter-spacing:.32em;text-transform:uppercase;opacity:.8}.joue .nv-go{display:none}.nv-x{display:none}.noel-video.couche{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;aspect-ratio:auto;margin:0;z-index:9999;background:#130F0C}.couche .nv-x{display:flex;align-items:center;gap:8px;position:absolute;z-index:3;top:14px;left:14px;border:1px solid rgba(249,246,244,.5);background:rgba(19,15,12,.6);color:#F9F6F4;font:inherit;font-size:10.5px;letter-spacing:.24em;text-transform:uppercase;padding:9px 12px;cursor:pointer}@media (orientation:portrait){.noel-video.couche video{inset:auto;top:50%;left:50%;width:100vh;width:100dvh;height:100vw;transform:translate(-50%,-50%) rotate(90deg)}.couche .nv-x{left:calc(100% - 14px);transform-origin:0 0;transform:rotate(90deg)}}html.nv-lock,html.nv-lock body{overflow:hidden}@media (max-width:860px){.nv-play{width:62px;height:62px}.nv-t{font-size:14.5px}.nv-ed{font-size:9.5px}}.noel-suivre{margin:0 auto;max-width:620px}.noel-ey{display:flex;align-items:center;gap:18px;justify-content:center;font-size:11px;letter-spacing:.32em;text-transform:uppercase;color:#8A857D;margin-bottom:26px}.noel-ey::before,.noel-ey::after{content:"";height:1px;width:56px;background:#CFC8BA}.noel-va{display:flex;justify-content:center;align-items:center;gap:26px}.noel-va a{display:flex;align-items:center;gap:9px;color:var(--nb);text-decoration:none;font-size:11.5px;letter-spacing:.26em;text-transform:uppercase;padding-bottom:7px;border-bottom:1px solid rgba(19,15,12,.5);transition:opacity .3s,border-color .3s}.noel-va a svg{width:16px;height:16px}.noel-va a:hover{opacity:.6}.noel-va i{width:1px;height:20px;background:#CFC8BA}@media (max-width:860px){.noel{padding:60px 0 80px}.noel-va{gap:22px}}</style>`;
  return head(cfg, "Joyeux temps des Fêtes! | Gilles Jr. Dulude", v ? "Merci d'avoir scanné ma carte! Voici ma vidéo des Fêtes." : "Merci d'avoir scanné ma carte! Ma vidéo des Fêtes arrive très bientôt.", css).replace("<head>", '<head><meta name="robots" content="noindex">') +
    header(cfg, "noel.html") +
    pageHero("Temps des Fêtes", "Joyeux temps <em>des Fêtes!</em>", "") + `
<section class="noel"><div class="wrap">
  ${video}
  <p class="lead">${v ? "Merci d'avoir scanné ma carte! Voici ma vidéo des Fêtes. Je vous souhaite un magnifique temps des Fêtes." : "Merci d'avoir scanné ma carte! Ma vidéo arrive très bientôt. Revenez la voir d'ici quelques jours."}</p>
  <div class="noel-suivre">
    <div class="noel-ey">Suivez-moi</div>
    <div class="noel-va">
      <a href="https://www.facebook.com/GillesJrDulude/" target="_blank" rel="noopener">${ICO_FB}<span>Facebook</span></a><i></i>
      <a href="https://www.instagram.com/gillesjrdulude/" target="_blank" rel="noopener">${ICO_IG}<span>Instagram</span></a>
    </div>
  </div>
</div></section>
` + footer(cfg, { sansClavardage: true }) + end;
}

// ---------- Galerie vidéos (demande de Gilles, 18 déc. 2026) ----------
// Contenu : contenu/galerie.json. Les vidéos des propriétés restent même après la vente (vidéos de Gilles, sans prix ni statut Centris).
function pageGalerie(cfg) {
  const f = "contenu/galerie.json";
  const g = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
  const props = g.proprietes || [];
  const ig = (g.instagram || []).map((u) => String(u).match(/^https?:\/\/(?:www\.)?instagram\.com\/(p|reel|reels)\/([\w-]+)/)).filter(Boolean).map((m) => `https://www.instagram.com/${m[1] === "p" ? "p" : "reel"}/${m[2]}/`);
  const insta = cfg.reseaux?.instagram || "https://www.instagram.com/gillesjrdulude/";
  const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
  const tuiles = props.map((p, i) => `<button type="button" class="gv" data-i="${i}">
    <span class="gv-img"><img src="${esc(p.affiche)}" alt="" loading="lazy">${p.boucle ? `<video class="gv-boucle" muted loop playsinline preload="none" src="${esc(p.boucle)}"></video>` : ""}<span class="gv-voile"></span><span class="gv-play">${play}</span></span>
    <span class="gv-txt"><span class="gv-ville">${esc(p.ville)}</span><span class="gv-rue">${esc(p.rue)}</span><span class="gv-duree">Regarder${p.duree ? ` · ${esc(p.duree)}` : ""}</span></span>
  </button>`).join("");
  const igBloc = ig.length ? `<div class="gv-ig">${ig.map((u) => `<blockquote class="instagram-media" data-instgrm-permalink="${u}" data-instgrm-version="14"><a href="${u}" target="_blank" rel="noopener">Voir cette vidéo sur Instagram</a></blockquote>`).join("")}</div><script async src="https://www.instagram.com/embed.js"></script>` : "";
  const css = `<style>
.gv-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:40px 28px}
.gv{all:unset;cursor:pointer;display:block;color:var(--nb)}
.gv-img{position:relative;display:block;aspect-ratio:3/4;overflow:hidden;background:var(--nb)}
.gv-img img,.gv-boucle{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.7,.2,1),opacity .5s}
.gv-boucle{opacity:0}.gv.joue .gv-boucle{opacity:1}
.gv:hover .gv-img img,.gv:hover .gv-boucle{transform:scale(1.03)}
.gv-voile{position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,15,12,0) 55%,rgba(19,15,12,.55))}
.gv-play{position:absolute;left:24px;bottom:24px;display:flex;align-items:center;justify-content:center;width:58px;height:58px;border:1px solid rgba(249,246,244,.85);color:#F9F6F4;background:rgba(19,15,12,.3);transition:background .3s}
.gv-play svg{width:22px;height:22px;margin-left:3px}
.gv:hover .gv-play,.gv:focus-visible .gv-play{background:rgba(249,246,244,.16)}
.gv:focus-visible{outline:2px solid var(--nb);outline-offset:4px}
.gv-txt{display:flex;flex-direction:column;gap:6px;padding:20px 0 0;border-bottom:1px solid var(--line);padding-bottom:18px}
.gv-ville{font-size:11.5px;letter-spacing:.2em;text-transform:uppercase;color:var(--ch)}
.gv-rue{font-size:22px;font-weight:600;text-transform:uppercase;letter-spacing:.02em}
.gv-duree{font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--ch)}
.gv-ig{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;align-items:start;margin-top:44px}
.gv-ig .instagram-media{margin:0!important;min-width:0!important;width:100%!important;max-width:none!important}
.ig-suivre{display:flex;justify-content:space-between;align-items:center;gap:32px;flex-wrap:wrap}
.ig-suivre h2{margin:0}
.gv-dlg{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;background:#130F0C}
.gv-dlg::backdrop{background:#130F0C}
.gv-dlg video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#130F0C}
.gv-x{position:absolute;z-index:2;top:16px;right:16px;display:flex;align-items:center;gap:10px;border:1px solid rgba(249,246,244,.5);background:rgba(19,15,12,.6);color:#F9F6F4;font:inherit;font-size:11px;letter-spacing:.24em;text-transform:uppercase;padding:10px 14px;cursor:pointer}
.gv-x:hover{background:rgba(249,246,244,.14)}
html.gv-lock{overflow:hidden}
@media (max-width:1000px){.gv-grille,.gv-ig{grid-template-columns:repeat(2,1fr)}}
@media (max-width:640px){.gv-grille,.gv-ig{grid-template-columns:1fr;gap:36px}.gv-rue{font-size:20px}.gv-play{width:52px;height:52px;left:18px;bottom:18px}}
</style>`;
  return head(cfg, "Galerie vidéos | Gilles Jr. Dulude, courtier immobilier", "Les vidéos des propriétés de Gilles Jr. Dulude, courtier immobilier sur la Rive-Sud, et ses capsules immobilières sur Instagram.", css) +
    header(cfg, "galerie.html") +
    pageHero("Galerie", "Mes propriétés <em>en vidéo.</em>", "Chaque propriété que je représente mérite d'être vue sous son meilleur jour.") + `
<section><div class="wrap">
  <p class="over">Propriétés en vidéo</p>
  <h2 style="margin-bottom:44px">Une mise en valeur <em>qui fait vendre.</em></h2>
  <div class="gv-grille">${tuiles}</div>
</div></section>

<section class="beige"><div class="wrap">
  <div class="ig-suivre"><div><p class="over">Sur Instagram</p><h2>Mes capsules <em>immobilières.</em></h2><p class="lead" style="margin:18px 0 0;max-width:560px">Mes conseils, les coulisses de mes ventes et mes nouvelles propriétés.</p></div>
  <a class="btn" href="${esc(insta)}" target="_blank" rel="noopener">Suivre @gillesjrdulude <span class="fl">→</span></a></div>
  ${igBloc}
</div></section>

${band("Votre propriété en vedette?", "Photos, vidéo et campagnes ciblées pour attirer les bons acheteurs.", "Obtenir mon évaluation", "evaluation.html", "")}

<dialog class="gv-dlg" id="gvdlg" aria-label="Vidéo"><button type="button" class="gv-x" aria-label="Fermer la vidéo">Fermer <span aria-hidden="true">✕</span></button></dialog>
<script>(()=>{const P=${JSON.stringify(props.map((p) => ({ v: p.video, a: p.affiche })))},d=document.getElementById("gvdlg");
const fermer=()=>{const v=d.querySelector("video");if(v){v.pause();v.remove()}document.documentElement.classList.remove("gv-lock");if(d.open)d.close()};
document.querySelectorAll(".gv").forEach(b=>{const p=P[b.dataset.i],l=b.querySelector(".gv-boucle");
 b.addEventListener("click",()=>{fermer();const v=document.createElement("video");v.src=p.v;v.controls=true;v.autoplay=true;v.playsInline=true;if(p.a)v.poster=p.a;d.appendChild(v);document.documentElement.classList.add("gv-lock");if(d.showModal)d.showModal();else d.setAttribute("open","");v.play().catch(()=>{})});
 if(l&&matchMedia("(hover:hover)").matches){b.addEventListener("mouseenter",()=>l.play().then(()=>b.classList.add("joue")).catch(()=>{}));b.addEventListener("mouseleave",()=>{l.pause();b.classList.remove("joue")})}});
d.querySelector(".gv-x").addEventListener("click",fermer);d.addEventListener("close",fermer);})();</script>
` + footer(cfg) + end;
}

function pageConfidentialite(cfg) {
  const c = cfg.courtier;
  const courriel = esc(c.courriel), tel = esc(c.telephone);
  return head(cfg, "Politique de confidentialité | Gilles Jr. Dulude", "Comment Gilles Jr. Dulude, courtier immobilier résidentiel et commercial, recueille, utilise et protège vos renseignements personnels.") +
    header(cfg, "confidentialite.html") +
    pageHero("Confidentialité", "Vos renseignements, <em>protégés.</em>", "Comment je recueille, j'utilise et je protège vos renseignements personnels.") + `
<section><div class="wrap prose">
  <p class="note">En vigueur depuis le 6 novembre 2026. Dernière mise à jour : 6 novembre 2026.</p>

  <h2>Qui est responsable</h2>
  <p>Gilles Jr. Dulude, courtier immobilier résidentiel et commercial, est responsable de la protection des renseignements personnels recueillis sur ce site.</p>
  <p>Pour toute question ou demande : <a href="mailto:${courriel}">${courriel}</a>, ${tel}.<br>${esc(c.agence)}, ${esc(c.adresseAgence || "")}</p>

  <h2>Ce que je recueille</h2>
  <p>Seulement ce que vous me donnez vous-même, quand vous remplissez un formulaire, écrivez au clavardage ou réservez un rendez-vous :</p>
  <ul>
    <li>votre prénom et votre nom;</li>
    <li>votre courriel et votre numéro de téléphone;</li>
    <li>votre demande ou votre message (par exemple, la propriété qui vous intéresse ou votre projet de vente ou d'achat);</li>
    <li>le moment de votre rendez-vous, si vous en réservez un.</li>
  </ul>
  <p>Le site ne vous demande jamais de renseignements bancaires ni de numéro d'assurance sociale.</p>

  <h2>Pourquoi je les utilise</h2>
  <ul>
    <li>répondre à votre demande et vous envoyer les documents d'une propriété;</li>
    <li>planifier un appel, une visite ou une rencontre;</li>
    <li>faire un suivi au sujet de votre projet immobilier;</li>
    <li>vous envoyer des textos ou des courriels, si vous l'avez accepté.</li>
  </ul>
  <p>Je ne vends jamais vos renseignements et je ne les utilise pas à d'autres fins sans votre consentement.</p>

  <h2>Qui y a accès</h2>
  <p>Seuls Gilles Jr. Dulude et les membres de son équipe qui en ont besoin pour vous servir y ont accès. Certains outils m'aident à faire fonctionner le site :</p>
  <ul>
    <li><strong>Ava Client</strong> (plateforme LeadConnector) : gestion des contacts, formulaires, clavardage, calendrier et envoi des courriels et textos;</li>
    <li><strong>GitHub Pages</strong> : hébergement du site;</li>
    <li><strong>Google Fonts</strong> : affichage des polices de caractères du site.</li>
  </ul>
  <p>Ces fournisseurs peuvent conserver des renseignements sur des serveurs situés à l'extérieur du Québec, notamment aux États-Unis. Je fais affaire avec eux seulement pour les besoins décrits ici.</p>

  <h2>Témoins (cookies) et données techniques</h2>
  <p>Le site lui-même n'utilise pas d'outil de suivi publicitaire ni de statistiques. Comme tout site web, l'hébergeur et les outils ci-dessus peuvent recevoir des données techniques, comme votre adresse IP et le type de navigateur, pour afficher les pages. Le clavardage et le calendrier peuvent utiliser des témoins pour fonctionner. Vous pouvez les refuser ou les effacer dans les réglages de votre navigateur.</p>

  <h2>Combien de temps je les garde</h2>
  <p>Je garde vos renseignements tant qu'ils sont utiles pour votre projet immobilier ou pour respecter mes obligations professionnelles. Ensuite, ils sont détruits.</p>

  <h2>Vos droits</h2>
  <p>Vous pouvez en tout temps :</p>
  <ul>
    <li>demander à voir les renseignements que je détiens sur vous;</li>
    <li>les faire corriger;</li>
    <li>retirer votre consentement ou demander qu'ils soient supprimés;</li>
    <li>vous désabonner des textos en répondant STOP, ou des courriels avec le lien de désabonnement.</li>
  </ul>
  <p>Écrivez-moi simplement à <a href="mailto:${courriel}">${courriel}</a>. Je vous réponds dans un délai de 30 jours.</p>
  <p>Si vous n'êtes pas satisfait de ma réponse, vous pouvez vous adresser à la Commission d'accès à l'information du Québec.</p>

  <h2>Sécurité</h2>
  <p>Vos renseignements sont conservés dans des outils protégés par mot de passe, accessibles seulement aux personnes autorisées. En cas d'incident de confidentialité qui présente un risque sérieux, vous en serez avisé, comme la loi le prévoit.</p>

  <h2>Changements</h2>
  <p>Cette politique peut être mise à jour. La date de la dernière mise à jour est indiquée en haut de la page.</p>
</div></section>
` + footer(cfg) + end;
}


// Raccourci « Portail » pour l'écran d'accueil du iPhone (hors menus, non indexé).
// Redirige aussitôt vers l'application Apps Script, sauf avec ?installer (laisse le temps d'ajouter à l'écran d'accueil).
function pagePortail() {
  const CIBLE = "https://script.google.com/a/macros/gillesdulude.com/s/AKfycbwsMhzijPj93ywFrYhLTF3Dga3_L7_VYUz8ey6B3m10GOBmeOqCmFloYxm9bVkbVm6uzg/exec";
  const ICONE = "/assets/espace-client-icone-512.png";
  return `<!DOCTYPE html><html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>Portail</title>
<link rel="icon" type="image/png" sizes="512x512" href="${ICONE}"><link rel="apple-touch-icon" href="${ICONE}">
<meta name="apple-mobile-web-app-title" content="Portail"><meta name="application-name" content="Portail"><meta name="theme-color" content="#130F0C">
<script>if(!/[?&]installer\\b/.test(location.search))location.replace(${JSON.stringify(CIBLE)});</script>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#130F0C;color:#F9F6F4;font:16px/1.6 Gantari,system-ui,-apple-system,sans-serif;text-align:center}.c{padding:40px 24px;max-width:420px}img{width:96px;height:96px;display:block;margin:0 auto 22px}h1{font-weight:500;font-size:13px;letter-spacing:.18em;text-transform:uppercase;margin:0 0 14px}p{margin:0 0 26px;color:rgba(249,246,244,.75)}a{display:inline-block;background:#F9F6F4;color:#130F0C;text-decoration:none;font-weight:600;padding:14px 34px}</style>
</head><body><div class="c"><img src="${ICONE}" alt=""><h1>Portail</h1>
<p>Pour ajouter le portail à l'écran d'accueil : touchez Partager, puis « Sur l'écran d'accueil ».</p>
<a href="${CIBLE}">Continuer</a></div></body></html>`;
}

function llmsTxt(cfg) {
  const c = cfg.courtier, r = cfg.reseaux || {};
  return `# Gilles Jr. Dulude, courtier immobilier résidentiel et commercial

> Courtier immobilier résidentiel et commercial chez Royal LePage Distinction, sur la Rive-Sud de Montréal (Québec). Spécialisé dans la vente et l'achat de propriétés résidentielles et d'immeubles à revenus (duplex, triplex, plex). Ancien entrepreneur général avec 10 ans d'expérience en construction et rénovation.

## Secteurs desservis
${SECTEURS.map((v) => "- " + v).join("\n")}

## Distinctions Royal LePage
${PRIX.map(([n, y]) => `- ${n} (${y})`).join("\n")}

## Avis
- Note de 5,0 sur 5 sur Google (fiche « Équipe Dulude - Immobilier »)

## Coordonnées
- Téléphone : ${c.telephone}
- Courriel : ${c.courriel}
- Agence : ${c.agence}, ${c.adresseAgence || ""}
- Facebook : ${r.facebook || ""}
- Instagram : ${r.instagram || ""}

## Pages
- [Accueil](index.html)
- [À propos](a-propos.html)
- [Vendre](vendre.html)
- [Blogue](blogue.html)
- [Acheter](acheter.html)
- [Investir en multilogement](investir.html)
- [Marché immobilier de la Rive-Sud](marche.html)
- [Propriétés à vendre](proprietes.html)
- [Contact](contact.html)

## Questions fréquentes
${[...FAQ.vendre(cfg), ...FAQ.acheter(cfg), ...FAQ.investir(cfg)].map(([q, r]) => `### ${q}\n${r}`).join("\n\n")}
`;
}


const fmt$ = (n) => Math.round(n).toLocaleString("fr-CA").replace(/ /g, " ") + " $";
const fleche = (v, inverse = false) => { const up = v > 0, dn = v < 0; const cls = !v ? "eq" : (up !== inverse ? "up" : "dn"); return `<span class="var ${cls}">${up ? "▲" : dn ? "▼" : "●"} ${v > 0 ? "+" : ""}${v} %</span>`; };
const flecheJ = (v) => `<span class="var ${v > 0 ? "dn" : v < 0 ? "up" : "eq"}">${v > 0 ? "▲ +" : v < 0 ? "▼ " : "● "}${v} j</span>`;

function marcheStats(cfg) {
  const m = cfg.marche; if (!m) return "";
  const prix = Object.entries(m.prix).map(([t, [v, d]]) => `<div class="kpi"><span>Prix médian · ${t}</span><b>${fmt$(v)}</b>${fleche(d)}</div>`).join("");
  const delais = Object.entries(m.delais).map(([t, [v, d]]) => `<div><b>${v} jours</b><span>${t}</span>${flecheJ(d)}</div>`).join("");
  return `<div class="kpis">
    ${prix}
    <div class="kpi"><span>Ventes du mois</span><b>${m.ventes[0].toLocaleString("fr-CA")}</b>${fleche(m.ventes[1])}</div>
    <div class="kpi"><span>Propriétés à vendre</span><b>${m.inscriptions[0].toLocaleString("fr-CA")}</b>${fleche(m.inscriptions[1])}</div>
  </div>
  <div class="lecture"><p class="over" style="margin:0 0 6px">Ce que ça veut dire</p><p style="margin:0">${esc(m.lecture)}</p></div>
  <h3 style="margin:40px 0 14px">Délai moyen pour vendre</h3>
  <div class="prix delais">${delais}</div>
  <p class="note" style="margin-top:18px">Variations par rapport au même mois l'an dernier. Source : ${esc(m.source)}. ${esc(m.region)}.</p>${m.majLe ? `<p class="note" style="margin-top:4px">Dernière mise à jour : ${dateFr(m.majLe)}</p>` : ""}`;
}

function pageMarche(cfg) {
  const m = cfg.marche || {};
  return head(cfg, "Marché immobilier Rive-Sud | Gilles Jr. Dulude", `Statistiques du marché immobilier de la ${m.region || "Rive-Sud"} (${m.mois || ""}) et calculateur de rendement pour multilogement.`) +
    header(cfg, "marche.html") +
    pageHero("Marché", "Le marché <em>en chiffres.</em>", `${m.region || "Rive-Sud de Montréal"}, ${(m.moisTitre || m.mois || "").toLowerCase()}. Pour savoir quand acheter, vendre ou investir.`) + `
<section><div class="wrap">
  ${marcheStats(cfg)}
</div></section>



<section><div class="wrap cols top-al">
  <div><p class="over">Chaque mois</p><h2>Recevez les chiffres <em>de votre secteur.</em></h2>
  <p class="lead">Les prix, les ventes et ce que ça change pour vous, une fois par mois dans votre boîte courriel. Désabonnement en un clic.</p></div>
  <form class="form" id="stats">
    <div class="row"><label>Prénom<input name="prenom" required autocomplete="given-name"></label><label>Nom<input name="nomfamille" required autocomplete="family-name"></label></div>
    <label>Courriel<input name="courriel" type="email" required autocomplete="email"></label>
    <label>Votre secteur<select name="secteur">${SECTEURS.map((v) => `<option>${v}</option>`).join("")}<option>Autre secteur de la Rive-Sud</option></select></label>
    <label>Vous êtes plutôt<select name="profil"><option>Propriétaire qui pense vendre</option><option>Acheteur</option><option>Investisseur (plex)</option><option>Simplement curieux</option></select></label>
    <label style="display:flex;gap:8px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:400;font-size:14px"><input type="checkbox" required style="margin-top:4px"><span> J'accepte de recevoir les statistiques et l'infolettre de Gilles Jr. Dulude par courriel. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>
    <div><button class="btn" type="submit">M'inscrire</button></div>
    <div class="ok" id="statsok"></div>
  </form>
</div></section>
<script>
(()=>{
const s=document.getElementById("stats");const AVA=${JSON.stringify(cfg.ava?.webhook || "")};
s.addEventListener("submit",e=>{e.preventDefault();const d=Object.fromEntries(new FormData(s));
 const o={prenom:d.prenom,nomfamille:d.nomfamille,nom:d.prenom+" "+d.nomfamille,courriel:d.courriel,secteur:d.secteur,profil:d.profil,tag:"infolettre",tag_source:"site web",note:NOTE(s,"Inscription aux statistiques de secteur (site web)"),source:"site web gillesdulude.com",demande:"infolettre statistiques",consentement:true};
 const k=document.getElementById("statsok");
 if(AVA){fetch(AVA+(AVA.includes("?")?"&":"?")+new URLSearchParams(o),{mode:"no-cors"}).then(()=>{k.textContent="Merci! Vous recevrez les prochaines statistiques de votre secteur par courriel.";k.style.display="block";s.reset()});return}
 location.href="mailto:info@gillesdulude.com,gilles@gillesdulude.com?subject="+encodeURIComponent("Inscription infolettre statistiques")+"&body="+encodeURIComponent(d.prenom+" "+d.nomfamille+" ("+d.courriel+"), secteur : "+d.secteur+", "+d.profil)});
})();
</script>
<section class="bande-photo bande-fin"><img class="bp-img" src="https://images.unsplash.com/photo-1603298108410-e6f28ad2708d?auto=format&fit=crop&w=2200&q=80" srcset="https://images.unsplash.com/photo-1603298108410-e6f28ad2708d?auto=format&fit=crop&w=900&q=80 900w, https://images.unsplash.com/photo-1603298108410-e6f28ad2708d?auto=format&fit=crop&w=2200&q=80 2200w" sizes="100vw" alt="" loading="lazy"><div class="bp-voile"></div><div class="bp-txt">
  <p class="tag">Votre situation</p>
  <p class="bp-phrase">Est-ce le bon moment pour votre projet?</p>
  <div class="btns"><a class="btn plein" href="${esc(RDV(cfg))}"${rdvAttrs(cfg)}>Réserver un appel <span class="fl">→</span></a><a class="btn trait" href="tel:${cfg.courtier.telephone.replace(/[^\d+]/g, "")}">${esc(cfg.courtier.telephone)}</a></div>
</div></section>
` + footer(cfg) + end;
}

// Page d'accueil au style de la page d'essai (entête et haut de page du site, reste au nouveau style)
function accueilEssai(cfg, listings, essai = false) {
  const acc = pageAccueil(cfg, listings), i0 = acc.indexOf('<header class="top'), i1 = acc.indexOf("</section>", acc.indexOf('<section class="hero dark')) + 10;
  const versParent = (h) => h.replace(/(href|src)="(?!https?:|#|mailto:|tel:|\.\.\/)([^"]+)"/g, '$1="../$2"').replace(/url\((["']?)assets\//g, "url($1../assets/");
  const c = cfg.courtier;
  const titre = `${c.nom} | Courtier immobilier résidentiel et commercial, Rive-Sud de Montréal`, desc = "Gilles Jr. Dulude, courtier immobilier résidentiel et commercial chez Royal LePage Distinction, sur la Rive-Sud. Vendre, acheter ou investir, accompagné par un ancien entrepreneur en construction.";
  const tete = `<title>${esc(titre)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="keywords" content="courtier immobilier résidentiel et commercial, courtier immobilier Rive-Sud, immeubles à revenus, plex, Saint-Jean-sur-Richelieu, Chambly, Carignan, La Prairie, Royal LePage Distinction">
<meta property="og:site_name" content="Gilles Jr. Dulude, courtier immobilier résidentiel et commercial">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="https://gillesdulude.com/assets/partage.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://gillesdulude.com/assets/partage.jpg">
${jsonLd(cfg)}
<link rel="icon" href="assets/favicon.png?v=2">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">`;
  const haut = acc.slice(i0, i1);
  const opts = { chat: cfg.clavardage ? `<script src="https://widgets.leadconnectorhq.com/loader.js" data-resources-url="https://widgets.leadconnectorhq.com/chat-widget/loader.js" data-widget-id="${esc(cfg.clavardage)}"></script>` : "", boucles: BOUCLES_JS, avisUrl: AVIS_URL, avis: AVIS_GOOGLE, prixRLP: PRIX.map(([n, y]) => [n + " Royal LePage", String(y)]), rdv: RDV(cfg), rdvAttrs: rdvAttrs(cfg) };
  if (essai) return pageEssai(cfg, listings, { ...opts, haut: versParent(haut.replaceAll("{{LANG}}", "")), cssAncien: versParent(CSS) + "header.top *,header.top *::before,header.top *::after,.hero .btn{border-radius:0!important}.hero .over{font-size:23px;line-height:1.3;margin-bottom:14px}@media (max-width:860px){.hero .over{font-size:20px}}" });
  return pageEssai(cfg, listings, { ...opts, P: "", essai: false, tete, haut: "{{APERCU}}" + haut, cssAncien: CSS + "header.top *,header.top *::before,header.top *::after,.hero .btn{border-radius:0!important}.hero .over{font-size:23px;line-height:1.3;margin-bottom:14px}@media (max-width:860px){.hero .over{font-size:20px}}" });
}


// ---------- Blogue ----------
const lectureFr = (a) => `${dateFr(a.date)} · ${a.lecture} min de lecture`;
const lectureEn = (a) => { const d = new Date(a.date + "T12:00:00"); return `${["January","February","March","April","May","June","July","August","September","October","November","December"][d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} · ${a.lecture} min read`; };
// Traductions anglaises du blogue, ajoutées au dictionnaire du site
for (const [f, e] of TEXTES_BLOGUE) T[norm(f)] = e;
for (const a of ARTICLES) {
  for (const k of ["cat", "titre", "resume"]) T[norm(a[k][0])] = a[k][1];
  T[norm(a.titre[0] + " | Gilles Jr. Dulude")] = a.titre[1] + " | Gilles Jr. Dulude";
  T[norm(lectureFr(a))] = lectureEn(a);
  T[norm("Écrit par Gilles Jr. Dulude · " + dateFr(a.date))] = "Written by Gilles Jr. Dulude · " + lectureEn(a).split(" · ")[0];
  for (const [t, f, e] of a.blocs) if (t !== "lien") T[norm(f)] = e;
}
const LIENS_EN = { "Voir l'article original": "See the original article", "Article publié sur le blogue de Royal LePage.": "Article published on the Royal LePage blog.", "Obtenir une évaluation gratuite": "Get a free evaluation", "Voir comment je vous accompagne à l'achat": "See how I guide you when buying", "Voir comment je vous accompagne en investissement": "See how I guide you when investing", "Obtenir une évaluation gratuite de ma propriété": "Get a free evaluation of my property" };
for (const [f, e] of Object.entries(LIENS_EN)) T[norm(f)] = e;
for (const [f, e] of LIENS_RLP) T[norm(f)] = e;
for (const [f, e] of TEXTES_RLP) T[norm(f)] = e;
const dateEn = (iso) => { const d = new Date(iso + "T12:00:00"); return `${["January","February","March","April","May","June","July","August","September","October","November","December"][d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`; };
T[norm("À propos de moi")] = "About me";
T[norm("Choisir un moment")] = "Pick a time";
for (const a of ARTICLES_RLP) {
  for (const k of ["cat", "titre", "resume", "intro"]) T[norm(a[k][0])] = a[k][1];
  for (const [f, e] of a.points) T[norm(f)] = e;
  T[norm(`Par ${a.auteur} · ${dateFr(a.date)}`)] = `By ${a.auteur} · ${dateEn(a.date)}`;
  T[norm(`Par ${a.auteur}`)] = `By ${a.auteur}`;
  T[norm(`Écrit par ${a.auteur} · ${dateFr(a.date)}`)] = `Written by ${a.auteur} · ${dateEn(a.date)}`;
  T[norm(`· ${dateFr(a.date)} · Blogue Royal LePage`)] = `· ${dateEn(a.date)} · Royal LePage blog`;
  T[norm(a.titre[0] + " | Blogue | Gilles Jr. Dulude")] = a.titre[1] + " | Blog | Gilles Jr. Dulude";
}

const CSS_BLOGUE = `<style>
.blogue-grille{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.blogue-carte{display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);padding:34px 30px;color:inherit;text-decoration:none;transition:border-color .3s,transform .3s}
.blogue-carte:hover{border-color:#130F0C;transform:translateY(-3px)}
.blogue-carte .cat{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#8a857d;margin:0 0 18px}
.blogue-carte h3{font-size:21px;line-height:1.3;text-transform:none;letter-spacing:0;font-weight:500;margin:0 0 14px}
.blogue-carte p{margin:0 0 22px;color:#444}
.blogue-carte .plus{margin-top:auto;font-size:13px;letter-spacing:.08em;text-transform:uppercase;border-bottom:1px solid currentColor;align-self:flex-start;padding-bottom:3px}
.blogue-carte .meta{font-size:13px;color:#8a857d;margin:0 0 4px}.blogue-carte .meta.src{margin-bottom:16px}
.ailleurs{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.ailleurs li{border-bottom:1px solid var(--line);margin:0;padding:0}
.ailleurs a{display:flex;justify-content:space-between;gap:20px;padding:18px 0;color:inherit;text-decoration:none}
.ailleurs a:hover{opacity:.7}.ailleurs a span:last-child{white-space:nowrap}
.article{max-width:720px;margin:0 auto}
.article .meta{font-size:15px;color:#6f6a63;margin:0 0 28px}.article .meta strong{color:#130F0C;font-weight:600}
.article h2{font-size:28px;margin:44px 0 14px}
.article p,.article li{font-size:18px;line-height:1.7}
.article ul{padding-left:22px;margin:0 0 20px}
.article h2{text-transform:none!important;letter-spacing:0!important}
.article p.chapeau{font-size:21px;line-height:1.6;color:#130F0C}
.article h2.num{display:flex;gap:18px;align-items:baseline;font-size:26px;line-height:1.25;margin:56px 0 16px;padding-top:28px;border-top:1px solid var(--line)}
.article h2.num span{font-weight:400;font-size:15px;letter-spacing:.2em;color:#8a857e;flex:none}
.article p.astuce{background:#F2EFEC;border-left:3px solid #130F0C;padding:18px 22px;margin:22px 0}
.article p.astuce strong{display:block;font-size:12px;letter-spacing:.2em;text-transform:uppercase;margin-bottom:6px}
.article strong{font-weight:600;color:#130F0C}
.article .graphique{margin:36px 0}.article .graphique .cadre{position:relative;width:100%;padding-top:50%;overflow:hidden;background:#fff;border:1px solid var(--line)}.article .graphique iframe{position:absolute;inset:0;width:100%;height:100%;border:0}.article .graphique figcaption{font-size:13px;color:#777;margin-top:10px}
.article .instagram-media{margin:32px auto!important;width:100%!important;max-width:620px!important;min-width:280px!important}
.article .suite{display:inline-block;margin-top:26px}
.article .retour{display:inline-block;margin-bottom:26px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:inherit}
.blogue-carte.img{padding:0}.blogue-carte.img .ph{aspect-ratio:3/2;overflow:hidden;background:#2b2724}
.blogue-carte.img .ph img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s}
.blogue-carte.img:hover .ph img{transform:scale(1.04)}.blogue-carte.img .in{display:flex;flex-direction:column;flex:1;padding:28px 28px 32px}
section.rlp-hero{display:flex!important;width:100%;box-sizing:border-box}
.rlp-hero{position:relative;background:#130F0C;color:#F9F6F4;min-height:min(78vh,720px);display:flex;align-items:flex-end;overflow:hidden}
.rlp-hero>img{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;object-fit:cover}
.rlp-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,15,12,.2) 0%,rgba(19,15,12,.45) 40%,rgba(19,15,12,.92) 100%)}
.rlp-hero .wrap{position:relative;z-index:1;padding:160px 40px 70px;width:100%;box-sizing:border-box}
.rlp-hero .over{color:#fff!important;opacity:1!important;font-size:13px;margin:0 0 18px;font-weight:600;text-shadow:0 1px 8px rgba(0,0,0,.6)}.rlp-hero .over:after{background:#fff}.rlp-hero h1{text-shadow:0 2px 18px rgba(0,0,0,.45)}
.rlp-hero h1{font-size:clamp(32px,4.6vw,62px);line-height:1.06;max-width:1000px;margin:0 0 22px;text-transform:none;letter-spacing:0;overflow-wrap:break-word}
.rlp-hero .meta{font-size:15px;color:rgba(249,246,244,.85);margin:0}
.rlp-hero .credit{position:absolute;right:16px;bottom:12px;z-index:1;font-size:11px;color:rgba(249,246,244,.6);margin:0}
.rlp-hero+section{padding-top:90px}
.source{border-left:3px solid #130F0C;background:#f3f2f0;padding:24px 28px;margin:0 0 40px}
.source p{font-size:16px!important;margin:0 0 16px}.source .btn{margin:0}
.article .points{list-style:none;padding:0;margin:0 0 40px;border-top:1px solid var(--line)}
.article .points li{border-bottom:1px solid var(--line);padding:16px 0 16px 30px;position:relative}
.article .points li:before{content:"";position:absolute;left:4px;top:28px;width:12px;height:2px;background:#130F0C}
.article .source-bas{font-size:14px!important;color:#8a857d;margin:10px 0 0}.lien-rlp{color:inherit;text-decoration:underline;text-underline-offset:3px}.lien-rlp:hover{color:#130F0C}
.article .fin{display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:10px}
@media (max-width:860px){.rlp-hero{min-height:62vh}.rlp-hero .wrap{padding:120px 24px 48px}.rlp-hero+section{padding-top:60px}}
@media (max-width:980px){.blogue-grille{grid-template-columns:1fr 1fr}}
@media (max-width:640px){.blogue-grille{grid-template-columns:1fr}.article h2{font-size:24px}.article p,.article li{font-size:17px}}
</style>`;
const escG = (t) => esc(t).replace(/« /g, "«&nbsp;").replace(/ »/g, "&nbsp;»");
const carteArticle = (a) => a.photo ? `<a class="blogue-carte img" href="${a.slug}"><div class="ph"><img src="${a.photo.replace(/\.jpg$/, "-m.jpg").replace("w=2000", "w=900")}" alt="" loading="lazy" decoding="async"></div><div class="in"><p class="cat">${esc(a.cat[0])}</p><h3>${esc(a.titre[0])}</h3><p class="meta">Écrit par Gilles Jr. Dulude · ${dateFr(a.date)}</p><p>${esc(a.resume[0])}</p><span class="plus">Lire l'article</span></div></a>` : `<a class="blogue-carte" href="${a.slug}"><p class="cat">${esc(a.cat[0])}</p><h3>${esc(a.titre[0])}</h3><p class="meta">Écrit par Gilles Jr. Dulude · ${dateFr(a.date)}</p><p>${esc(a.resume[0])}</p><span class="plus">Lire l'article</span></a>`;

const carteRLP = (a) => `<a class="blogue-carte img" href="${a.slug}"><div class="ph"><img src="${esc(a.vignette)}" alt="${esc(a.titre[0])}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div><div class="in"><p class="cat">${esc(a.cat[0])}</p><h3>${esc(a.titre[0])}</h3><p class="meta">Écrit par ${esc(a.auteur)} · ${dateFr(a.date)}</p><p class="meta src">Blogue Royal LePage</p><p>${esc(a.resume[0])}</p><span class="plus">${existsSync(`contenu/blogue-rlp/${a.slug.replace(/\.html$/, "")}.txt`) ? "Lire l'article" : "Lire le résumé"}</span></div></a>`;
const triRLP = () => [...ARTICLES_RLP].sort((x, y) => y.date.localeCompare(x.date));


// Texte complet d'un article Royal LePage, déposé par l'équipe dans contenu/blogue-rlp/<slug>.txt (collé tel quel).
// Lignes vides = paragraphes ; une ligne courte qui finit par « ? » ou qui commence par « ## » = intertitre ; « - » ou « • » = puce.
const texteCompletRLP = (a) => {
  const f = `contenu/blogue-rlp/${a.slug.replace(/\.html$/, "")}.txt`;
  if (!existsSync(f)) return "";
  const lignes = readFileSync(f, "utf8").replace(/\r/g, "").split("\n").map((l) => l.trim());
  // Blocs : paragraphes séparés, avec leur type
  const bl = [];
  lignes.forEach((l, i) => {
    if (!l) return;
    const ig = l.match(/^https?:\/\/(?:www\.)?instagram\.com\/(p|reel)\/([\w-]+)/);
    if (ig) return bl.push({ t: "ig", v: `https://www.instagram.com/${ig[1]}/${ig[2]}/` });
    const cv = l.match(/^(https:\/\/www\.canva\.com\/design\/[\w-]+\/[\w-]+\/view)\S*(?:\s*\|\s*(.+))?$/);
    if (cv) return bl.push({ t: "canva", v: cv[1] + "?embed", src: cv[2] || "" });
    if (/^[-•]\s+/.test(l)) return bl.push({ t: "li", v: l.replace(/^[-•]\s+/, "") });
    if (/^##\s*/.test(l)) return bl.push({ t: "h2", v: l.replace(/^##\s*/, "") });
    const suivant = lignes.slice(i + 1).find((x) => x);
    const court = l.length < 110 && !/[.!:;,]$/.test(l);
    if (/^\d{1,2}[.)]\s+\S/.test(l) && l.length < 120) return bl.push({ t: "h2", v: l, num: true });
    if (court && /\?$/.test(l) && !/[.!]\s/.test(l)) return bl.push({ t: "h2", v: l });
    if (court && i > 0 && suivant && suivant.length > 110) return bl.push({ t: "h2", v: l });
    bl.push({ t: "p", v: l });
  });
  // Première phrase en gras dans une suite de conseils (3 paragraphes ou plus qui commencent par une phrase courte)
  const premiere = (v) => { const m = v.match(/^([^.!?]{8,75}[.!?])\s+\S/); return m ? m[1] : null; };
  for (let i = 0; i < bl.length; ) {
    let j = i; while (j < bl.length && bl[j].t === "p" && premiere(bl[j].v) && !/^[^:]{3,40}\s:\s/.test(bl[j].v)) j++;
    if (j - i >= 3) for (let k = i; k < j; k++) bl[k].gras = premiere(bl[k].v);
    i = Math.max(j, i + 1);
  }
  let h = "", liste = [], premierP = true;
  const fermer = () => { if (liste.length) { h += `<ul>${liste.join("")}</ul>`; liste = []; } };
  for (const x of bl) {
    if (x.t === "li") { liste.push(`<li>${esc(x.v)}</li>`); continue; }
    fermer();
    if (x.t === "canva") { h += `<figure class="graphique"><div class="cadre"><iframe loading="lazy" src="${x.v}" title="Graphique" allowfullscreen></iframe></div>${x.src ? `<figcaption>${esc(x.src)}</figcaption>` : ""}</figure>`; continue; }
    if (x.t === "ig") { h += `<blockquote class="instagram-media" data-instgrm-permalink="${x.v}" data-instgrm-version="14"><a href="${x.v}" target="_blank" rel="noopener">Voir cette publication sur Instagram</a></blockquote>`; continue; }
    if (x.t === "h2") { h += x.num ? `<h2 class="num"><span>${esc(x.v.match(/^\d+/)[0].padStart(2, "0"))}</span>${esc(x.v.replace(/^\d{1,2}[.)]\s+/, ""))}</h2>` : `<h2>${esc(x.v)}</h2>`; continue; }
    const lab = x.v.match(/^([^:]{3,40})\s:\s+(.+)$/);
    if (lab && !/[.!?]/.test(lab[1])) { h += `<p class="astuce"><strong>${esc(lab[1])}</strong>${esc(lab[2])}</p>`; continue; }
    if (x.gras) { h += `<p><strong>${esc(x.gras)}</strong> ${esc(x.v.slice(x.gras.length).trim())}</p>`; continue; }
    h += premierP ? `<p class="chapeau">${esc(x.v)}</p>` : `<p>${esc(x.v)}</p>`;
    premierP = false;
  }
  fermer();
  if (h.includes("instagram-media")) h += `<script async src="https://www.instagram.com/embed.js"></script>`;
  return h;
};

const PARTAGE_CSS = `<style>.partage{position:relative;display:flex;align-items:center;gap:10px;margin:6px 0 34px}.partage>span{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#777;margin-right:8px}
.partage .rond{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%!important;background:#130F0C;color:#F9F6F4;border:0;padding:0;cursor:pointer;transition:background .2s,transform .2s}
.partage .rond:hover{background:#444;transform:translateY(-2px)}.partage .rond svg{width:17px;height:17px;fill:currentColor}
.partage .menu{display:none;position:absolute;top:50px;left:0;z-index:5;background:#fff;border:1px solid #d8d3cc;box-shadow:0 12px 30px rgba(19,15,12,.12);min-width:220px}
.partage .menu.ouvert{display:block}.partage .menu a,.partage .menu button{display:block;width:100%;text-align:left;padding:14px 18px;background:none;border:0;font:500 14px/1.2 Gantari,system-ui,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#130F0C;cursor:pointer;text-decoration:none!important;border-radius:0!important}
.partage .menu a:hover,.partage .menu button:hover{background:#F2EFEC}</style>`;
const PARTAGE = `<div class="partage"><span>Partager</span>
<a class="rond" data-p="fb" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.7v8z"/></svg></a>
<a class="rond" data-p="x" target="_blank" rel="noopener" aria-label="X (Twitter)"><svg viewBox="0 0 24 24"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg></a>
<a class="rond" data-p="li" target="_blank" rel="noopener" aria-label="LinkedIn"><svg viewBox="0 0 24 24"><path d="M5 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3.3 9h3.4v11.5H3.3zM9 9h3.3v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.2 2.4 4.2 5.4v6.4h-3.4v-5.7c0-1.4 0-3.1-1.9-3.1s-2.2 1.5-2.2 3v5.8H9z"/></svg></a>
<a class="rond" data-p="wa" target="_blank" rel="noopener" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.2-.1-1-.4-2-1.2-.7-.7-1.2-1.5-1.4-1.7-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 2.2.9 2.6.7 3.1.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.4-.3z"/></svg></a>
<button type="button" class="rond" data-p="plus" aria-label="Partager"><svg viewBox="0 0 24 24"><path d="M18 16a3 3 0 0 0-2.2 1l-7-4.1a3 3 0 0 0 0-1.8l7-4.1A3 3 0 1 0 15 5a3 3 0 0 0 .1.9l-7 4.1a3 3 0 1 0 0 4l7 4.1a3 3 0 1 0 2.9-2.1z"/></svg></button>
<div class="menu"><a data-p="mail">Envoyer par courriel</a><button type="button" data-p="copie">Copier le lien</button></div>
</div><script>(()=>{const L=location.href.split("#")[0].split("?")[0],u=encodeURIComponent(L),T=document.querySelector("h1").textContent.trim(),t=encodeURIComponent(T),en=document.documentElement.lang.startsWith("en");
document.querySelectorAll(".partage").forEach(b=>{const q=k=>b.querySelector('[data-p='+k+']');
q("fb").href="https://www.facebook.com/sharer/sharer.php?u="+u;q("x").href="https://twitter.com/intent/tweet?url="+u+"&text="+t;
q("li").href="https://www.linkedin.com/sharing/share-offsite/?url="+u;q("wa").href="https://wa.me/?text="+t+"%20"+u;
q("mail").href="mailto:?subject="+t+"&body="+t+"%0A%0A"+u;const m=b.querySelector(".menu");
q("plus").onclick=e=>{e.stopPropagation();if(navigator.share&&matchMedia("(pointer:coarse)").matches){navigator.share({title:T,url:L}).catch(()=>{});return}m.style.left=q("plus").offsetLeft+"px";m.classList.toggle("ouvert")};
document.addEventListener("click",()=>m.classList.remove("ouvert"));
q("copie").onclick=e=>{e.stopPropagation();navigator.clipboard.writeText(L).then(()=>{q("copie").textContent=en?"Link copied":"Lien copié";setTimeout(()=>{q("copie").textContent=en?"Copy link":"Copier le lien";m.classList.remove("ouvert")},1500)})}})})();</script>`;
// Aperçu Facebook : photo, titre et lien propres à l'article
const ogArticle = (h, slug, photo) => h.replace('<meta property="og:image" content="https://gillesdulude.com/assets/partage.jpg">', `<meta property="og:image" content="${/^https?:/.test(photo) ? photo : "https://gillesdulude.com/" + photo}"><meta property="og:type" content="article"><meta property="og:url" content="https://gillesdulude.com/${slug}">`).replace('<meta name="twitter:image" content="https://gillesdulude.com/assets/partage.jpg">', `<meta name="twitter:image" content="${/^https?:/.test(photo) ? photo : "https://gillesdulude.com/" + photo}">`).replace(/<meta property="og:image:(width|height)" content="\d+">\n?/g, "");

function pageArticleRLP(cfg, a) {
  const ld = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: a.titre[0], datePublished: a.date, inLanguage: "fr-CA", image: a.image, author: { "@type": "Person", name: a.auteur }, publisher: { "@type": "Organization", name: "Royal LePage" }, isBasedOn: a.url, url: a.url }).replace(/</g, "\\u003c")}</script>`;
  const autres = triRLP().filter((b) => b !== a).slice(0, 3);
  const bouton = `<a class="lien-rlp" href="${esc(a.url)}" target="_blank" rel="noopener">Lire l'article complet sur Royal LePage</a>`;
  return ogArticle(head(cfg, a.titre[0] + " | Blogue | Gilles Jr. Dulude", a.resume[0], CSS_BLOGUE + PARTAGE_CSS + ld), a.slug, a.image) +
    header(cfg, "blogue.html") + `
<section class="rlp-hero"><img src="${esc(a.image)}" alt="${esc(a.titre[0])}" fetchpriority="high" decoding="async" referrerpolicy="no-referrer"><div class="wrap"><p class="over">${esc(a.cat[0])}</p><h1>${esc(a.titre[0])}</h1></div><p class="credit">Photo : Royal LePage</p></section>
<section><div class="wrap"><article class="article">
  <a class="retour" href="blogue.html">Retour au blogue</a>
  <p class="meta"><strong>Par ${esc(a.auteur)}</strong> · ${dateFr(a.date)} · Blogue Royal LePage</p>
  ${PARTAGE}

  ${texteCompletRLP(a) ? `${texteCompletRLP(a)}
  <p class="source-bas">Article publié sur le blogue de Royal LePage. ${bouton.replace("Lire l'article complet sur Royal LePage", "Voir l'article original")}</p>` : `<p>${escG(a.intro[0])}</p>
  <h2>Ce qu'il faut retenir</h2>
  <ul class="points">${a.points.map(([f]) => `<li>${escG(f)}</li>`).join("")}</ul>
  <p class="source-bas">Résumé d'un article publié sur le blogue de Royal LePage. ${bouton}</p>`}
  <a class="retour" style="margin-top:30px" href="blogue.html">Retour au blogue</a>
</article></div></section>
${autres.length ? `<section><div class="wrap"><p class="over">À lire aussi</p><div class="blogue-grille" style="margin-top:20px">${autres.map(carteRLP).join("")}</div></div></section>` : ""}
` + footer(cfg) + end;
}

const ARTICLES_PUBLIES = () => ARTICLES.filter((a) => a.publie).sort((x, y) => y.date.localeCompare(x.date));
function pageBlogue(cfg) {
  const cartes = [...ARTICLES_PUBLIES().map((a) => [a.date, carteArticle(a)]), ...triRLP().map((a) => [a.date, carteRLP(a)])].sort((x, y) => y[0].localeCompare(x[0])).map((x) => x[1]).join("");
  return head(cfg, "Blogue | Gilles Jr. Dulude, courtier immobilier résidentiel et commercial", "Conseils immobiliers pour vendre, acheter et prendre soin de votre propriété, par Gilles Jr. Dulude, courtier sur la Rive-Sud.", CSS_BLOGUE) +
    header(cfg, "blogue.html") +
    pageHero("Blogue", "Le blogue <em>immobilier.</em>", "") + `
<section><div class="wrap"><div class="blogue-grille" id="grille-blogue">${cartes}</div>
<p class="plus-articles" style="margin-top:44px;text-align:center"><button type="button" class="btn ghost" id="plus-articles">Voir plus d'articles</button></p></div></section>
<script>(()=>{const c=[...document.querySelectorAll("#grille-blogue>*")],b=document.getElementById("plus-articles");let n=9;
const maj=()=>{c.forEach((x,i)=>x.style.display=i<n?"":"none");b.parentNode.style.display=n<c.length?"":"none"};
b.onclick=()=>{n+=9;maj()};maj()})();</script>
` + footer(cfg) + end;
}

function pageArticle(cfg, a) {
  let corps = "", liste = [];
  const fermer = () => { if (liste.length) { corps += `<ul>${liste.join("")}</ul>`; liste = []; } };
  for (const [t, f, x] of a.blocs) {
    if (t === "li") { liste.push(`<li>${escG(f)}</li>`); continue; }
    fermer();
    if (t === "h2") corps += `<h2>${esc(f)}</h2>`;
    else if (t === "p") corps += `<p>${escG(f)}</p>`;
    else if (t === "lien") corps += `<p><a class="btn suite" href="${x}">${esc(f)}</a></p>`;
  }
  fermer();
  const autres = ARTICLES_PUBLIES().filter((b) => b !== a).slice(0, 3);
  const ld = `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "BlogPosting", headline: a.titre[0], datePublished: a.date, inLanguage: "fr-CA", author: { "@type": "Person", name: "Gilles Jr. Dulude" }, publisher: { "@type": "Organization", name: "Gilles Jr. Dulude, courtier immobilier" } }).replace(/</g, "\\u003c")}</script>`;
  return ogArticle(head(cfg, a.titre[0] + " | Gilles Jr. Dulude", a.resume[0], CSS_BLOGUE + PARTAGE_CSS + ld), a.slug, a.photo || "assets/partage.jpg") +
    header(cfg, "blogue.html") + (a.photo ? `<section class="rlp-hero"><img src="${a.photo}" alt="${esc(a.titre[0])}" fetchpriority="high" decoding="async"><div class="wrap"><p class="over">${esc(a.cat[0])}</p><h1>${esc(a.titre[0])}</h1></div></section>` : pageHero(esc(a.cat[0]), esc(a.titre[0]), esc(a.resume[0]))) + `
<section><div class="wrap"><article class="article">
  <a class="retour" href="blogue.html">Retour au blogue</a>
  <p class="meta"><span>Par Gilles Jr. Dulude</span> · <span>${lectureFr(a)}</span></p>
  ${PARTAGE}
  ${corps}
</article></div></section>
${autres.length ? `<section><div class="wrap"><p class="over">À lire aussi</p><div class="blogue-grille" style="margin-top:20px">${autres.map(carteArticle).join("")}</div></div></section>` : ""}
` + footer(cfg) + end;
}


// ---------- Page de liens (bio Instagram / Facebook) ----------
function pageLiens(cfg) {
  const AVA = JSON.stringify(cfg.ava?.webhook || "");
  const so = {
    fb: '<svg viewBox="0 0 24 24"><path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.8c0-.9.3-1.5 1.6-1.5h1.7V4.4c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.3H7.5V14h2.7v8z"/></svg>',
    ig: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.1"/></svg>',
    mail: '<svg viewBox="0 0 24 24"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm9 7.6L4.6 7H4v.5l8 6.1 8-6.1V7h-.6z"/></svg>',
    tel: '<svg viewBox="0 0 24 24"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>',
  };
  const tuile = (cls, img, pos, lab, titre, attrs) => `<a class="t ${cls}" ${attrs}><img src="${/^https?:/.test(img) ? img : "assets/liens/" + img}" alt="" style="object-position:${pos}" loading="lazy"><span class="x"><span class="l">${lab}</span><span class="h">${titre}</span></span></a>`;
  return `<!DOCTYPE html>
<html lang="fr-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Gilles Jr. Dulude | Courtier immobilier</title>
<meta name="description" content="Vendre, acheter ou investir sur la Rive-Sud avec Gilles Jr. Dulude, courtier immobilier, Royal LePage Distinction.">
<meta property="og:title" content="Gilles Jr. Dulude | Courtier immobilier"><meta property="og:image" content="https://gillesdulude.com/assets/partage.jpg">
<link rel="icon" href="assets/favicon.png?v=2"><link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gantari:wght@400;500;600;800&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0;padding:0}html{background:#130F0C}body{font-family:Gantari,Arial,sans-serif;color:#F9F6F4;background:#130F0C;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}.pg{max-width:480px;margin:0 auto;padding-bottom:40px}
.top{position:relative;height:100vw;max-height:470px;overflow:hidden;background:#000}.top .p{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 12%}
.top::after{content:"";position:absolute;left:0;right:0;bottom:0;height:45%;background:linear-gradient(rgba(19,15,12,0),#130F0C)}
.logo{display:block;width:78%;max-width:360px;margin:-28px auto 0;position:relative;z-index:2}
.so{display:flex;justify-content:center;gap:30px;margin:26px 0 30px}.so a{width:22px;height:22px;display:block;opacity:.9}.so svg{width:100%;height:100%;fill:#F9F6F4;color:#F9F6F4}
.g{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 14px}
.t{position:relative;aspect-ratio:1/1.25;overflow:hidden;background:#000;display:block;cursor:pointer}
.t img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.82);transition:transform 1.2s}.t:hover img{transform:scale(1.05)}
.t::after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(19,15,12,0) 40%,rgba(19,15,12,.88))}
.x{position:absolute;left:18px;right:18px;bottom:18px;z-index:2;color:#F9F6F4;display:block}
.l{display:block;font-weight:500;font-size:10px;letter-spacing:3px;text-transform:uppercase;opacity:.75}
.h{display:block;font-weight:500;font-size:19px;line-height:1.15;margin-top:8px}
.big{grid-column:1/-1;aspect-ratio:16/9}.big .h{font-size:24px}
.appel{display:flex;justify-content:space-between;align-items:center;margin:6px 14px 0;padding:22px 20px;border:1px solid rgba(249,246,244,.35);font-weight:600;font-size:12px;letter-spacing:2.4px;text-transform:uppercase;transition:background .25s,color .25s}.appel:hover{background:#F9F6F4;color:#130F0C}
.rlp{text-align:center;margin-top:40px}.rlp img{height:46px;display:block;margin:0 auto;opacity:.9}.rlp small{display:block;font-size:10px;line-height:14px;color:rgba(249,246,244,.55);margin-top:8px}
dialog{border:0;padding:0;width:100%;max-width:480px;margin:auto auto 0;max-height:92vh;background:#fff;color:#130F0C}dialog::backdrop{background:rgba(19,15,12,.6)}
.f{padding:26px 22px 28px;position:relative}.f h2{font-weight:800;font-size:22px;line-height:1.15;margin:4px 30px 6px 0}.f .sl{font-weight:600;font-size:10px;letter-spacing:2.2px;text-transform:uppercase;color:#444}
.f p.i{font-size:14px;color:#444;margin-bottom:16px}.f label{display:block;font-weight:600;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;margin:12px 0 5px}
.f input,.f select{width:100%;font:inherit;font-size:16px;padding:12px;border:1px solid #B0ADA6;border-radius:0;background:#fff;color:#130F0C}
.f .ck{display:flex;gap:10px;align-items:flex-start;font-size:13px;text-transform:none;letter-spacing:0;font-weight:400;margin-top:16px}.f .ck input{width:18px;height:18px;flex:none;margin-top:1px}
.f button[type=submit]{width:100%;margin-top:18px;background:#130F0C;color:#F9F6F4;border:0;padding:16px;font:inherit;font-weight:600;font-size:13px;letter-spacing:2px;text-transform:uppercase;cursor:pointer}
.f .fx{position:absolute;top:16px;right:14px;background:none;border:0;font-size:26px;line-height:1;cursor:pointer;color:#130F0C}.f .r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ok{display:none;padding:40px 22px;text-align:center}.ok h2{font-weight:800;font-size:22px;margin-bottom:8px}
</style></head><body><main class="pg">
<div class="top"><img class="p" src="assets/gilles-sourire.webp" alt="Gilles Jr. Dulude"></div>
<a href="index.html"><img class="logo" src="assets/logo-h-light.png" alt="Gilles Jr. Dulude, courtier immobilier"></a>
<nav class="so"><a href="https://www.facebook.com/GillesJrDulude/" target="_blank" rel="noopener" aria-label="Facebook">${so.fb}</a><a href="https://www.instagram.com/gillesjrdulude" target="_blank" rel="noopener" aria-label="Instagram">${so.ig}</a><a href="mailto:info@gillesdulude.com" aria-label="Courriel">${so.mail}</a><a href="tel:+14507001533" aria-label="Téléphone">${so.tel}</a></nav>
<div class="g">
${tuile("big", "https://images.unsplash.com/photo-1793891703775-98bdf109c08a?auto=format&fit=crop&w=1200&h=600&q=80", "50% 50%", "Vendre", "Combien vaut ma propriété ?", 'href="#" data-f="vendre"')}
${tuile("", "https://images.unsplash.com/photo-1564078516393-cf04bd966897?auto=format&fit=crop&w=700&h=800&q=80", "50% 50%", "Acheter", "Trouver ma propriété", 'href="#" data-f="acheter"')}
${tuile("", "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=700&h=800&q=80", "50% 50%", "Investir", "Immeubles à revenus", 'href="#" data-f="investir"')}
</div>
<a class="appel" href="${esc(RDV(cfg))}" target="_blank" rel="noopener">Réserver un appel avec Gilles <span>→</span></a>
<div class="rlp"><img src="assets/rlp-mono.png" alt="Royal LePage Distinction"><small>Agence immobilière<br>Franchisé indépendant et autonome</small></div>
</main>
<dialog id="dlg"><form class="f" id="lf"><button type="button" class="fx" aria-label="Fermer">×</button>
<div class="sl" id="lsl"></div><h2 id="lh"></h2><p class="i" id="li"></p>
<div id="lx"></div>
<div class="r2"><div><label>Prénom *</label><input name="prenom" required autocomplete="given-name"></div><div><label>Nom *</label><input name="nomfamille" required autocomplete="family-name"></div></div>
<label>Téléphone *</label><input name="telephone" type="tel" required autocomplete="tel">
<label>Courriel *</label><input name="courriel" type="email" required autocomplete="email">
<label class="ck"><input type="checkbox" required><span>J'accepte que Gilles Jr. Dulude utilise ces renseignements pour me répondre et faire un suivi. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>
<button type="submit">Envoyer</button></form>
<div class="ok" id="lok"><h2>Merci !</h2><p>Gilles vous revient très rapidement.</p></div></dialog>
<script>(()=>{const AVA=${AVA},d=document.getElementById("dlg"),f=document.getElementById("lf"),ok=document.getElementById("lok");
const sel=(n,l,o)=>'<label>'+l+' *</label><select name="'+n+'" required><option value="">Choisir</option>'+o.map(x=>'<option>'+x+'</option>').join("")+'</select>';
const F={
vendre:{sl:"Vendre",h:"Combien vaut ma propriété ?",i:"Recevez une évaluation gratuite, sans engagement.",x:'<label>Adresse de la propriété *</label><input name="adresse" required autocomplete="street-address"><label>Ville *</label><input name="ville" required>'+sel("type","Type de propriété",["Maison","Condo","Duplex","Triplex","Quadruplex et plus","Terrain","Autre"]),tag:"vendeur",extra:"évaluation gratuite",dem:"evaluation gratuite"},
acheter:{sl:"Acheter",h:"Trouver ma propriété",i:"Dites-moi ce que vous cherchez, je vous envoie les meilleures options.",x:sel("type","Type de propriété",["Maison","Condo","Plex","Terrain","Je ne sais pas encore"])+sel("budget","Budget ciblé",["Moins de 400 000 $","400 000 $ à 600 000 $","600 000 $ à 800 000 $","800 000 $ à 1 M$","Plus de 1 M$"])+sel("financement","Financement",["Préapprobation à venir","Préapprobation en cours","Préapprobation faite","Achat comptant"])+sel("avendre","Une propriété à vendre avant?",["Non","Oui","Je ne sais pas encore"])+'<label>Secteur recherché *</label><input name="secteur" required placeholder="Ex. : Chambly, Saint-Jean-sur-Richelieu">',tag:"acheteur",extra:"recherche",dem:"recherche de propriete"},
investir:{sl:"Investir",h:"Immeubles à revenus",i:"Immeubles de 5 logements et plus. Recevez les occasions qui correspondent à vos critères.",x:sel("logements","Taille de l'immeuble",["5 à 11 logements","12 à 24 logements","25 logements et plus","Immeuble mixte","Ouvert à tout"])+sel("budget","Prix ciblé",["Moins de 1 M$","1 M$ à 2 M$","2 M$ à 4 M$","4 M$ à 7 M$","Plus de 7 M$"])+sel("mode","Mode d'achat",["Je préfère en parler","Comptant","Financement approuvé","Financement en discussion","Financement à venir"])+sel("avendre","Une propriété à vendre aussi?",["Non","Oui, un immeuble","Oui, une maison ou un condo","Peut-être"])+'<label>Secteur recherché</label><input name="secteur" placeholder="Ex. : Rive-Sud">',tag:"investisseur",extra:"recherche",dem:"recherche investisseur"}};
let cur;document.querySelectorAll("[data-f]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();cur=F[a.dataset.f];
 lsl.textContent=cur.sl;lh.textContent=cur.h;li.textContent=cur.i;lx.innerHTML=cur.x;f.reset();f.style.display="";ok.style.display="none";d.showModal()}));
d.querySelector(".fx").onclick=()=>d.close();d.addEventListener("click",e=>{if(e.target===d)d.close()});
f.addEventListener("submit",e=>{e.preventDefault();const v=Object.fromEntries(new FormData(f));delete v._site;
 const det=Object.entries(v).filter(([k])=>!["prenom","nomfamille","telephone","courriel"].includes(k)).map(([k,x])=>k+" : "+x).join(" | ");
 const o={...v,nom:v.prenom+" "+v.nomfamille,province:"Québec",pays:"Canada",message:cur.sl+" (lien Instagram) | "+det,demande:cur.dem,tag:cur.tag,tag_source:"instagram",tag_extra:cur.extra,note:NOTE(f,"Formulaire Instagram : "+cur.h),source:"lien bio instagram gillesdulude.com",consentement:true};
 const fin=()=>{f.style.display="none";ok.style.display="block"};
 if(AVA){fetch(AVA+(AVA.includes("?")?"&":"?")+new URLSearchParams(o),{mode:"no-cors"}).then(fin,fin);return}
 location.href="mailto:info@gillesdulude.com?subject="+encodeURIComponent(cur.sl+" : "+o.nom)+"&body="+encodeURIComponent(o.nom+" "+o.courriel+" "+o.telephone+" | "+o.message)});})();</script>
${ANTI_ROBOT_JS}
</body></html>`;
}

function pageEvaluation(cfg) {
  return head(cfg, "Évaluation gratuite | Gilles Jr. Dulude, courtier immobilier", "Combien vaut votre propriété ? Recevez une évaluation gratuite et sans engagement de Gilles Jr. Dulude, courtier immobilier sur la Rive-Sud.") +
    header(cfg, "evaluation.html") +
    pageHero("Évaluation gratuite", "Combien vaut votre propriété ?", "Quelques questions, et je vous reviens avec une estimation basée sur les ventes récentes de votre secteur. Sans engagement.") + `
<section id="evaluation"><div class="wrap">
  <div style="margin-bottom:28px"><p class="note">Vous préférez en parler? <a href="${RDV(cfg)}"${rdvAttrs(cfg)} style="text-decoration:underline">Réservez 15 minutes</a> ou appelez au ${esc(cfg.courtier.telephone)}.</p></div>
  <form class="form evalform" id="evalf">
    <h3 class="evh">À propos de votre propriété</h3>
    <div class="row3"><label>Année de construction *<input name="annee" type="number" inputmode="numeric" min="1800" max="2030" required></label>
    <label>Superficie habitable (pc)<input name="superficie" type="number" inputmode="numeric" min="0" placeholder="pc"></label>
    <label>Genre de propriété<select name="genre"><option>Inconnu</option><option>Maison à étage</option><option>Maison à un étage et demi</option><option>Copropriété</option><option>Maison mobile</option><option>Maison à paliers multiples</option><option>Maison de plain-pied</option><option>Duplex</option><option>Triplex</option><option>Quadruplex</option><option>Quintuplex</option><option>Commerciale</option><option>Industrielle</option><option>Entreprise (fonds de commerce)</option><option>Chalet</option><option>Ferme</option><option>Fermette</option><option>Appartement</option><option>Loft/Studio</option><option>Autre</option></select></label></div>
    <label>Avez-vous amélioré ou rénové votre demeure depuis votre acquisition?<textarea name="renovations" style="min-height:90px"></textarea></label>
    <div class="grp"><span class="glab">Caractéristiques qui s'appliquent à la propriété</span><div class="chks"><label class="chk"><input type="checkbox" name="caract" value="Sous-sol aménagé"> Sous-sol aménagé</label><label class="chk"><input type="checkbox" name="caract" value="Piscine hors terre"> Piscine hors terre</label><label class="chk"><input type="checkbox" name="caract" value="Piscine creusée"> Piscine creusée</label><label class="chk"><input type="checkbox" name="caract" value="Stationnement/garage"> Stationnement/garage</label><label class="chk"><input type="checkbox" name="caract" value="Foyer-Poêle"> Foyer-Poêle</label></div></div>
    <div class="row4"><label class="span2">No civique et rue *<input name="adresse" required autocomplete="street-address"></label>
    <label>Ville *<input name="ville" required autocomplete="address-level2" placeholder="Saisissez votre ville"></label>
    <label>Code postal *<input name="codepostal" required autocomplete="postal-code"></label></div>
    <h3 class="evh">Les pièces</h3>
    <div class="row5"><label>Pièce(s) *<input name="pieces" type="number" min="0" required></label>
    <label>Chambre(s) hors-sol *<input name="ch_hs" type="number" min="0" required></label>
    <label>Chambre(s) sous-sol<input name="ch_ss" type="number" min="0"></label>
    <label>Salle(s) de bain<input name="sdb" type="number" min="0"></label>
    <label>Salle(s) d'eau<input name="sde" type="number" min="0"></label></div>
    <h3 class="evh">Contact</h3>
    <div class="row4"><label>Votre prénom *<input name="prenom" required autocomplete="given-name" placeholder="Entrez votre prénom"></label>
    <label>Votre nom *<input name="nomfamille" required autocomplete="family-name" placeholder="Entrez votre nom"></label>
    <label>Votre téléphone *<input name="telephone" type="tel" required autocomplete="tel" placeholder="Ex. : 555-000-0000"></label>
    <label>Votre courriel *<input name="courriel" type="email" required autocomplete="email" placeholder="Ex. : votrenom@domaine.com"></label></div>
    <div class="grp"><span class="glab">Disponibilité d'appel</span><div class="chks"><label class="chk"><input type="checkbox" name="dispo" value="AM"> AM</label><label class="chk"><input type="checkbox" name="dispo" value="PM"> PM</label><label class="chk"><input type="checkbox" name="dispo" value="Soirée"> Soirée</label></div></div>
    <h3 class="evh">Message</h3>
    <label>Avez-vous autre chose à mentionner?<textarea name="autre" style="min-height:90px"></textarea></label>
    <label style="display:flex;gap:8px;align-items:flex-start;text-transform:none;letter-spacing:0;font-weight:400;font-size:14px"><input type="checkbox" required style="margin-top:4px"><span> J'accepte que Gilles Jr. Dulude utilise ces renseignements pour préparer mon évaluation et faire un suivi. <a href="confidentialite.html" target="_blank" style="text-decoration:underline">Confidentialité</a></span></label>
    <div><button class="btn" type="submit">Recevoir mon évaluation</button></div>
    <div class="ok" id="evalok"></div>
  </form>
  <script>(()=>{const f=document.getElementById("evalf"),AVA=${JSON.stringify(cfg.ava?.webhook || "")};
  f.addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(f),d=Object.fromEntries(fd);
   const car=fd.getAll("caract").join(", "),dis=fd.getAll("dispo").join(", ");
   const resume="Évaluation gratuite : "+d.adresse+", "+d.ville+" "+d.codepostal+" | "+d.genre+" | Année "+d.annee+(d.superficie?" | "+d.superficie+" pc":"")+" | "+d.pieces+" pièces, "+d.ch_hs+" ch. hors-sol"+(d.ch_ss?", "+d.ch_ss+" ch. sous-sol":"")+(d.sdb?", "+d.sdb+" sdb":"")+(d.sde?", "+d.sde+" s. d'eau":"")+(car?" | "+car:"")+(d.renovations?" | Rénovations : "+d.renovations:"")+(dis?" | Rappel : "+dis:"")+(d.autre?" | "+d.autre:"");
   const o={prenom:d.prenom,nomfamille:d.nomfamille,nom:d.prenom+" "+d.nomfamille,courriel:d.courriel,telephone:d.telephone,adresse:d.adresse,ville:d.ville,codepostal:d.codepostal,province:"Québec",pays:"Canada",genre:d.genre,annee:d.annee,superficie:d.superficie||"",pieces:d.pieces,chambres_hors_sol:d.ch_hs,chambres_sous_sol:d.ch_ss||"",salles_de_bain:d.sdb||"",salles_eau:d.sde||"",caracteristiques:car,renovations:d.renovations||"",disponibilite:dis,autre:d.autre||"",message:resume,demande:"evaluation gratuite",tag:"vendeur",tag_source:"site web",tag_extra:"évaluation gratuite",note:NOTE(f,"Formulaire d'évaluation gratuite (site web)"),source:"site web gillesdulude.com",consentement:true};
   const k=document.getElementById("evalok");
   if(AVA){fetch(AVA+(AVA.includes("?")?"&":"?")+new URLSearchParams(o),{mode:"no-cors"}).then(()=>{k.textContent="Merci! Je prépare votre évaluation et je vous reviens rapidement.";k.style.display="block";f.reset()});return}
   location.href="mailto:info@gillesdulude.com,gilles@gillesdulude.com?subject="+encodeURIComponent("Évaluation gratuite : "+d.adresse)+"&body="+encodeURIComponent(d.prenom+" "+d.nomfamille+" "+d.courriel+" "+d.telephone+" | "+resume)});})();</script>
</div>
</div></section>

` + footer(cfg) + end;
}

function rendrePages(cfg, listings, banner) {
  const pages = {
    "index.html": accueilEssai(cfg, listings),
    "a-propos.html": pageAPropos(cfg),
    "vendre.html": pageVendre(cfg),
    "acheter.html": pageAcheter(cfg),
    "investir.html": pageInvestir(cfg),
    "proprietes.html": pageProprietes(cfg, listings),
    "marche.html": pageMarche(cfg),
    "contact.html": pageContact(cfg),
    "evaluation.html": pageEvaluation(cfg),
    "confidentialite.html": pageConfidentialite(cfg),
    "blogue.html": pageBlogue(cfg),
    "liens.html": pageLiens(cfg),
    "approbation.html": pageApprobation(cfg),
    "noel.html": pageNoel(cfg),
    "galerie.html": pageGalerie(cfg),
  };
  for (const a of ARTICLES_RLP) pages[a.slug] = pageArticleRLP(cfg, a);
  for (const a of ARTICLES_PUBLIES()) pages[a.slug] = pageArticle(cfg, a);
  for (const k of Object.keys(pages)) pages[k] = pages[k].replace("{{APERCU}}", banner);
  return pages;
}

// ---------- Version anglaise ----------
function trTexte(raw) {
  const t = norm(raw);
  if (!t) return null;
  if (T[t] != null) return T[t];
  for (const [re, rep] of R) if (re.test(t)) return t.replace(re, rep);
  return null;
}
const garderEspaces = (orig, rep) => (orig.match(/^\s*/)[0]) + rep + (orig.match(/\s*$/)[0]);
const trNoeuds = (h) => h
  .replace(/>([^<>]+)</g, (m, t) => { const r = trTexte(t); return r == null ? m : ">" + garderEspaces(t, r.replace(/&/g, "&amp;")) + "<"; })
  .replace(/\b(placeholder|alt|aria-label|title|content)="([^"]*)"/g, (m, a, v) => { const r = trTexte(v); return r == null ? m : `${a}="${r.replace(/"/g, "&quot;")}"`; });
export const textesNonTraduits = new Set();
function traduire(html) {
  return html.split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/).map((part) => {
    if (part.startsWith("<style")) return part;
    if (part.startsWith("<script")) {
      const ouverture = part.slice(0, part.indexOf(">") + 1);
      if (/application\/ld\+json/.test(ouverture)) return /FAQPage/.test(part) ? "" : part;
      if (/\bsrc=/.test(ouverture)) return part;
      let b = part;
      for (const [f, e] of JS) b = b.split(f).join(e);
      return trNoeuds(b);
    }
    return trNoeuds(part);
  }).join("");
}

function versionAnglaise(l) {
  const e = l.en || {};
  const out = { ...l, description: e.description || l.description, details: e.details || l.details, type: e.type || l.type, sousType: e.sousType ?? l.sousType, statutTexte: e.statutTexte || ({ "À vendre": "For sale", "Promesse d'achat acceptée": "Accepted offer", "À louer": "For rent", "Vendu": "Sold" }[l.statutTexte] ?? l.statutTexte) };
  const pi = (v) => (v ? String(v).replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g, "$1,").replace(" pi²", " sq. ft.") : v);
  out.superficie = pi(out.superficie); out.terrain = pi(out.terrain);
  delete out.en;
  return out;
}

export function renderSite(cfg, listings, { apercu = "" } = {}) {
  // Vidéos ajoutées à la main pour certaines propriétés (config.videos, par numéro MLS)
  listings = listings.map((l) => (cfg.videos && cfg.videos[l.id] ? { ...l, ...cfg.videos[l.id] } : l));
  // Le mois affiché dans les titres suit la date de la dernière mise à jour des chiffres
  if (cfg.marche) { const d = new Date((cfg.marche.majLe || "") + "T12:00:00"); cfg = { ...cfg, marche: { ...cfg.marche, moisTitre: isNaN(d) ? cfg.marche.mois : ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"][d.getMonth()] + " " + d.getFullYear() } }; }
  const fr = listings.map((l) => { const x = { ...l }; delete x.en; return x; });
  const en = listings.map(versionAnglaise);
  const pagesFr = rendrePages(cfg, fr, apercu ? `<div class="apercu">${esc(apercu)}</div>` : "");
  const cfgEn = { ...cfg, marche: cfg.marche ? { ...cfg.marche, lecture: cfg.marche.lectureEn || cfg.marche.lecture } : cfg.marche };
  const pagesEn = rendrePages(cfgEn, en, apercu ? `<div class="apercu">Preview with sample properties.</div>` : "");
  const out = {};
  const alt = (f, lang) => `<link rel="alternate" hreflang="fr-CA" href="${lang === "fr" ? "" : "../"}${f}"><link rel="alternate" hreflang="en-CA" href="${lang === "fr" ? "en/" : ""}${f}">`;
  for (const [f, h] of Object.entries(pagesFr)) {
    out[f] = h.split(/(<script\b[\s\S]*?<\/script>)/).map((x) => x.startsWith("<script") ? x : x.replace(/([A-Za-zÀ-ÿ0-9.»]) ([?!])(?=<|")/g, "$1&nbsp;$2")).join("")
      .replaceAll("{{LANG}}", `<a class="lang" href="en/${f}" hreflang="en" lang="en" aria-label="English version">EN</a>`)
      .replace("</head>", alt(f, "fr") + "</head>");
  }
  for (const [f, h] of Object.entries(pagesEn)) {
    out["en/" + f] = traduire(h)
      .replace('<html lang="fr-CA">', '<html lang="en-CA">')
      .replace(/(["'(])assets\//g, "$1../assets/")
      .replace(/(assets\/prix\/[a-z0-9-]+)-fr\.webp/g, "$1-en.webp")
      .replaceAll("{{LANG}}", `<a class="lang" href="../${f}" hreflang="fr" lang="fr" aria-label="Version française">FR</a>`)
      .replace("</head>", alt(f, "en") + "</head>");
  }
  out["essai/index.html"] = accueilEssai(cfg, fr, true);
  out["portail/index.html"] = pagePortail();
  out["llms.txt"] = llmsTxt(cfg);
  return out;
}
