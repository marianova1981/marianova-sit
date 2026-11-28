"use strict";
const media={portrait:"assets/maryam.jpeg",poster:"assets/EP01-poster.jpg",fallback:"assets/episode.webm",film:"assets/MariaNovaAI_Museum2050_EP01_TheLastIndependentHuman.mp4",novaLight:"assets/nova-light.jpg",novaDark:"assets/nova-dark.jpg",logoLight:"assets/logo-mark-light.jpg",logoDark:"assets/logo-mark-dark.jpg",brandCover:"assets/brand-cover-16x9.jpg",logoFullDark:"assets/logo-full-dark.jpg",srv:["assets/srv-0.jpg", "assets/srv-1.jpg", "assets/srv-2.jpg", "assets/srv-3.jpg", "assets/srv-4.jpg", "assets/srv-5.jpg"]};
const titles=[
 ["سامانه جامع QMS و ایمنی غذا","Food Quality & Safety Platform (QMS)"],
 ["وب‌سایت ماریا استودیو (شیرینی)","Maria Studio Pastry Website"],
 ["اپلیکیشن لایتنر زبان انگلیسی","English Leitner App"],
 ["پایتون‌یار","Python Garden"],
 ["وب‌سایت استودیوی Maria Nova AI","Maria Nova AI Studio Website"],
 ["کلیپ‌های انیمیشنی AI و موزهٔ ۲۰۵۰","AI Animations & Museum 2050"],
 ["پکیج آموزشی هوش مصنوعی","AI Educational Package"]
];
const labels=[
 ["در حال توسعه","In development"],
 ["وب‌سایت · در حال تکمیل","Website · In progress"],
 ["اپلیکیشن · در حال ارتقا","App · In refinement"],
 ["ابزار آموزشی","Learning tool"],
 ["وب‌سایت · در حال تکمیل","Website · In progress"],
 ["مجموعهٔ انیمیشن AI","AI animation series"],
 ["پکیج آموزشی · آماده","Educational package · Ready"]
];
const covers=["QMS","Maria","Aa","Py","MN","EP.01","AI EDU"];
const groups=["tools","web","tools","tools","web","film","tools"];
let lang="fa",page="home",category="all",activeService=0,stopScene=()=>{},draft={service:"",timeline:"",name:"",email:"",brief:""};
const main=document.querySelector("main"),root=document.documentElement;
const T=(fa,en)=>lang==="fa"?fa:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const route=(p,l=lang)=>"#/"+l+"/"+p;
const titleOf=p=>copy[lang][p][0];
const link=(p,label,cls="")=>'<a class="'+cls+'" href="'+route(p)+'">'+esc(label)+'</a>';
const select=(pair)=>pair[lang==="fa"?0:1];

try{
 root.classList.toggle("dark",localStorage.getItem("mn-design-theme")==="dark");
 root.dataset.palette="teal";
}catch{root.dataset.palette="teal";}

function pageLink(p){return '<a '+(p===page?'aria-current="page"':'')+' href="'+route(p)+'">'+esc(titleOf(p))+'</a>'}
function logo(full){
 const src='assets/brand-'+(full?'full':'mark')+'-light.png';
 return '<a class="logo brand'+(full?' brand-full':'')+'" dir="ltr" href="'+route("home")+'" aria-label="Maria Nova AI"><img class="brand-img" src="'+src+'" alt="" width="'+(full?220:180)+'" height="'+(full?179:117)+'">'+(full?'':'<span class="brand-word">MARIA NOVA <i>AI</i></span>')+'</a>';
}
function closeMenu(){
 const menu=document.querySelector("#menu"),list=document.querySelector("#menulist");
 if(!menu||!list||list.hidden)return false;
 list.hidden=true;menu.setAttribute("aria-expanded","false");return true;
}
function bar(){
 const dark=root.classList.contains("dark");
 document.getElementById("top").innerHTML='<header>'+logo()+'<nav>'+["portfolio","services","qms","ai-studio","about"].map(pageLink).join("")+'</nav><div class="tools"><a id="language" lang="'+T("en","fa")+'" href="'+route(page,T("en","fa"))+'">'+T("EN","فا")+'</a><button type="button" id="theme" aria-label="'+T("تغییر حالت روشن و تاریک","Switch light or dark theme")+'" aria-pressed="'+dark+'">'+(dark?'☀':'☾')+'</button><button type="button" id="menu" aria-expanded="false" aria-controls="menulist">'+T("منو","Menu")+'</button></div><div class="menu" id="menulist" hidden>'+Object.keys(copy[lang]).map(pageLink).join("")+'</div></header>';
 const menu=document.querySelector("#menu"),list=document.querySelector("#menulist");
 menu.onclick=()=>{list.hidden=!list.hidden;menu.setAttribute("aria-expanded",String(!list.hidden))};
 list.onclick=e=>{if(e.target.closest("a"))closeMenu()};
 document.querySelector("#theme").onclick=()=>{root.classList.toggle("dark");try{localStorage.setItem("mn-design-theme",root.classList.contains("dark")?"dark":"light")}catch{}bar();document.querySelector("#theme").focus()};
 document.getElementById("foot").innerHTML=logo()+'<nav>'+["qms","products","consultation","contact","privacy"].map(pageLink).join("")+'</nav>';
 document.querySelector("#skip").textContent=T("پرش به محتوا","Skip to content");
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&closeMenu()){const menu=document.querySelector("#menu");if(menu)menu.focus()}});
document.addEventListener("click",e=>{const list=document.querySelector("#menulist");if(!list||list.hidden)return;if(!e.target.closest("#menulist")&&!e.target.closest("#menu"))closeMenu()});
document.querySelector("#skip").onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()};

