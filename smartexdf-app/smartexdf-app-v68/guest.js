// Гостевой сайт SMARTEX DF: главная и все разделы (маршруты вида #/about). Подключается только для неавторизованных.
import { C, CATS, CONTACT } from './guest-content.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SK = { ru: ['Складские услуги и хранение', 'Перейти на сайт'], kk: ['Қойма қызметтері және сақтау', 'Сайтқа өту'], en: ['Warehouse services and storage', 'Visit website'] };
const SKLAD_URL = 'https://skladkesheni.kz/ru';
const ROUTES = ['', 'about', 'why', 'hse', 'products', 'fortidrill', 'services', 'lab', 'supply', 'engineering', 'contacts'];
const CSS = `
.g{min-height:100vh;color:var(--ink)}
.g *{box-sizing:border-box}
.g-h{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:14px;padding:10px 18px;background:color-mix(in srgb,var(--card) 92%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--g2)}
.g-logo{display:flex;align-items:center;height:34px;flex:none}
.g-nav{display:flex;align-items:center;gap:2px;flex:1;margin-left:10px}
.g-nav a,.g-nav .g-ddb{color:var(--ink);text-decoration:none;padding:8px 12px;border-radius:12px;font-size:.9rem;background:none;border:0;cursor:pointer;display:block;white-space:nowrap}
.g-nav a:hover,.g-nav .g-ddb:hover,.g-nav a.on{background:color-mix(in srgb,var(--ink) 8%,transparent)}
.g-dd{position:relative}.g-ddm{display:none;position:absolute;top:100%;left:0;min-width:300px;background:var(--card);border:1px solid var(--g2);border-radius:18px;padding:6px;box-shadow:0 12px 32px rgba(0,0,0,.18)}
.g-dd:hover .g-ddm,.g-dd.open .g-ddm{display:block}.g-ddm a{white-space:normal}
.g-r{display:flex;align-items:center;gap:8px;margin-left:auto}
.g-th{display:flex;gap:5px;flex:none}.g-th button{width:20px;height:20px;min-width:20px;min-height:20px;flex:none;aspect-ratio:1/1;box-sizing:border-box;border-radius:50%;border:2px solid var(--g2);padding:0;cursor:pointer}
.g-th .tw{background:#fff}.g-th .ts{background:#e2d4ba}.g-th .tv{background:#e3e5e8}.g-th .tb{background:#000}.g-th .on{border-color:var(--goldb)}
.g-login{background:var(--or);color:var(--orfg);border:0;border-radius:11px;padding:6px 11px;font-weight:500;cursor:pointer;white-space:nowrap;font:inherit;font-size:.8rem;line-height:1.2}
.g-burger{display:none;background:none;border:1px solid var(--g2);border-radius:12px;width:40px;height:40px;color:var(--ink);cursor:pointer}
.g-hero{position:relative;color:#fff;text-align:center;padding:72px 20px 84px;background:linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.7)),url(p-rig-sunset.jpg) center 60%/cover no-repeat}
.g-hero img{height:92px;margin-bottom:20px}.g-hero h1{font-weight:400;font-size:clamp(1.7rem,4.5vw,3rem);margin:0 auto 12px;max-width:900px;line-height:1.15}
.g-hero p{max-width:720px;margin:0 auto 24px;font-size:1.05rem;opacity:.92}.g-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.g-b{display:inline-block;text-decoration:none;border-radius:14px;padding:12px 22px;font-weight:500;border:2px solid transparent;cursor:pointer;font:inherit}
.g-b.p{background:var(--or);color:var(--orfg)}.g-b.o{border-color:#fff;color:#fff;background:transparent}
.g-w{max-width:1080px;margin:0 auto;padding:36px 18px}
.g-w h2{font-weight:500;font-size:1.6rem;margin:0 0 16px}.g-w h1{font-weight:500;font-size:clamp(1.5rem,3.4vw,2.2rem);margin:0 0 18px}
.g-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px}
.g-card{background:color-mix(in srgb,var(--card) 93%,transparent);border:1px solid var(--g2);border-radius:22px;padding:20px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.g-card h3{margin:0 0 8px;font-weight:500;font-size:1.1rem}.g-card p{margin:0 0 10px;line-height:1.55}
.g-card a.more{color:var(--or);text-decoration:none;font-weight:500}
.g-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-top:-34px;position:relative;z-index:2;max-width:1080px;margin-left:auto;margin-right:auto;padding:0 18px}
.g-stat{background:var(--card);border:1px solid var(--g2);border-radius:20px;padding:16px;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.12)}.g-stat b{display:block;font-size:1.7rem;font-weight:500;color:var(--or)}.g-stat span{font-size:.85rem;color:var(--g3)}
.g-sec{background:color-mix(in srgb,var(--card) 90%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.g-p{line-height:1.7;max-width:820px;margin:0 0 14px}.g-ul{padding-left:1.1rem;line-height:1.7}.g-ul li{margin:4px 0}
.g-page{background:color-mix(in srgb,var(--card) 90%,transparent);border-radius:26px;margin:22px auto;max-width:1080px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.g-bc{font-size:.85rem;color:var(--g3);margin-bottom:8px}.g-bc a{color:var(--or);text-decoration:none}
.g-cert{display:flex;gap:12px;align-items:center}.g-cert i{flex:none;width:44px;height:44px;border-radius:50%;background:var(--goldbg);border:2px solid var(--goldb);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:1.2rem}
.g-chips{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}.g-chip{border:1px solid var(--g2);background:var(--card);color:var(--ink);border-radius:99px;padding:7px 14px;cursor:pointer;font:inherit;font-size:.85rem}.g-chip.on{background:var(--btn);color:var(--btnfg);border-color:var(--btn)}
.g-in{width:100%;padding:12px 14px;border:1px solid var(--g2);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;margin:5px 0}
.g-form{max-width:560px}.g-form button{margin-top:8px}.g-msg{margin-top:10px;font-weight:500}.g-msg.err{color:var(--or)}
.g-items{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.g-item{border:1px solid var(--g2);background:var(--card);border-radius:14px;padding:10px 12px;font-size:.9rem}
.g-f{background:var(--card);border-top:1px solid var(--g2);padding:26px 18px;margin-top:30px}.g-f div{max-width:1080px;margin:0 auto;display:flex;flex-wrap:wrap;gap:18px;align-items:center;justify-content:space-between}
.g-f a{color:var(--or);text-decoration:none}.g-lt{display:flex;gap:6px}.g-lt button{border:1px solid var(--g2);background:var(--card);color:var(--ink);border-radius:99px;padding:6px 12px;cursor:pointer;font:inherit;font-size:.8rem}.g-lt button.on{background:var(--btn);color:var(--btnfg);border-color:var(--btn)}
.g-two{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.g-img{display:block;width:100%;height:100%;object-fit:cover;border-radius:20px;cursor:zoom-in;background:var(--g2)}
.g-fig{margin:0 0 14px;position:relative;border-radius:20px;overflow:hidden;aspect-ratio:4/3}.g-fig.w{aspect-ratio:16/7}.g-fig figcaption{position:absolute;left:0;right:0;bottom:0;padding:22px 12px 8px;color:#fff;font-size:.8rem;background:linear-gradient(transparent,rgba(0,0,0,.65))}
.g-gal{display:grid;gap:12px;margin:16px 0}.g-gal .g-fig{margin:0}.g-gal.g3{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.g-gal.g4{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.g-fd{border:1px solid color-mix(in srgb,var(--or) 35%,transparent);border-radius:24px;padding:22px;background:color-mix(in srgb,var(--card) 92%,transparent)}.g-fdb{display:inline-block;font-weight:700;letter-spacing:.06em;color:var(--or);margin-bottom:8px}.g-fdh h2{margin:0 0 8px;font-size:1.35rem;line-height:1.3;overflow-wrap:anywhere}.g-fdh p{margin:0 0 6px;color:var(--g3)}.g-gal.fd{grid-template-columns:repeat(3,1fr)}.g-gal.fd .g-fig{aspect-ratio:4/3}.g-card .g-fig{margin:-20px -20px 14px;border-radius:22px 22px 0 0;aspect-ratio:16/9}
.g-lb{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:14px;cursor:zoom-out}.g-lb img{max-width:100%;max-height:100%;border-radius:12px}.g-ltm{display:none}
@media(max-width:960px){.g-burger{display:block}.g-nav{display:none;position:absolute;top:100%;left:0;right:0;flex-direction:column;align-items:stretch;background:var(--card);border-bottom:1px solid var(--g2);padding:8px 12px 14px;margin:0;max-height:calc(100vh - 60px);overflow:auto}
.g-nav.open{display:flex}.g-ddm{display:block;position:static;box-shadow:none;border:0;padding:0 0 0 14px;min-width:0}.g-ddb{font-weight:500}.g-th{display:none}.g-r>.g-lt{display:none}.g-ltm{display:flex;padding:10px 12px 0}.g-two{grid-template-columns:1fr}.g-login{padding:5px 9px;font-size:.7rem;border-radius:10px}.g-h{gap:8px;padding:10px 12px}.g-logo{height:28px}.g-logo .lt{height:28px}.g-r{gap:6px}.g-hero{padding:48px 16px 70px}}
@media(max-width:600px){
.g-burger{width:36px;height:36px;border-radius:10px}
.g-hero{padding:34px 16px 62px}.g-hero img{height:58px;margin-bottom:12px}.g-hero h1{font-size:1.45rem;margin-bottom:8px}
.g-hero p{font-size:.92rem;margin-bottom:16px}.g-btns{gap:8px}.g-btns .g-b{flex:1 1 140px;padding:10px 12px;font-size:.9rem;text-align:center}
.g-stats{grid-template-columns:1fr 1fr;gap:8px;margin-top:-30px;padding:0 12px}.g-stat{padding:10px 8px;border-radius:16px;display:flex;flex-direction:column;justify-content:center}.g-stat b{font-size:1.25rem}.g-stat span{font-size:.74rem;line-height:1.25}
.g-w{padding:22px 14px}.g-w h2{font-size:1.25rem;margin-bottom:12px}.g-w h1{font-size:1.35rem;margin-bottom:12px}
.g-grid{gap:10px}.g-card{padding:14px;border-radius:18px}.g-card h3{font-size:1rem}.g-card p{font-size:.92rem;line-height:1.5;margin-bottom:8px}
.g-card .g-fig{margin:-14px -14px 10px;border-radius:18px 18px 0 0;aspect-ratio:16/8}
.g-page{margin:12px 8px;border-radius:20px}.g-p{font-size:.95rem;line-height:1.6}
.g-gal.g3,.g-gal.g4,.g-gal.fd{grid-template-columns:1fr 1fr;gap:8px}.g-fd{padding:16px;border-radius:20px}.g-fdh h2{font-size:1.1rem}.g-gal .g-fig{aspect-ratio:1/1;border-radius:14px}.g-gal .g-fig:last-child:nth-child(odd){grid-column:1/-1;aspect-ratio:16/9}
.g-gal .g-fig figcaption{font-size:.68rem;padding:16px 8px 6px;line-height:1.25}
.g-fig{aspect-ratio:16/10;border-radius:16px}.g-fig.w{aspect-ratio:16/9}
.g-two{gap:12px}.g-items{grid-template-columns:1fr 1fr;gap:6px}.g-item{font-size:.8rem;padding:8px 10px}
.g-chips{gap:6px}.g-chip{padding:6px 11px;font-size:.8rem}
.g-f{padding:20px 14px;margin-top:20px}.g-f div{flex-direction:column;align-items:flex-start;gap:12px}
}
.g-b,.g-login,.g-sklad{-webkit-tap-highlight-color:transparent;transition:transform .16s cubic-bezier(.3,.7,.4,1),box-shadow .25s,filter .2s}
.g-b,.g-login{position:relative;overflow:hidden}
.g-b::after,.g-login::after{content:'';position:absolute;top:0;left:-70%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.4),transparent);transform:skewX(-20deg);pointer-events:none;transition:left .65s}
@media(hover:hover){.g-b:hover,.g-login:hover{transform:translateY(-2px);box-shadow:0 10px 20px -8px rgba(0,0,0,.45);filter:brightness(1.06)}.g-b:hover::after,.g-login:hover::after{left:130%}}
.g-b:active,.g-login:active{transform:scale(.95)}
.g-rip{position:absolute;border-radius:50%;background:currentColor;opacity:.25;transform:scale(0);animation:grip .62s ease-out forwards;pointer-events:none}@keyframes grip{to{transform:scale(1);opacity:0}}
.g-skw{padding-top:8px;padding-bottom:0}
.g-sklad{position:relative;display:flex;align-items:center;gap:22px;max-width:1080px;margin:0 auto;padding:16px 26px;border-radius:26px;background:#000;color:#fff;text-decoration:none;overflow:hidden;border:2px solid #f26522;box-shadow:0 0 0 0 rgba(242,101,34,.55);animation:gskGlow 2.8s ease-in-out infinite}
.g-sklad img{height:132px;width:auto;flex:none;display:block;transition:transform .35s}
.g-sklad .gs-t{display:flex;flex-direction:column;gap:6px;min-width:0;flex:1}.g-sklad .gs-t b{font-size:1.9rem;font-weight:700;letter-spacing:.02em;line-height:1.1}.g-sklad .gs-t span{opacity:.82;font-size:1rem}
.g-sklad .gs-go{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;margin-top:6px;background:#f26522;color:#fff;border-radius:14px;padding:10px 18px;font-style:normal;font-weight:600;transition:gap .2s,transform .2s}
.g-sklad::after{content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.16),transparent);transform:skewX(-20deg);animation:gskShine 4.5s ease-in-out infinite;pointer-events:none}
@media(hover:hover){.g-sklad:hover{transform:translateY(-3px) scale(1.01);box-shadow:0 18px 36px -14px rgba(242,101,34,.7)}.g-sklad:hover img{transform:scale(1.05) rotate(-1.5deg)}.g-sklad:hover .gs-go{gap:14px}}
.g-sklad:active{transform:scale(.97)}
@keyframes gskGlow{0%,100%{box-shadow:0 0 0 0 rgba(242,101,34,.5)}50%{box-shadow:0 0 0 10px rgba(242,101,34,0)}}@keyframes gskShine{0%,55%{left:-60%}100%{left:130%}}
@media(max-width:600px){.g-sklad{gap:12px;padding:12px 14px;border-radius:22px}.g-sklad img{height:92px}.g-sklad .gs-t b{font-size:1.3rem}.g-sklad .gs-t span{font-size:.82rem;line-height:1.3}.g-sklad .gs-go{padding:7px 12px;font-size:.85rem;margin-top:2px}}
.g{overflow-x:hidden}.g h1,.g h2,.g h3,.g p,.g li,.g small,.g .more{overflow-wrap:anywhere}
@media(max-width:380px){.g-h{padding:8px 10px;gap:8px}.g-logo{min-width:0;flex:0 1 auto}.g-logo>span{height:24px!important}.g-r{gap:6px}.g-login{font-size:.64rem;padding:5px 7px}.g-burger{width:34px;height:34px}.g-hero h1{font-size:1.5rem}.g-fd{padding:14px}.g-fdh h2{font-size:1rem}}
@media(prefers-reduced-motion:reduce){.g-sklad,.g-sklad::after{animation:none!important}.g-b,.g-login,.g-sklad,.g-sklad img{transition:none!important}}

/* ===== v60: новый дизайн (вариант C) ===== */
.g{overflow-x:clip}
.g-h{padding:12px 28px;gap:18px}.g-logo{height:54px}.g-logo .lt{height:54px}
.g-nav a,.g-nav .g-ddb{position:relative;background:none!important;border-radius:0;padding:10px 10px;font-weight:500;transition:color .25s}
.g-nav a::after,.g-nav .g-ddb::after{content:'';position:absolute;left:10px;right:10px;bottom:3px;height:2px;background:var(--goldb);transform:scaleX(0);transform-origin:left;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
.g-nav a:hover::after,.g-nav .g-ddb:hover::after,.g-nav a.on::after,.g-dd:hover .g-ddb::after{transform:scaleX(1)}
.g-nav a:hover,.g-nav a.on,.g-nav .g-ddb:hover{color:var(--gold)}
.g-ddm a::after{display:none}.g-ddm a{padding:10px 14px;border-radius:12px}.g-ddm a:hover{background:color-mix(in srgb,var(--goldb) 14%,transparent)!important}
.g-b,.g-login{position:relative;overflow:hidden;transition:transform .25s cubic-bezier(.2,.8,.2,1),box-shadow .25s,background .25s,border-color .25s}
.g-b.p,.g-login{background:#e0b83a;color:#111;font-weight:700}
.g-login{padding:9px 16px;font-size:.85rem;border-radius:10px}
.g-b{border-radius:10px;padding:14px 28px}
.g-b:hover,.g-login:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(201,162,39,.4)}
.g-b:active,.g-login:active{transform:scale(.96)}
.g-b::after,.g-login::after{content:'';position:absolute;top:0;left:-70%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);transition:left .65s;pointer-events:none}
.g-b:hover::after,.g-login:hover::after{left:140%}
.g-b.o{border:1px solid var(--g3);color:var(--ink)}.g-b.o:hover{background:color-mix(in srgb,#e0b83a 16%,transparent);border-color:#e0b83a}
.g-hero{text-align:left;padding:84px 48px 130px;min-height:600px;display:flex;flex-direction:column;justify-content:center;background:none;color:var(--ink);overflow:hidden;isolation:isolate}
.g-hero::before{content:'';position:absolute;inset:0;z-index:-2;background:url(p-rig-sunset.jpg) center 60%/cover no-repeat;opacity:.9}
html[data-theme="black"] .g-hero::before{background-image:url(p-rig-night.jpg);opacity:.55}
.g-hero::after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,var(--bg) 8%,color-mix(in srgb,var(--bg) 20%,transparent) 78%),linear-gradient(0deg,var(--bg),transparent 28%)}
.g-hi{max-width:780px}
.g-bar{width:64px;height:4px;background:#e0b83a;margin-bottom:26px;animation:g-grow 1s .1s cubic-bezier(.2,.8,.2,1) both}
.g-hero h1{font-weight:700;font-size:clamp(2rem,5.4vw,4.4rem);line-height:1.02;letter-spacing:-.03em;margin:0 0 22px;max-width:none;animation:g-rise .9s cubic-bezier(.2,.8,.2,1) both}
.g-hero h1 span{color:var(--gold)}
.g-hero p{margin:0 0 34px;max-width:600px;font-size:1.15rem;line-height:1.55;color:var(--g3);opacity:1;animation:g-rise .9s .15s cubic-bezier(.2,.8,.2,1) both}
.g-btns{justify-content:flex-start;animation:g-rise .9s .3s cubic-bezier(.2,.8,.2,1) both}
.g-btns .g-b.p{animation:g-glow 2.6s 1.2s ease-in-out infinite}
@keyframes g-rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes g-grow{from{width:0}to{width:64px}}
@keyframes g-glow{0%,100%{box-shadow:0 0 0 0 rgba(224,184,58,.45)}50%{box-shadow:0 0 0 12px rgba(224,184,58,0)}}
.g-stats{margin:0 auto;padding:0 48px;max-width:1280px;gap:0;border-top:1px solid var(--g2);border-bottom:1px solid var(--g2);position:relative;z-index:2;background:var(--bg)}
.g-stat{background:none;border:0;border-left:1px solid var(--g2);border-radius:0;box-shadow:none;text-align:left;padding:30px 24px;transition:transform .3s}
.g-stat:first-child{border-left:0;padding-left:0}.g-stat:hover{transform:translateY(-4px)}
.g-stat b{font-size:clamp(1.9rem,3.6vw,3rem);font-weight:700;letter-spacing:-.02em;color:var(--gold)}.g-stat span{font-size:.95rem;color:var(--g3)}
.g-w h2{font-weight:700;font-size:clamp(1.6rem,3.2vw,2.6rem);letter-spacing:-.02em;margin-bottom:26px}
.g-w{max-width:1280px;padding:56px 48px 20px}
.g-card{border-radius:18px;transition:transform .4s cubic-bezier(.2,.8,.2,1),box-shadow .4s,border-color .3s}
.g-card:hover{transform:translateY(-8px);border-color:var(--goldb);box-shadow:0 22px 44px rgba(0,0,0,.2)}
.g-cta .g-card:hover,.g-page .g-card:hover{transform:translateY(-4px)}
.g-fig img,.g-fig .g-img{transition:transform .7s cubic-bezier(.2,.8,.2,1)}.g-card:hover .g-fig .g-img{transform:scale(1.07)}
.g-card h3{font-weight:700}.g-card a.more,.g-bc a,.g-f a,.g-fdb{color:var(--gold)}
.g a[style*="var(--or)"]{color:var(--gold)!important}
.g-fd{border-color:var(--goldb);border-radius:20px}
.g-cert i{border-color:var(--goldb)}
.g-lt button{transition:background .2s,transform .2s}.g-lt button:hover{transform:translateY(-2px)}
.g-th button{transition:transform .25s}.g-th button:hover{transform:scale(1.25)}
.g-page{border-radius:20px}
@media(max-width:960px){.g-h{padding:10px 14px}.g-logo{height:44px}.g-logo .lt{height:44px}.g-hero{padding:48px 22px 90px;min-height:0}.g-stats{padding:0 22px}.g-w{padding:40px 20px 14px}.g-nav a::after{display:none}.g-nav a.on{color:var(--gold)}}
@media(max-width:600px){.g-hero{padding:34px 18px 70px}.g-hero h1{font-size:2.1rem}.g-hero p{font-size:1rem;margin-bottom:22px}.g-stats{grid-template-columns:1fr 1fr;padding:0 14px}.g-stat{padding:18px 12px;border-left:0;border-bottom:1px solid var(--g2)}.g-stat b{font-size:1.7rem}.g-w{padding:30px 14px 10px}.g-btns .g-b{flex:1 1 140px;text-align:center}}
@media(max-width:600px){.g-logo>span{height:auto!important}.g-logo,.g-logo .lt{height:34px!important;width:auto}.g-h{gap:6px;padding:8px 10px}.g-login{padding:7px 9px;font-size:.7rem;border-radius:9px}.g-stat:first-child{padding-left:12px}.g-stat:nth-child(odd){border-right:1px solid var(--g2)}.g-stat:nth-child(even){padding-left:16px}}
@media(prefers-reduced-motion:reduce){.g *,.g *::after{animation:none!important;transition:none!important}}

`;
const CAP = {
  'p-fd1': { ru: 'Образец выбуренной породы', kk: 'Бұрғыланған жыныс үлгісі', en: 'Drilled cuttings sample' },
  'p-fd2': { ru: 'Шлам на вибросите', kk: 'Діріл електегі шлам', en: 'Cuttings on the shale shaker' },
  'p-fd3': { ru: 'Очистка раствора на вибросите', kk: 'Ерітіндіні діріл електе тазалау', en: 'Mud cleaning on the shaker' },
  'p-fd4': { ru: 'Выносимая порода на сетке', kk: 'Торда шығарылатын жыныс', en: 'Cuttings on the screen' },
  'p-fd5': { ru: 'Шлам при бурении', kk: 'Бұрғылау кезіндегі шлам', en: 'Cuttings while drilling' },
  'p-fd6': { ru: 'Работа виброситов', kk: 'Діріл електердің жұмысы', en: 'Shale shaker in operation' },
  'p-office': { ru: 'Офис и производственная база в Актобе', kk: 'Ақтөбедегі кеңсе және өндірістік база', en: 'Office and production base in Aktobe' },
  'p-lab1': { ru: 'Лаборатория буровых растворов', kk: 'Бұрғылау ерітінділері зертханасы', en: 'Drilling fluids laboratory' },
  'p-lab2': { ru: 'Лабораторное оборудование FANN', kk: 'FANN зертханалық жабдығы', en: 'FANN laboratory equipment' },
  'p-lab3': { ru: 'Реагенты и приборы для анализа', kk: 'Талдауға арналған реагенттер мен құралдар', en: 'Reagents and analysis instruments' },
  'p-lab4': { ru: 'Измерительные приборы', kk: 'Өлшеу құралдары', en: 'Measuring instruments' },
  'p-lab5': { ru: 'Титранты и стандартные растворы OFITE', kk: 'OFITE титранттары мен стандартты ерітінділері', en: 'OFITE titrants and standard solutions' },
  'p-rig-dusk': { ru: 'Буровая в вечерних сумерках', kk: 'Кешкі шапақтағы бұрғылау қондырғысы', en: 'Drilling rig at dusk' },
  'p-rig-sunset': { ru: 'Буровая на закате', kk: 'Күн батарда бұрғылау қондырғысы', en: 'Drilling rig at sunset' },
  'p-trucks': { ru: 'Доставка реагентов на буровую', kk: 'Реагенттерді бұрғылау алаңына жеткізу', en: 'Reagent delivery to the rig' },
  'p-rig-night': { ru: 'Круглосуточная работа на буровой', kk: 'Бұрғылау алаңындағы тәулік бойғы жұмыс', en: 'Round-the-clock work at the rig' },
  'p-smartpac': { ru: 'SMARTPAC R и SMARTPAC LV', kk: 'SMARTPAC R және SMARTPAC LV', en: 'SMARTPAC R and SMARTPAC LV' },
  'p-mud': { ru: 'Испытание образцов бурового раствора', kk: 'Бұрғылау ерітіндісі үлгілерін сынау', en: 'Testing drilling fluid samples' },
  'p-smartdrill': { ru: 'SMARTDRILL — буровой крахмал', kk: 'SMARTDRILL — бұрғылау крахмалы', en: 'SMARTDRILL drilling starch' },
  'p-bowls': { ru: 'Лабораторные индикаторы', kk: 'Зертханалық индикаторлар', en: 'Laboratory indicators' },
  'p-ofite': { ru: 'Реагенты OFITE', kk: 'OFITE реагенттері', en: 'OFITE reagents' },
  'p-flask': { ru: 'Анализ раствора', kk: 'Ерітіндіні талдау', en: 'Solution analysis' } };
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (_) { return null; } };

export function mount(el, ctx) {
  if (!document.getElementById('g-css')) { const s = document.createElement('style'); s.id = 'g-css'; s.textContent = CSS; document.head.appendChild(s); }
  let cat = 'all', q = '';
  const L = () => C[ctx.lang()] || C.ru;
  const route = () => { const r = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0]; return ROUTES.includes(r) ? r : ''; };
  const logo = (h) => `<span style="display:inline-flex;height:${h}px"><img class="lt lt-white" src="logo-black-h.png" alt="SMARTEX DF" style="height:100%"><img class="lt lt-gray" src="logo-gray-h.png" alt="SMARTEX DF" style="height:100%"><img class="lt lt-black" src="logo-gold-h.png" alt="SMARTEX DF" style="height:100%"></span>`;
  const fig = (n, cls = '') => `<figure class="g-fig ${cls}"><img class="g-img" loading="lazy" src="${n}.jpg" alt="${esc(CAP[n]?.[ctx.lang()] || '')}"><figcaption>${esc(CAP[n]?.[ctx.lang()] || '')}</figcaption></figure>`;
  const gal = (a, c = 'g3') => `<div class="g-gal ${c}">${a.map((n) => fig(n)).join('')}</div>`;
  const A = (r, txt, cls = '') => `<a href="#/${r}" class="${cls}${route() === r ? ' on' : ''}">${esc(txt)}</a>`;

  function header() {
    const t = L(), n = t.nav, th = document.documentElement.dataset.theme || 'white';
    return `<div class="g-h"><a href="#/" class="g-logo">${logo(52)}</a>
      <div class="g-nav" id="gnav">${A('', n.home)}
        <div class="g-dd"><button class="g-ddb" data-dd>${esc(n.company)} ▾</button><div class="g-ddm">${A('about', n.about)}${A('why', n.why)}${A('hse', n.hse)}</div></div>
        ${A('products', n.products)}
        <div class="g-dd"><button class="g-ddb" data-dd>${esc(n.services)} ▾</button><div class="g-ddm">${A('lab', n.lab)}${A('supply', n.supply)}${A('engineering', n.eng)}</div></div>
        ${A('contacts', n.contacts)}<div class="g-lt g-ltm">${[['ru', 'Рус'], ['en', 'Eng'], ['kk', 'Қаз']].map(([k, x]) => `<button data-lang="${k}" class="${ctx.lang() === k ? 'on' : ''}">${x}</button>`).join('')}</div></div>
      <div class="g-r"><div class="g-lt">${[['ru', 'Рус'], ['en', 'Eng'], ['kk', 'Қаз']].map(([k, x]) => `<button data-lang="${k}" class="${ctx.lang() === k ? 'on' : ''}">${x}</button>`).join('')}</div>
        <div class="g-th" title="${esc(t.theme)}"><button class="tw ${th === 'white' ? 'on' : ''}" data-th="white"></button><button class="ts ${th === 'stone' ? 'on' : ''}" data-th="stone" aria-label="Камень"></button><button class="tv ${th === 'silver' ? 'on' : ''}" data-th="silver" aria-label="Серебро"></button><button class="tb ${th === 'black' ? 'on' : ''}" data-th="black"></button></div>
        <button class="g-login" data-login>${esc(n.login)}</button><button class="g-burger" data-burger aria-label="${esc(n.menu)}">☰</button></div></div>`;
  }
  const bullets = (a) => `<ul class="g-ul">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const crumbs = (title) => `<div class="g-bc"><a href="#/">${esc(L().nav.home)}</a> / ${esc(title)}</div>`;
  const page = (title, body) => `<div class="g-page"><div class="g-w">${crumbs(title)}<h1>${esc(title)}</h1>${body}</div></div>`;
  const paras = (a) => a.map((p) => `<p class="g-p">${esc(p)}</p>`).join('');
  const cards = (items) => `<div class="g-grid">${items.map(([a, b]) => `<div class="g-card"><h3>${esc(a)}</h3><p>${esc(b)}</p></div>`).join('')}</div>`;
  const cta = () => `<div class="g-w"><div class="g-card" style="text-align:center"><h2>${esc(L().ctaT)}</h2><p>${esc(L().ctaP)}</p><a class="g-b p" href="#/contacts">${esc(L().cta2)}</a></div></div>`;
  const form = (kind, f) => `<form class="g-form" data-f="${kind}"><input class="g-in" name="name" placeholder="${esc(f.name)}" maxlength="120" required>
    <input class="g-in" name="${kind === 'contact' ? 'email' : 'contact'}" placeholder="${esc(kind === 'contact' ? f.mail : f.contact)}" maxlength="120" required>
    <textarea class="g-in" name="message" rows="5" placeholder="${esc(f.msg)}" maxlength="3000" required></textarea><input name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <button class="g-b p" type="submit">${esc(f.send)}</button><div class="g-msg" data-msg></div></form>`;

  function listHtml() {
    const t = L().prod, ql = q.trim().toLowerCase();
    const groups = CATS.filter(([k]) => cat === 'all' || cat === k).map(([k, items]) => [k, items.filter((i) => !ql || i.toLowerCase().includes(ql))]).filter(([, i]) => i.length);
    return groups.map(([k, items]) => `<h3 style="margin:18px 0 8px;font-weight:500">${esc(t.cats[k])}</h3><div class="g-items">${items.map((i) => `<div class="g-item">${esc(i)}</div>`).join('')}</div>`).join('') || `<p class="g-p">${esc(t.none)}</p>`;
  }
  const pages = {
    '': () => { const t = L(); const hw = t.hero.split(' '), hk = Math.min(2, hw.length - 1), h1 = esc(hw.slice(0, hw.length - hk).join(' ')) + ' <span>' + esc(hw.slice(hw.length - hk).join(' ')) + '</span>'; return `<section class="g-hero"><div class="g-hi"><div class="g-bar"></div><h1>${h1}</h1><p>${esc(t.slogan)}</p><div class="g-btns"><a class="g-b p" href="#/products">${esc(t.cta1)}</a><a class="g-b o" href="#/contacts">${esc(t.cta2)}</a></div></div></section>
      <div class="g-stats">${t.stats.map(([a, b]) => `<div class="g-stat"><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
      <div class="g-w g-skw"><a class="g-sklad" href="${SKLAD_URL}" target="_blank" rel="noopener"><img src="sklad-logo.png" alt="SKLAD кешені" width="150" height="132"><span class="gs-t"><b>Sklad Kesheni</b><span>${esc((SK[ctx.lang()] || SK.ru)[0])}</span><i class="gs-go">${esc((SK[ctx.lang()] || SK.ru)[1])} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></i></span></a></div>
      <div class="g-w"><div class="g-fd"><div class="g-fdh"><span class="g-fdb">FORTIDRILL®</span><h2>${esc(t.forti.lead)}</h2><p>${esc(t.forti.use)}</p>${bullets(t.forti.adv.slice(0, 3))}</div>${gal(['p-fd1', 'p-fd2', 'p-fd3', 'p-fd4', 'p-fd5', 'p-fd6'], 'g3 fd')}<a class="g-b p" href="#/fortidrill">${esc(t.more)} →</a></div></div>
      <div class="g-w"><h2>${esc(t.svcT)}</h2><div class="g-grid">${[['lab', t.nav.lab, 'p-lab1'], ['supply', t.nav.supply, 'p-trucks'], ['engineering', t.nav.eng, 'p-rig-dusk']].map(([r, n, im]) => `<div class="g-card">${fig(im)}<h3>${esc(n)}</h3><a class="more" href="#/${r}">${esc(t.more)} →</a></div>`).join('')}</div></div>
      <div class="g-w"><h2>${esc(t.why.t)}</h2><div class="g-grid">${t.why.certs.map(([a, b]) => `<div class="g-card g-cert"><i>✓</i><div><h3 style="margin:0">${esc(a)}</h3><small>${esc(b)}</small></div></div>`).join('')}</div></div>${cta()}`; },
    about: () => page(L().about.t, `<div class="g-two"><div>${paras(L().about.p)}<div style="margin-top:18px"><a class="g-b p" href="#/why">${esc(L().nav.why)}</a></div></div><div>${fig('p-office')}${fig('p-trucks')}</div></div>`),
    why: () => { const t = L().why; return page(t.t, fig('p-lab1', 'w') + cards(t.items) + `<h2 style="margin-top:26px">${esc(t.certT)}</h2><div class="g-grid">${t.certs.map(([a, b]) => `<div class="g-card g-cert"><i>✓</i><div><h3 style="margin:0">${esc(a)}</h3><small>${esc(b)}</small></div></div>`).join('')}</div>`); },
    hse: () => page(L().nav.hse, `<p class="g-p" style="font-weight:500">${esc(L().hse.t)}</p>` + cards(L().hse.items) + `<div style="margin-top:14px">${fig('p-rig-sunset', 'w')}</div>`),
    products: () => { const t = L().prod; return page(t.t, `<p class="g-p">${esc(t.intro)}</p>${gal(['p-smartpac', 'p-smartdrill', 'p-mud'])}
      <div class="g-grid"><div class="g-card"><h3>${esc(t.typesT)}</h3>${bullets(t.types.map(([a, b]) => `${a} — ${b}`))}</div><div class="g-card"><h3>${esc(t.agentsT)}</h3>${bullets(t.agents.map(([a, b]) => `${a} — ${b}`))}</div><div class="g-card"><h3>${esc(t.advT)}</h3>${bullets(t.adv)}</div></div>
      <div class="g-card" style="margin-top:14px"><h3>${esc(t.prepT)}</h3><p>${esc(t.prep)}</p></div>
      <h2 style="margin-top:28px">${esc(t.catT)}</h2><input class="g-in" id="gq" placeholder="${esc(t.search)}" value="${esc(q)}"><div class="g-chips" id="gchips">${[['all', t.all], ...CATS.map(([k]) => [k, t.cats[k]])].map(([k, n]) => `<button class="g-chip ${cat === k ? 'on' : ''}" data-cat="${k}">${esc(n)}</button>`).join('')}</div>
      <div id="glist">${listHtml()}</div><p class="g-p" style="margin-top:18px"><a class="g-b p" href="#/contacts">${esc(t.ask)}</a></p><div style="margin-top:8px"><a href="#/fortidrill" style="color:var(--or)">FORTIDRILL® →</a></div>`); },
    fortidrill: () => { const t = L().forti; return page(t.t, `${fig('p-rig-night', 'w')}<p class="g-p" style="font-size:1.1rem">${esc(t.lead)}</p><p class="g-p">${esc(t.use)}</p><div class="g-card"><h3>${esc(t.advT)}</h3>${bullets(t.adv)}</div><p class="g-p" style="margin-top:14px">${esc(t.base)}</p><p class="g-p">${esc(t.how)}</p><p class="g-p">${esc(t.lab)}</p>${gal(['p-flask', 'p-bowls', 'p-ofite'])}<a class="g-b p" href="#/contacts">${esc(L().cta2)}</a>`); },
    services: () => { const t = L(); return page(t.nav.services, `<div class="g-grid">${[['lab', t.nav.lab, 'p-lab1'], ['supply', t.nav.supply, 'p-trucks'], ['engineering', t.nav.eng, 'p-rig-dusk']].map(([r, n, im]) => `<div class="g-card">${fig(im)}<h3>${esc(n)}</h3><a class="more" href="#/${r}">${esc(t.more)} →</a></div>`).join('')}</div>`); },
    lab: () => { const t = L().lab; return page(t.t, paras(t.p) + gal(['p-lab1', 'p-lab2', 'p-lab3', 'p-lab4', 'p-lab5', 'p-ofite']) + `<div class="g-card"><h3>${esc(t.advT)}</h3>${bullets(t.adv)}</div>`); },
    supply: () => { const t = L().supply; return page(t.t, fig('p-trucks', 'w') + paras(t.p) + `<div class="g-card"><h3>${esc(t.advT)}</h3>${bullets(t.adv)}</div><div class="g-card" style="margin-top:14px"><h3>${esc(t.logT)}</h3><p>${esc(t.log)}</p></div>`); },
    engineering: () => { const t = L().eng; return page(t.t, gal(['p-rig-sunset', 'p-rig-dusk', 'p-mud']) + cards(t.items) + `<p style="margin-top:18px"><a class="g-b p" href="#/contacts">${esc(L().cta2)}</a></p>`); },
    contacts: () => { const t = L().contacts; return page(t.t, `<div class="g-two"><div><div class="g-card"><h3>${esc(t.addr)}</h3><p>${esc(t.addrV)}</p><h3>${esc(t.phone)}</h3><p><a href="tel:${CONTACT.tel}" style="color:var(--or)">${CONTACT.phone}</a></p><h3>${esc(t.email)}</h3><p><a href="mailto:${CONTACT.email}" style="color:var(--or)">${CONTACT.email}</a></p><h3>${esc(t.social)}</h3><p><a href="${CONTACT.insta}" target="_blank" rel="noopener" style="color:var(--or)">instagram.com/smartexdf</a></p></div>${fig('p-office')}</div>
      <div><h2>${esc(t.fT)}</h2>${form('contact', t)}</div></div>`); }
  };
  function footer() { const t = L(); return `<footer class="g-f"><div>${logo(26)}<span>${CONTACT.phone} · <a href="mailto:${CONTACT.email}">${CONTACT.email}</a> · <a href="${CONTACT.insta}" target="_blank" rel="noopener">Instagram</a></span><span style="color:var(--g3)">© 2008–${new Date().getFullYear()} SMARTEX DF. ${esc(t.foot)}</span></div></footer>`; }
  const SEOB = { ru: 'SMARTEX DF — буровые растворы и химические реагенты в Казахстане (Актобе)', en: 'SMARTEX DF — drilling fluids and chemical reagents in Kazakhstan (Aktobe)', kk: 'SMARTEX DF — Қазақстандағы бұрғылау ерітінділері және химиялық реагенттер (Ақтөбе)' };
  const SEOD = { ru: 'Поставка буровых растворов и химических реагентов для бурения в Казахстане с 2008 года. FORTIDRILL®, лабораторное оборудование, вагоны-лаборатории, инженерная поддержка. Актобе.', en: 'Supply of drilling fluids and chemical reagents for drilling in Kazakhstan since 2008. FORTIDRILL®, laboratory equipment, mobile labs, engineering support. Aktobe.', kk: '2008 жылдан бері Қазақстанда бұрғылау ерітінділері мен химиялық реагенттерді жеткізу. FORTIDRILL®, зертханалық жабдық, инженерлік қолдау. Ақтөбе.' };
  const NAVK = { about: 'about', why: 'why', hse: 'hse', products: 'products', services: 'services', lab: 'lab', supply: 'supply', engineering: 'eng', contacts: 'contacts', jobs: 'jobs' };
  function seo() { try { const l = ctx.lang(), r = route(), n = L().nav, nm = r === 'fortidrill' ? 'FORTIDRILL®' : n[NAVK[r]]; document.title = nm ? `${nm} | SMARTEX DF` : (SEOB[l] || SEOB.ru);
    let m = document.querySelector('meta[name=description]'); if (m) m.content = SEOD[l] || SEOD.ru; document.documentElement.lang = l; } catch (_) {} }
  function render() { el.innerHTML = `<div class="g">${header()}${(pages[route()] || pages[''])()}${footer()}</div>`; seo(); }
  function go() { render(); window.scrollTo(0, 0); }

  el.onclick = (e) => {
    const im = e.target.closest('img.g-img'); if (im) { const lb = document.createElement('div'); lb.className = 'g-lb'; lb.innerHTML = `<img src="${im.getAttribute('src')}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb); return; }
    const b = e.target.closest('[data-lang],[data-th],[data-login],[data-burger],[data-dd],[data-cat],a[href^="#/"]'); if (!b) { document.querySelectorAll('.g-dd.open').forEach((d) => d.classList.remove('open')); return; }
    if (b.dataset.lang) { ctx.setLang(b.dataset.lang); render(); }
    else if (b.dataset.th) { window.setTheme?.(b.dataset.th); render(); }
    else if (b.dataset.login !== undefined) ctx.goLogin();
    else if (b.dataset.burger !== undefined) document.getElementById('gnav').classList.toggle('open');
    else if (b.dataset.dd !== undefined) b.parentElement.classList.toggle('open');
    else if (b.dataset.cat) { cat = b.dataset.cat; document.querySelectorAll('#gchips .g-chip').forEach((c) => c.classList.toggle('on', c.dataset.cat === cat)); document.getElementById('glist').innerHTML = listHtml(); }
    else if (b.tagName === 'A') { document.getElementById('gnav')?.classList.remove('open'); }
  };
  el.oninput = (e) => { if (e.target.id === 'gq') { q = e.target.value; document.getElementById('glist').innerHTML = listHtml(); } };
  el.onsubmit = async (e) => {
    const f = e.target.closest('form[data-f]'); if (!f) return; e.preventDefault();
    const m = f.querySelector('[data-msg]'), t = L(), d = Object.fromEntries(new FormData(f)), kind = f.dataset.f, k2 = kind === 'contact' ? d.email : d.contact;
    const say = (x, err) => { m.textContent = x; m.className = 'g-msg' + (err ? ' err' : ''); };
    if (d.website) return say(t.sent);
    if ((d.name || '').trim().length < 2 || (k2 || '').trim().length < 5 || (d.message || '').trim().length < 5 || (kind === 'contact' && !/^\S+@\S+\.\S+$/.test(k2))) return say(t.bad, 1);
    const last = +lsGet('g_last') || 0; if (Date.now() - last < 60000) return say(t.wait, 1);
    try { await ctx.submit(kind, { name: d.name.trim(), contact: k2.trim(), message: d.message.trim(), lang: ctx.lang() }); try { localStorage.setItem('g_last', String(Date.now())); } catch (_) {} f.reset(); say(t.sent); }
    catch (_) { say(t.fail, 1); }
  };
  if (mount.hc) removeEventListener('hashchange', mount.hc);
  addEventListener('hashchange', mount.hc = () => { if (el.firstChild && !el.classList.contains('hidden')) go(); });
  go();
  return { render };
}

document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.g-b,.g-login'); if (!b || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 1.6, s = document.createElement('span');
  s.className = 'g-rip'; s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  b.appendChild(s); setTimeout(() => s.remove(), 650);
}, { passive: true });