function qmsCards(){
 const card=(badge,title,text,items,cta)=>'<div class="qms-card"><span class="qms-badge">'+esc(badge)+'</span><h3>'+esc(title)+'</h3><p>'+esc(text)+'</p><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><p class="qms-note">'+esc(cta)+'</p></div>';
 return '<div class="qms-grid">'+
  card(T("اشتراک آنلاین","Online subscription"),T("استفادهٔ سریع، بدون نصب","Quick start, nothing to install"),T("برنامه روی سرور ما اجرا می‌شود و با ورود به حساب می‌توانید کار را شروع کنید.","The app runs on our server and you start by signing in."),[T("شروع سریع با امکانات پایه","Fast start with core features"),T("پرداخت دوره‌ای","Recurring payment"),T("مناسب برای آزمایش و تیم‌های کوچک","Good for trials and small teams")],T("فهرست دقیق امکانات و قیمت به‌زودی","Exact features and price coming soon"))+
  card(T("نسخهٔ اختصاصی","Dedicated version"),T("اپلیکیشن کامل روی سرور شما","The full app on your own server"),T("اپلیکیشن روی سرور سازمان شما نصب می‌شود و اطلاعات در اختیار خودتان می‌ماند.","The app is installed on your organisation's server and your data stays with you."),[T("امکانات کامل","Full feature set"),T("اطلاعات روی سرور خودتان","Data kept on your own server"),T("متناسب با نیاز سازمان","Adapted to your organisation")],T("قیمت پس از بررسی نیاز اعلام می‌شود","Price is quoted after we review your needs"))+
 '</div>';
}
function body(key){
 return copy[lang][key][1].filter(l=>l&&!l.startsWith("# ")).map(line=>{
  if(line==="QMS_CARDS")return qmsCards();
  if(line.startsWith("### "))return '<h2>'+esc(line.slice(4))+'</h2>';
  if(line.startsWith("CTA | ")){const [,label,p]=line.split(" | ");return link(p,label,"secondary")}
  if(line.startsWith("**")){const m=line.match(/^\*\*(.*?)\*\*\s*(.*)/);if(m)return '<details><summary>'+esc(m[1])+'</summary><p>'+esc(m[2])+'</p></details>'}
  return '<p>'+esc(line)+'</p>';
 }).join("\n");
}
function servicePanelHtml(idx){
 const items=(typeof serviceDetails!=="undefined"&&serviceDetails[lang])||[];
 const s=items[idx]||items[0];
 if(!s)return "";
 const srvImg=(media.srv&&media.srv[idx])?'<div class="srv-visual"><img src="'+media.srv[idx]+'" alt="'+esc(s.title)+'"><span class="srv-visual-badge">SERVICE / '+String(idx+1).padStart(2,"0")+'</span></div>':"";return srvImg+'<div class="srv-panel-head"><span class="srv-badge">SERVICE / '+String(idx+1).padStart(2,"0")+'</span><a class="textlink" href="'+route("consultation")+'" data-service="'+idx+'">'+T("درخواست مشاوره برای این خدمت ↗","Enquire about this service ↗")+'</a></div><h3>'+esc(s.title)+'</h3><p class="srv-summary">'+esc(s.summary)+'</p><div class="srv-grid"><div class="srv-col"><h4>'+T("زیرگروه‌ها و دامنهٔ خدمت","Sub-services & scope")+'</h4><ul class="srv-list">'+s.subservices.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div><div class="srv-col"><h4>'+T("نحوهٔ اجرا (گام‌به‌گام)","How it works")+'</h4><ol class="srv-list">'+s.steps.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol></div></div><div class="srv-meta"><h4>'+T("خروجی‌های قابل تحویل","Deliverables")+'</h4><div class="srv-chips">'+s.deliverables.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div></div><div class="srv-foot"><span class="srv-ref">'+T("مرجع استاندارد بین‌المللی: ","International standard: ")+'<a href="'+esc(s.refUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(s.refLabel)+' ↗</a></span><a class="primary" style="padding:9px 18px;font-size:.84rem" href="'+route("consultation")+'" data-service="'+idx+'">'+T("شروع این خدمت","Start this service")+'</a></div>';
}
function serviceStage(){
 const items=(typeof serviceDetails!=="undefined"&&serviceDetails[lang])||[];
 if(!items.length)return "";
 if(activeService>=items.length)activeService=0;
 const tabs=items.map((s,idx)=>'<button type="button" class="srv-tab" role="tab" data-srv-tab="'+idx+'" aria-selected="'+(idx===activeService)+'"><span>'+esc(s.title)+'</span><span class="srv-tab-num">'+String(idx+1).padStart(2,"0")+'</span></button>').join("");
 return '<div class="srv-stage"><div class="srv-tabs" role="tablist" aria-label="'+T("فهرست خدمات تخصصی","Specialized services")+'">'+tabs+'</div><div class="srv-panel" id="srvPanel" role="tabpanel">'+servicePanelHtml(activeService)+'</div></div>';
}
function art(i){
 const badge='<span class="cover-badge" aria-hidden="true">'+String(i+1).padStart(2,"0")+'</span>';
 if(i===5)return '<div class="cover c5">'+badge+'<img src="'+media.poster+'" alt="'+T("قابی از موزهٔ ۲۰۵۰","Still from AI Museum 2050")+'"><span class="play-pill" aria-hidden="true">▶ '+T("فیلم کوتاه","Short film")+'</span></div>';
 return '<div class="cover c'+i+'">'+badge+'<b aria-hidden="true">'+covers[i]+'</b></div>';
}
function cineCard(i,idx){
 return '<a class="cine-card reveal" href="'+route("work-"+i)+'"><div class="cine-media">'+art(i)+'</div><div class="cine-meta"><span class="cine-num">CASE / '+String(idx+1).padStart(2,"0")+'</span><h3>'+esc(select(titles[i]))+'</h3><span class="cine-tag">'+esc(select(labels[i]))+'</span><p>'+esc(cases[i][lang==="fa"?1:2])+'</p><span class="cine-cta">'+T("مشاهدهٔ جزئیات ↗","View case details ↗")+'</span></div></a>';
}
function card(i){
 return '<a class="card reveal" href="'+route("work-"+i)+'">'+art(i)+'<div class="card-foot"><div><h3>'+esc(select(titles[i]))+'</h3><p class="meta">'+esc(select(labels[i]))+'</p></div><span class="card-arrow" aria-hidden="true">↗</span></div></a>';
}
function home(){
 return '<section class="hero-cinema"><div class="hero-grid-cinema"><div class="hero-copy"><div class="kicker"><span class="kicker-dot" aria-hidden="true"></span>'+T("استودیوی مستقل هوش مصنوعی و محصولات دیجیتال","Independent AI & Digital Product Studio")+'</div><h1>'+T("معماری هوشمند،","Intelligent craft,")+'<em>'+T("تجربهٔ سینمایی.","cinematic depth.")+'</em></h1><p class="lede">'+T("طراحی و مهندسی راهکارهای هوش مصنوعی، وب و نرم‌افزارهای اختصاصی با استاندارد بین‌المللی و هویت بصری متمایز.","Designing and engineering AI solutions, custom software, and visual stories with international craft and unmistakable identity.")+'</p><div class="links">'+link("services",T("کاوش در خدمات تخصصی ↗","Explore capabilities ↗"),"primary")+link("consultation",T("شروع پروژه","Start a project"),"secondary")+'</div></div><div class="nova-visual" id="sculpt"><div class="nova-3d-wrap" id="nova3d"><img class="nova-img nova-img-light" src="'+media.novaLight+'" alt="'+T("تندیس سه‌بعدی ستارهٔ نُوا","3D Nova Star Sculpture")+'"><img class="nova-img nova-img-dark" src="'+media.novaDark+'" alt="'+T("تندیس سه‌بعدی ستارهٔ نُوا","3D Nova Star Sculpture")+'"><div class="nova-core-spark" aria-hidden="true"></div><div class="nova-sheen" id="novaSheen" aria-hidden="true"></div></div></div></div><div class="hero-hud"><label class="hud-pill">'+T("چرخش صحنهٔ سه‌بعدی","Orbit 3D stage")+'<input type="range" id="angle" min="0" max="100" value="50"><span class="hud-code" id="deg">026°</span></label><span class="hud-pill">'+T("موس را حرکت دهید یا اسکرول کنید ↓","Move cursor or scroll ↓")+'</span></div></section><section class="band"><div class="band-inner reveal"><span class="band-eyebrow">01 / STUDIO ARCHITECTURE</span><h2>'+T("نه یک قالب تکراری؛ یک سیستم طراحی زنده برای برند شما.","Not a flat template—a living spatial system for your brand.")+'</h2><div class="pillars"><div class="pillar"><span class="pillar-n">01</span><h3>'+T("عمق سه‌بعدی تعاملی","Spatial 3D Interaction")+'</h3><p>'+T("صحنهٔ سه‌بعدی تمام‌صفحه که به حرکت موس، کشیدن و اسکرول واکنش زنده نشان می‌دهد.","A full-bleed 3D sculptural scene that reacts smoothly to cursor movement, drag, and scroll.")+'</p></div><div class="pillar"><span class="pillar-n">02</span><h3>'+T("ساختار خدمات استاندارد","Global Service Standards")+'</h3><p>'+T("هر ۶ حوزهٔ تخصصی با زیرگروه‌ها، گام‌های اجرا، خروجی‌ها و مراجع معتبر جهانی تعریف شده‌اند.","All 6 capabilities structured with sub-services, phased execution, deliverables, and global frameworks.")+'</p></div><div class="pillar"><span class="pillar-n">03</span><h3>'+T("آماده برای دیتای واقعی شما","Ready for Your Real Work")+'</h3><p>'+T("پس از تأیید استراکچر و رنگ، پروژه‌های واقعی شما در قاب‌های سینمایی تمام‌عرض جایگذاری می‌شوند.","Once layout and palette are locked, your real portfolio projects drop straight into full-width frames.")+'</p></div></div></div></section><section class="wrap reveal"><div class="sectionhead"><h2>'+T("۶ حوزهٔ تخصصی خدمات","Six core capabilities")+'</h2>'+link("services",T("صفحهٔ اختصاصی خدمات ↗","Full services page ↗"))+'</div>'+serviceStage()+'</section><section class="wrap"><div class="sectionhead reveal"><h2>'+T("قاب‌های سینمایی نمونه‌کارها","Cinematic showcase")+'</h2>'+link("portfolio",T("مشاهدهٔ همه ↗","View all ↗"))+'</div><div class="showcase">'+[5,6,2].map((id,idx)=>cineCard(id,idx)).join("")+'</div></section>';
}
function gallery(){
 const opts=[["all","همه","All"],["tools","ابزار و یادگیری","Tools & learning"],["film","فیلم","Film"],["web","وب","Web"]];
 const list=[5,6,2,3,4,1,0].filter(i=>category==="all"||groups[i]===category);
 return '<div class="pills">'+opts.map(([key,fa,en])=>'<button type="button" data-filter="'+key+'" aria-pressed="'+(key===category)+'">'+T(fa,en)+'</button>').join("")+'</div><div id="gallery" class="showcase">'+list.map((id,idx)=>cineCard(id,idx)).join("")+'</div>';
}
function contactPage(){
 const banner=media.brandCover?'<div class="brand-banner"><img src="'+media.brandCover+'" alt="Maria Nova AI"></div>':"";
 const cards='<div class="contact-grid">'
  +'<a class="contact-card" href="https://instagram.com/maria.nova.ai" target="_blank" rel="noopener noreferrer"><span class="contact-kicker">INSTAGRAM</span><h3>'+T("اینستاگرام رسمی","Official Instagram")+'</h3><span class="contact-handle">@maria.nova.ai ↗</span><p>'+T("پشت‌صحنهٔ پروژه‌ها، ریلزهای AI و ارتباط مستقیم.","Behind-the-scenes AI workflows, reels, and direct updates.")+'</p></a>'
  +'<div class="contact-card"><span class="contact-kicker">YOUTUBE</span><h3>'+T("کانال یوتیوب Maria Nova AI","YouTube Channel")+'</h3><span class="contact-handle">'+T("در انتظار ثبت لینک دقیق کانال","Channel link pending confirmation")+'</span><p>'+T("انیمیشن‌ها، آموزش‌های نرم‌افزاری و قسمت‌های موزهٔ ۲۰۵۰.","Animations, tutorials, and AI Museum 2050 episodes.")+'</p></div>'
  +'<div class="contact-card"><span class="contact-kicker">EMAIL</span><h3>'+T("ایمیل رسمی استودیو","Official Studio Email")+'</h3><span class="contact-handle">'+T("در انتظار ثبت ایمیل رسمی شما","Pending your official studio email")+'</span><p>'+T("پیشنهاد: marianova.ai@gmail.com یا hello@marianova.ai پس از ثبت دامنه.","Suggested: marianova.ai@gmail.com or hello@marianova.ai after domain setup.")+'</p></div>'
  +'</div>';
 return banner+'<p>'+esc(copy[lang].contact[1][1])+'</p>'+cards+'<div class="links">'+link("consultation",T("باز کردن فرم درخواست مشاوره ↗","Open project enquiry form ↗"),"primary")+'</div>';
}
function movie(){return '<div class="cinema"><video class="film" controls playsinline preload="none" poster="'+media.poster+'" aria-label="'+esc(select(titles[5]))+'"><source src="'+media.film+'" type="video/mp4"><source src="'+media.fallback+'" type="video/webm"></video></div>'}
function contactChannels(){
 return '<div class="pillars" style="margin:24px 0 28px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))"><a class="approach-card" style="background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:20px 22px;display:flex;flex-direction:column;gap:6px" href="mailto:hello.marianova@gmail.com"><span class="srv-badge" style="align-self:flex-start">EMAIL</span><strong dir="ltr" style="font-size:1.05rem;color:var(--fg)">hello.marianova@gmail.com</strong><span style="font-size:.84rem;color:var(--dim)">'+T("ایمیل رسمی استودیو برای پروژه‌ها و همکاری","Official studio email for enquiries & collaborations")+'</span></a><a class="approach-card" style="background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:20px 22px;display:flex;flex-direction:column;gap:6px" href="https://instagram.com/maria.nova.ai" target="_blank" rel="noopener noreferrer"><span class="srv-badge" style="align-self:flex-start">INSTAGRAM</span><strong dir="ltr" style="font-size:1.05rem;color:var(--fg)">@maria.nova.ai ↗</strong><span style="font-size:.84rem;color:var(--dim)">'+T("صفحهٔ رسمی اینستاگرام Maria Nova AI","Official Maria Nova AI Instagram page")+'</span></a></div>';
}
function form(){
 const svcs=(typeof serviceDetails!=="undefined"&&serviceDetails[lang])||[];
 const svcOpts='<option value="">'+T("انتخاب خدمت (اختیاری)","Select a service (optional)")+'</option>'+svcs.map((s,i)=>'<option value="'+i+'"'+(String(draft.service)===String(i)?' selected':'')+'>'+esc(s.title)+'</option>').join("")+'<option value="other"'+(draft.service==="other"?' selected':'')+'>'+T("مطمئن نیستم / ترکیب چند خدمت","Not sure yet / multiple services")+'</option>';
 const timeOpts=[["",T("انتخاب بازهٔ زمانی (اختیاری)","Select timeline (optional)")],["urgent",T("فوری (کمتر از ۱ ماه)","Urgent (under 1 month)")],["quarter",T("میان‌مدت (۱ تا ۳ ماه)","Medium-term (1–3 months)")],["explore",T("فقط بررسی و برآورد اولیه","Initial exploration & scoping")]].map(([v,lbl])=>'<option value="'+v+'"'+(draft.timeline===v?' selected':'')+'>'+esc(lbl)+'</option>').join("");
 const curLen=Array.from(draft.brief.trim()).length;
 return '<form class="formbox" id="briefForm" novalidate><p>'+T("پیش‌نویس محلی است. اطلاعاتی ارسال نمی‌شود.","This local draft stays on this page. Nothing is sent.")+'</p><label>'+T("خدمت مورد نظر","Service")+'<select id="service">'+svcOpts+'</select></label><label>'+T("بازهٔ زمانی پیشنهادی","Target timeline")+'<select id="timeline">'+timeOpts+'</select></label><label>'+T("نام (اختیاری)","Name (optional)")+'<input id="name" maxlength="100" value="'+esc(draft.name)+'"></label><label>'+T("ایمیل برای پاسخ","Reply email")+'<input id="email" type="email" required dir="ltr" value="'+esc(draft.email)+'"></label><label><span class="field-head"><span>'+T("شرح پروژه (۲۰ تا ۲۰۰۰ نویسه)","Project brief (20–2,000 characters)")+'</span><span class="char-count" id="briefCount">'+curLen+' / 2000</span></span><textarea required id="brief">'+esc(draft.brief)+'</textarea></label><div class="form-actions"><button type="submit" class="primary">'+T("بررسی پیش‌نویس","Check draft")+'</button><button type="button" id="copyBrief" class="secondary" hidden>'+T("کپی خلاصهٔ درخواست","Copy brief summary")+'</button></div><p id="result" role="status"></p></form>';
}
function attachForm(){
 const f=document.querySelector("#briefForm");if(!f)return;
 const countEl=f.querySelector("#briefCount"),copyBtn=f.querySelector("#copyBrief");
 const syncDraft=e=>{
  if(Object.hasOwnProperty.call(draft,e.target.id))draft[e.target.id]=e.target.value;
  if(e.target.hasAttribute("aria-invalid"))e.target.removeAttribute("aria-invalid");
  if(e.target.id==="brief"&&countEl)countEl.textContent=Array.from(e.target.value.trim()).length+" / 2000";
  if(copyBtn)copyBtn.hidden=true;
  document.querySelector("#result").textContent="";
 };
 f.oninput=syncDraft;f.onchange=syncDraft;
 if(copyBtn)copyBtn.onclick=()=>{
  const svcs=(typeof serviceDetails!=="undefined"&&serviceDetails[lang])||[];
  const svcName=draft.service!==""&&svcs[Number(draft.service)]?svcs[Number(draft.service)].title:(draft.service||"-");
  const summary=["Maria Nova AI — Project Brief","Service: "+svcName,"Timeline: "+(draft.timeline||"-"),"Name: "+(draft.name||"-"),"Email: "+draft.email.trim(),"Brief: "+draft.brief.trim()].join("\n");
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(summary).then(()=>{document.getElementById("result").textContent=T("خلاصهٔ درخواست در کلیپ‌بورد کپی شد.","Brief summary copied to clipboard.");}).catch(()=>{});
  }
 };
 f.onsubmit=e=>{
  e.preventDefault();
  const mail=f.querySelector("#email"),b=f.querySelector("#brief"),emailVal=mail.value.trim(),n=Array.from(b.value.trim()).length;
  const emailValid=mail.validity.valid&&/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal);
  const checks=[[mail,!emailValid,T("ایمیل معتبر بنویسید.","Enter a valid email address.")],[b,n<20||n>2000,T("شرح پروژه باید بین ۲۰ تا ۲۰۰۰ نویسه باشد.","Write 20 to 2,000 characters for your brief.")]];
  checks.forEach(([el,invalid])=>{el.setAttribute("aria-invalid",String(invalid));el.setAttribute("aria-describedby","result")});
  const failed=checks.filter(x=>x[1]);
  if(copyBtn)copyBtn.hidden=Boolean(failed.length);
  document.getElementById("result").textContent=failed.length?failed.map(x=>x[2]).join(" "):T("پیش‌نویس آماده است. اطلاعاتی ارسال نشد؛ می‌توانید خلاصه را کپی کنید.","Your draft is ready. No information was sent; you can copy the summary.");
  if(failed.length)failed[0][0].focus();
 };
}
function mountReveals(){
 const els=main.querySelectorAll(".reveal");
 if(!els.length)return;
 if(typeof IntersectionObserver==="undefined"){els.forEach(el=>el.classList.add("in"));return;}
 const io=new IntersectionObserver(entries=>{
  entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target);}});
 },{threshold:0.08});
 els.forEach(el=>io.observe(el));
}
function parseHash(h){
 const parts=String(h||"").split("/");
 const l=parts[1]==="en"?"en":"fa";
 const p=parts[2]&&((Object.prototype.hasOwnProperty.call(copy[l],parts[2]))||/^work-[0-6]$/.test(parts[2]))?parts[2]:"home";
 return [l,p];
}
function navigate(nextLang,nextPage,svc){
 lang=nextLang==="en"?"en":"fa";
 page=nextPage&&((Object.prototype.hasOwnProperty.call(copy[lang],nextPage))||/^work-[0-6]$/.test(nextPage))?nextPage:"home";
 if(svc!==undefined)draft.service=String(svc);
 closeMenu();
 render(true);
 try{if(history&&history.replaceState)history.replaceState(null,"",route(page,lang))}catch{}
 main.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function render(useState){
 const previousVideo=main.querySelector("video");if(previousVideo){previousVideo.pause();previousVideo.removeAttribute("src");previousVideo.innerHTML="";previousVideo.load()}
 stopScene();if(!useState){[lang,page]=parseHash(location.hash);}
 root.lang=lang;root.dir=T("rtl","ltr");bar();
 if(page==="home"){main.innerHTML=home();stopScene=mountSculpture(document.querySelector("#sculpt"),document.querySelector("#angle"))}
 else if(page.startsWith("work-")){
  const i=Number(page.slice(5)),prev=(i+6)%7,next=(i+1)%7;
  const specs='<div class="case-specs"><div class="case-spec"><small>'+T("وضعیت پروژه","Status")+'</small><span>'+esc(select(labels[i]))+'</span></div><div class="case-spec"><small>'+T("دسته‌بندی","Category")+'</small><span>'+esc(groups[i]==="film"?T("فیلم و روایت AI","AI Film & Story"):groups[i]==="web"?T("طراحی وب","Web Design"):T("ابزار و سیستم دیجیتال","Digital Tool & System"))+'</span></div><div class="case-spec"><small>'+T("شناسهٔ اثر","Case ID")+'</small><span dir="ltr">MN-0'+String(i+1)+'</span></div></div>';
  const navBar='<div class="case-nav">'+link("work-"+prev,T("→ اثر قبلی: ","← Previous: ")+select(titles[prev]),"secondary")+link("work-"+next,T("اثر بعدی: ","Next: ")+select(titles[next])+T(" ←"," →"),"secondary")+'</div>';
  main.innerHTML='<article class="inner">'+link("portfolio",T("بازگشت به نمونه‌کارها","Back to portfolio"),"textlink")+'<h1>'+esc(select(titles[i]))+'</h1>'+specs+'<p>'+esc(cases[i][lang==="fa"?1:2])+'</p>'+(i===5?movie():'<div class="caseart">'+art(i)+'</div>')+link("consultation",T("دربارهٔ پروژه‌ای مشابه بنویسید","Discuss a similar project"),"primary")+navBar+'</article>';
 }
 else{const t=copy[lang][page][1].find(l=>l.startsWith("# ")).slice(2);let content;
  switch(page){
   case "portfolio": content='<p>'+esc(copy[lang][page][1][1])+'</p>'+gallery();break;
   case "services":content='<p style="margin-bottom:28px">'+esc(copy[lang][page][1][1])+'</p>'+serviceStage();break;
   case "about":content='<div class="aboutbox"><img class="portrait" src="'+media.portrait+'" alt="'+T("پرترهٔ مریم محمدزاده","Portrait of Maryam Mohammadzadeh")+'"><div class="bodytext">'+body(page)+'</div></div><div class="about-highlights"><div class="about-stat"><b>'+T("پیشینهٔ تخصصی","Domain roots")+'</b><span>'+T("مدیریت کیفیت، صنایع غذایی و طراحی فرایندهای دقیق","Quality management, food industry & structured workflows")+'</span></div><div class="about-stat"><b>'+T("مهندسی و ابزارهای دیجیتال","Digital tools")+'</b><span>'+T("تبدیل نیازهای روزمره به وب‌اپ و سیستم‌های کاربردی","Turning everyday bottlenecks into focused web apps & tools")+'</span></div><div class="about-stat"><b>'+T("روایت تصویری با AI","AI storytelling")+'</b><span>'+T("کارگردانی داستان‌های کوتاه و محتوای خلاقانه با هوش مصنوعی","Directing short visual stories & creative AI animations")+'</span></div></div>';break;
   case "ai-studio":content='<div class="meta-row"><span class="meta-chip">'+T("مجموعه: موزه هوش مصنوعی ۲۰۵۰","Series: AI Museum 2050")+'</span><span class="meta-chip">'+T("قسمت اول · فیلم کوتاه","Episode 01 · Short film")+'</span><span class="meta-chip">'+T("پخش با انتخاب کاربر","User-initiated playback")+'</span></div><div class="screening-grid"><div>'+movie()+'</div><div class="screening-info">'+body(page)+'</div></div>';break;
   case "qms":content=body(page)+'<div class="qms-actions">'+link("consultation",T("درخواست نمونهٔ آزمایشی","Request the trial"),"primary")+link("work-0",T("دربارهٔ این پروژه","About this project"),"secondary")+'</div>';break;
   case "products":content='<a class="qms-banner" href="'+route("qms")+'"><span class="qms-badge">'+T("محصول اصلی","Featured product")+'</span><b>'+T("اپلیکیشن QMS برای صنایع غذایی","QMS app for the food industry")+'</b><span>'+T("ثبت سوابق کیفیت، پیگیری عدم انطباق و آمادگی ممیزی ↗","Quality records, non-conformance tracking and audit readiness ↗")+'</span></a>'+body(page)+'<div class="grid">'+[6,2,3].map(card).join("")+'</div>';break;
   case "consultation":content=form()+body(page);break;
   case "contact":content=contactChannels()+body(page);break;
   case "contact":content=contactPage();break;
   case "contact":content=body(page)+'<div class="contact-grid"><div class="contact-card"><h3>'+T("ثبت شرح پروژه","Project enquiry form")+'</h3><p>'+T("سریع‌ترین راه برای شروع گفت‌وگو دربارهٔ مشاورهٔ AI، وب، نرم‌افزار یا محتوای خلاقانه.","The fastest way to share your workflow, goals, and timeline for a new project.")+'</p>'+link("consultation",T("باز کردن فرم درخواست ↗","Open enquiry form ↗"),"textlink")+'</div><div class="contact-card"><h3>'+T("کانال‌های رسمی استودیو","Official studio channels")+'</h3><p>'+T("نشانی ایمیل رسمی، اینستاگرام و کانال یوتیوب پس از تأیید نهایی مریم در این بخش فعال می‌شوند.","Verified studio email, Instagram, and YouTube links will be activated here upon Maryam’s final approval.")+'</p></div></div>';break;
   case "privacy":content='<div class="privacy-cards"><div class="privacy-card"><h3>'+T("وضعیت نسخهٔ پیش‌نمایش","Local preview mode")+'</h3><p>'+T("در نسخهٔ فعلی، داده‌های فرم فقط در حافظهٔ مرورگر شما برای تست باقی می‌مانند و به هیچ سروری ارسال نمی‌شوند.","In this preview, form entries remain strictly in your local browser memory and are never transmitted.")+'</p></div><div class="privacy-card"><h3>'+T("تعهدات نسخهٔ عملیاتی","Live release commitments")+'</h3><p>'+T("پیش از فعال‌سازی رسمی فرم، مسئول پاسخ‌گویی، مدت نگهداری و مسیر حذف اطلاعات به‌صورت شفاف اعلام می‌شود.","Before live activation, data controller details, retention period, and deletion instructions will be published here.")+'</p></div></div>'+body(page);break;
   default:content=body(page);
  }
  main.innerHTML='<article class="inner"><span class="pagename">'+esc(titleOf(page))+'</span><h1>'+esc(t)+'</h1>'+content+'</article>';
 }
 document.title=(page.startsWith("work-")?select(titles[Number(page.slice(5))]):titleOf(page))+' · Maria Nova AI';
 attachForm();
 mountReveals();
}
main.addEventListener("click",e=>{
 const tab=e.target.closest("[data-srv-tab]");
 if(tab){
  activeService=Number(tab.dataset.srvTab);
  main.querySelectorAll("[data-srv-tab]").forEach(t=>t.setAttribute("aria-selected",String(Number(t.dataset.srvTab)===activeService)));
  const panel=main.querySelector("#srvPanel");
  if(panel)panel.innerHTML=servicePanelHtml(activeService);
  return;
 }
 const b=e.target.closest("[data-filter]");
 if(!b)return;
 category=b.dataset.filter;
 render(true);
 const active=main.querySelector('[data-filter="'+category+'"]');
 if(active)active.focus();
});
document.addEventListener("click",e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
 const a=e.target.closest("a[href]");
 if(!a)return;
 const href=a.getAttribute("href");
 if(href&&href.startsWith("#/")){
  e.preventDefault();
  const [nl,np]=parseHash(href);
  navigate(nl,np,a.dataset.service);
 }
});
window.addEventListener("hashchange",()=>{render(false);main.focus({preventScroll:true});window.scrollTo(0,0)});
render(false);

const basicView=document.getElementById("basic");
if(basicView) basicView.remove();
