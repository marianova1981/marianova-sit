"use strict";
const media={portrait:"assets/maryam.jpeg",poster:"assets/EP01-poster.jpg",fallback:"assets/episode.webm",film:"assets/MariaNovaAI_Museum2050_EP01_TheLastIndependentHuman.mp4",brandLogo:"assets/brand-full-light.png",brandCover:"assets/brand-cover-16x9.jpg",srv:["assets/srv-0.jpg", "assets/srv-1.jpg", "assets/srv-2.jpg", "assets/srv-3.jpg", "assets/srv-4.jpg", "assets/srv-5.jpg"]};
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
 ["پکیج آموزشی · در حال تکمیل","Educational package · In development"]
];
const covers=["QMS","Maria","Aa","Py","MN","EP.01","AI EDU"];
const groups=["tools","web","tools","tools","web","film","tools"];
// Set the public HTTPS address of the learning app when its deployment is ready.
const learningAppUrl = "";
let lang="fa",page="home",category="all",activeService=0,stopScene=()=>{},draft={service:"",timeline:"",name:"",email:"",brief:""};
const main=document.querySelector("main"),root=document.documentElement;
const T=(fa,en)=>lang==="fa"?fa:en;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const route=(p,l=lang)=>"#/"+l+"/"+p;
const titleOf=p=>p==="learning"?T("آموزش‌ها","Learning"):copy[lang][p][0];
const link=(p,label,cls="")=>'<a class="'+cls+'" href="'+route(p)+'">'+esc(label)+'</a>';
const select=(pair)=>pair[lang==="fa"?0:1];

try{
 root.classList.toggle("dark",localStorage.getItem("mn-design-theme")==="dark");
 root.dataset.palette="teal";
}catch{root.dataset.palette="teal";}

function pageLink(p){return '<a '+(p===page?'aria-current="page"':'')+' href="'+route(p)+'">'+esc(titleOf(p))+'</a>'}
function logo(full){
 const style = full ? "logo brand brand-footer" : "logo brand";
 return '<a class="'+style+'" dir="ltr" href="'+route("home")+'" aria-label="Maria Nova AI"><img src="'+media.brandLogo+'" width="440" height="358" alt=""></a>';
}
function closeMenu(){
 const menu=document.querySelector("#menu"),list=document.querySelector("#menulist");
 if(!menu||!list||list.hidden)return false;
 list.hidden=true;menu.setAttribute("aria-expanded","false");return true;
}
function bar(){
 const dark=root.classList.contains("dark");
 document.getElementById("top").innerHTML='<header>'+logo()+'<nav>'+["portfolio","services","products","learning","ai-studio","about"].map(pageLink).join("")+'</nav><div class="tools"><a id="language" lang="'+T("en","fa")+'" href="'+route(page,T("en","fa"))+'">'+T("EN","فا")+'</a><button type="button" id="theme" aria-label="'+T("تغییر حالت روشن و تاریک","Switch light or dark theme")+'" aria-pressed="'+dark+'">'+(dark?'☀':'☾')+'</button><button type="button" id="menu" aria-expanded="false" aria-controls="menulist">'+T("منو","Menu")+'</button></div><div class="menu" id="menulist" hidden>'+[...Object.keys(copy[lang]),"learning"].map(pageLink).join("")+'</div></header>';
 const menu=document.querySelector("#menu"),list=document.querySelector("#menulist");
 menu.onclick=()=>{list.hidden=!list.hidden;menu.setAttribute("aria-expanded",String(!list.hidden))};
 list.onclick=e=>{if(e.target.closest("a"))closeMenu()};
 document.querySelector("#theme").onclick=()=>{root.classList.toggle("dark");try{localStorage.setItem("mn-design-theme",root.classList.contains("dark")?"dark":"light")}catch{}bar();document.querySelector("#theme").focus()};
 document.getElementById("foot").innerHTML=logo(true)+'<nav>'+["products","learning","consultation","contact","privacy"].map(pageLink).join("")+'</nav>';
 document.querySelector("#skip").textContent=T("پرش به محتوا","Skip to content");
}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&closeMenu()){const menu=document.querySelector("#menu");if(menu)menu.focus()}});
document.addEventListener("click",e=>{const list=document.querySelector("#menulist");if(!list||list.hidden)return;if(!e.target.closest("#menulist")&&!e.target.closest("#menu"))closeMenu()});
document.querySelector("#skip").onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()};

function body(key){
 return copy[lang][key][1].filter(l=>l&&!l.startsWith("# ")).map(line=>{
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
 const srvImg=(media.srv&&media.srv[idx])?'<div class="srv-visual"><img src="'+media.srv[idx]+'" alt="'+esc(s.title)+'"><span class="srv-visual-badge">SERVICE / '+String(idx+1).padStart(2,"0")+'</span></div>':"";return srvImg+'<div class="srv-panel-head"><span class="srv-badge">SERVICE / '+String(idx+1).padStart(2,"0")+'</span><a class="textlink" href="'+route("consultation")+'" data-service="'+idx+'">'+T("درخواست مشاوره برای این خدمت ↗","Enquire about this service ↗")+'</a></div><h3>'+esc(s.title)+'</h3><p class="srv-summary">'+esc(s.summary)+'</p><div class="srv-grid"><div class="srv-col"><h4>'+T("زیرگروه‌ها و دامنهٔ خدمت","Sub-services & scope")+'</h4><ul class="srv-list">'+s.subservices.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div><div class="srv-col"><h4>'+T("نحوهٔ اجرا (گام‌به‌گام)","How it works")+'</h4><ol class="srv-list">'+s.steps.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol></div></div><div class="srv-meta"><h4>'+T("خروجی‌های قابل تحویل","Deliverables")+'</h4><div class="srv-chips">'+s.deliverables.map(x=>'<span>'+esc(x)+'</span>').join("")+'</div></div><div class="srv-foot"><span class="srv-ref">'+T("مرجع: ","Reference: ")+'<a href="'+esc(s.refUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(s.refLabel)+' ↗</a></span><a class="primary" style="padding:9px 18px;font-size:.84rem" href="'+route("consultation")+'" data-service="'+idx+'">'+T("شروع این خدمت","Start this service")+'</a></div>';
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
function novaScene() {
 const control = (axis, label) => `<label><span>${label}</span><input type="range" data-angle="${axis}" min="-24" max="24" value="0"></label>`;
 const label = T("ستارهٔ کریستالی نُوا", "Nova crystal star");
 return `<figure class="crystal-stage" id="sculpt">
  <div class="crystal-window">
   <div class="crystal-picture">
    <img class="crystal-light" src="assets/nova-light.jpg" width="760" height="760" draggable="false" alt="${label}">
    <img class="crystal-dark" src="assets/nova-dark.jpg" width="760" height="760" draggable="false" alt="${label}">
    <span class="crystal-spark" aria-hidden="true"></span>
   </div>
  </div>
  <div class="crystal-controls">
   ${control("yaw", T("چپ و راست", "Left / right"))}
   ${control("pitch", T("بالا و پایین", "Up / down"))}
   <button type="button" data-crystal-reset>${T("بازگشت به مرکز", "Recenter")}</button>
  </div>
 </figure>`;
}

function featuredProjects() {
 const slides = [
  {theme:"museum",image:media.poster,title:T("موزهٔ هوش مصنوعی ۲۰۵۰", "AI Museum 2050"),
   label:T("انیمیشن کوتاه", "Animated shorts"),
   intro:T("در سال ۲۰۵۰، ربات‌ها به موزه می‌روند تا رفتار آدم‌ها را تماشا کنند.", "In 2050, robots visit a museum to see how humans used to behave."),
   route:"ai-studio", action:T("تماشای قسمت اول", "Watch episode one")},
  {theme:"quality",image:media.srv[5],title:T("سامانهٔ کیفیت و ایمنی غذا", "Food quality & safety platform"),
   label:T("نرم‌افزار صنایع غذایی", "Food industry software"),
   intro:T("پایش نقاط کنترل، ردیابی تولید و پیگیری اقدامات اصلاحی در یک سامانه.", "Monitor control points, trace production and follow up corrective actions in one platform."),
   route:"work-0", action:T("آشنایی با سامانه", "Explore the platform")},
  {theme:"learning",image:media.srv[0],title:T("پکیج آموزشی هوش مصنوعی", "AI learning package"),
   label:T("آموزش کاربردی · در حال تکمیل", "Practical training · In development"),
   intro:T("آشنایی با ابزارهای هوش مصنوعی، از کاربرد منوها تا ترکیب چند ابزار در یک پروژه.", "Explore AI tools from their menus and core features to combining several tools in one project."),
   route:"work-6", action:T("دیدن نمونهٔ آموزشی", "Try a sample lesson")},
  {theme:"identity",image:"assets/brand-cover-16x9-full.jpg",title:"Maria Nova AI",
   label:T("هویت بصری و طراحی وب", "Visual identity & web design"),
   intro:T("خانهٔ دیجیتال استودیو، از هویت کریستالی نُوا تا نمایش پروژه‌ها و خدمات.", "The studio’s digital home, from Nova’s crystal identity to the way its work and services are presented."),
   route:"work-4", action:T("مشاهدهٔ پروژه", "View the project")},
 ];
 const previousArrow=T("→","←"), nextArrow=T("←","→");
 return `<section class="home-projects home-shell" aria-labelledby="selected-work">
  <div class="home-section-head"><h2 id="selected-work">${T("کارهای منتخب", "Selected work")}</h2>
   ${link("portfolio", T("همهٔ نمونه‌کارها ↗", "All projects ↗"), "textlink")}</div>
  <div class="reel-runway" data-carousel>
   <div class="reel-sticky">
    <div class="reel-viewport" aria-label="${T("نمایش پروژه‌ها", "Selected projects")}" tabindex="0">
     ${slides.map((slide, index) => `<article data-slide class="reel-slide reel-${slide.theme}${index===0?" is-current":""}"${index===0?"":' inert aria-hidden="true"'}>
      <img src="${slide.image}" alt="" loading="${index===0?"eager":"lazy"}" draggable="false">
      <div class="reel-copy"><p>${slide.label}</p><h3>${slide.title}</h3><p>${slide.intro}</p>
       <a class="reel-action" href="${route(slide.route)}">${slide.action} <span aria-hidden="true">↗</span></a></div>
     </article>`).join("")}
    </div>
    <div class="reel-controls">
     <div class="reel-selector">${slides.map((slide,index)=>`<button type="button" data-select-slide="${index}" aria-pressed="${index===0}">${slide.title}</button>`).join("")}</div>
     <div class="reel-arrows">
      <button type="button" data-step="-1" aria-label="${T("اسلاید قبلی", "Previous slide")}">${previousArrow}</button>
      <button type="button" data-step="1" aria-label="${T("اسلاید بعدی", "Next slide")}">${nextArrow}</button>
     </div>
    </div>
   </div>
  </div>
 </section>`;
}

function homeCapabilities() {
 const areas = [
  [T("هوش مصنوعی و اتوماسیون", "AI & automation"), [0, 3]],
  [T("وب و نرم‌افزار", "Web & software"), [1, 2]],
  [T("انیمیشن و روایت تصویری", "Animation & storytelling"), [4]],
 ];
 const entries = indices => indices.map(index => {
  const service = serviceDetails[lang][index];
  return `<li><a href="${route("services")}" data-service="${index}">
   <img src="${media.srv[index]}" width="800" height="450" alt="" loading="lazy">
   <span>${esc(service.title)}</span><span aria-hidden="true">↗</span></a></li>`;
 }).join("");
 return `<section class="home-capabilities home-shell" aria-labelledby="capability-title">
  <div class="home-section-head"><h2 id="capability-title">${T("خدمات", "Services")}</h2>
   ${link("services", T("جزئیات خدمات ↗", "Explore services ↗"), "textlink")}</div>
  <div class="capability-layout">${areas.map(([title, indices]) =>
   `<div class="capability-row"><h3>${title}</h3><ul>${entries(indices)}</ul></div>`).join("")}
   <div class="capability-row industry-row"><h3>${T("صنایع غذایی", "Food industry")}</h3><ul>${entries([5])}</ul></div>
  </div>
 </section>`;
}

function home(){
 return `<section class="hero-cinema home-opening">
  <div class="hero-grid-cinema home-shell">
   <div class="hero-copy">
    <p class="home-studio">Maria Nova AI</p>
    <h1>${T("از اتوماسیون<br>تا انیمیشن", "From automation<br>to animation")}<em>${T("با هوش مصنوعی", "with AI")}</em></h1>
    <p class="lede">${T("مشاورهٔ هوش مصنوعی، طراحی وب و نرم‌افزار و ساخت راهکارهای دیجیتال برای مدیریت کیفیت و ایمنی غذا.", "AI consulting, web and software development, and digital tools for food quality and safety.")}</p>
    <div class="links">${link("portfolio", T("دیدن پروژه‌ها", "See the work"), "primary")}
     <a class="secondary" href="mailto:hello.marianova@gmail.com">${T("درخواست همکاری", "Start a project")}</a></div>
   </div>
   ${novaScene()}
  </div>
 </section>
 ${featuredProjects()}
 ${homeCapabilities()}
 <section class="home-profile home-shell reveal" aria-labelledby="home-profile-title">
  <img src="${media.portrait}" alt="${T("پرترهٔ مریم محمدزاده", "Portrait of Maryam Mohammadzadeh")}" loading="lazy">
  <div><h2 id="home-profile-title">${T("مریم محمدزاده", "Maryam Mohammadzadeh")}</h2>
   <p>${T("سابقهٔ من در مدیریت کیفیت و صنایع غذایی، نقطهٔ شروع کارم در ساخت ابزارهای دیجیتال برای کسب‌وکارهاست.", "My background in quality management and the food industry shapes the digital tools I build for businesses.")}</p>
   <div class="links">${link("about", T("دربارهٔ مریم ↗", "About Maryam ↗"), "textlink")}
    <a href="mailto:hello.marianova@gmail.com" class="primary">${T("گفت‌وگو دربارهٔ پروژه", "Talk about a project")}</a></div>
  </div>
 </section>`;
}
function gallery(){
 const opts=[["all","همه","All"],["tools","ابزار و یادگیری","Tools & learning"],["film","فیلم","Film"],["web","وب","Web"]];
 const list=[5,6,2,3,4,1,0].filter(i=>category==="all"||groups[i]===category);
 return '<div class="pills">'+opts.map(([key,fa,en])=>'<button type="button" data-filter="'+key+'" aria-pressed="'+(key===category)+'">'+T(fa,en)+'</button>').join("")+'</div><div id="gallery" class="showcase">'+list.map((id,idx)=>cineCard(id,idx)).join("")+'</div>';
}
function movie(){return '<div class="cinema"><video class="film" controls playsinline preload="none" poster="'+media.poster+'" aria-label="'+esc(select(titles[5]))+'"><source src="'+media.film+'" type="video/mp4"><source src="'+media.fallback+'" type="video/webm"></video></div>'}
function contactChannels() {
 const handle = "@maria_nova_ai";
 const email = "hello.marianova@gmail.com";
 const channels = [
  ["EMAIL", email, "mailto:" + email, T("ایمیل رسمی استودیو برای پروژه‌ها و همکاری", "Official studio email for enquiries & collaborations")],
  ["INSTAGRAM", handle, "https://www.instagram.com/maria_nova_ai/", T("صفحهٔ رسمی اینستاگرام Maria Nova AI", "Official Maria Nova AI Instagram page")],
  ["YOUTUBE", handle, "https://www.youtube.com/@maria_nova_ai", T("کانال رسمی یوتیوب Maria Nova AI", "Official Maria Nova AI YouTube channel")],
 ];
 return '<div class="contact-grid">' + channels.map(([platform, label, href, description]) =>
  '<a class="contact-card" href="' + href + '"' + (platform === "EMAIL" ? '' : ' target="_blank" rel="noopener noreferrer"')
  + '><span class="contact-kicker">' + platform + '</span>'
  + '<strong class="contact-handle" dir="ltr">' + label + '</strong>'
  + '<p>' + description + '</p></a>'
 ).join("") + '</div>';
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
function isPage(language,slug){
 return slug==="learning"||Object.prototype.hasOwnProperty.call(copy[language],slug)||/^work-[0-6]$/.test(slug);
}
function parseHash(h){
 const parts=String(h||"").split("/");
 const l=parts[1]==="en"?"en":"fa";
 const p=parts[2]&&isPage(l,parts[2])?parts[2]:"home";
 return [l,p];
}
function navigate(nextLang,nextPage,svc){
 lang=nextLang==="en"?"en":"fa";
 page=nextPage&&isPage(lang,nextPage)?nextPage:"home";
 if(svc!==undefined){
  if(page==="services" && /^[0-5]$/.test(svc)) activeService=Number(svc);
  if(page==="consultation") draft.service=String(svc);
 }
 closeMenu();
 render(true);
 try{if(history&&history.replaceState)history.replaceState(null,"",route(page,lang))}catch{}
 main.focus({preventScroll:true});
 window.scrollTo(0,0);
}
function learningIndex(){
 return `<article class="inner">
  <h1>${T("آموزش‌ها","Learning")}</h1>
  <div class="grid">
   ${card(6)}
   ${card(3)}
  </div>
 </article>`;
}
function learningPage(){
 const appReady = /^https:\/\//i.test(learningAppUrl);
 const appAction = appReady
   ? '<a class="secondary" href="'+esc(learningAppUrl)+'">'+T("ورود به اپ آموزشی","Open the learning app")+'</a>'
   : '<p class="learning-status">'+T("نسخهٔ کامل اپ آموزشی در حال آماده‌سازی است.","The full learning app is in development.")+'</p>';
 return `<article class="inner learning-page">
  ${link("learning",T("بازگشت به آموزش‌ها","Back to learning"),"textlink")}
  <section class="learning-hero">
   <div class="learning-intro">
    <h1>${T("پکیج آموزش کاربردی هوش مصنوعی","Practical AI training")}</h1>
    <p>${T("برای یک کار واقعی ابزار مناسب را انتخاب کن، با یک ورودی نمونه امتحانش کن و نتیجه را بسنج.","Choose a tool for a real task, try it on a sample input and check the result.")}</p>
    <div class="learning-actions">
     <button type="button" class="primary" id="start-learning">${T("شروع تمرین رایگان","Start a free exercise")}</button>
     ${appAction}
    </div>
   </div>
   <img src="assets/srv-0.jpg" alt="" width="1100" height="720">
  </section>
  <section class="learning-exercise" id="learning-exercise" aria-labelledby="learning-exercise-title" tabindex="-1">
   <h2 id="learning-exercise-title">${T("تمرین رایگان تحلیل فروش","Free exercise: Analyse sales")}</h2>
   <p>${T("با یک فایل CSV ساختگی، جمع فروش هر محصول را حساب کن و جواب را با پاسخ معیار مقایسه کن.","Use a fictional CSV to calculate revenue by product, then check your results against the answer key.")}</p>
   <div class="learning-actions">
    <a class="secondary" href="assets/ai-sales-practice.csv" download="ai-sales-practice.csv">${T("دانلود فایل تمرین (CSV)","Download the sample CSV")}</a>
    <a class="secondary" href="assets/ai-sales-practice.pdf" download="ai-sales-practice.pdf">${T("دانلود راهنمای تمرین (PDF)","Download the exercise guide (PDF)")}</a>
   </div>
   <details>
    <summary>${T("پرامپت آماده","Ready-to-use prompt")}</summary>
    <p id="learning-prompt">${T("فایل CSV پیوست را بررسی کن. برای هر ردیف تعداد را در قیمت واحد ضرب کن. درآمد را به تفکیک محصول و برای کل سفارش‌ها گزارش کن. محصول با بیشترین درآمد را نام ببر و محاسبه‌ات را نشان بده. قیمت‌ها را با واحد پول فرضی گزارش کن.","Read the attached CSV. Multiply quantity by unit price for each row. Report revenue by product and total revenue. Identify the highest-revenue product and show the calculation. Treat prices as fictional currency units.")}</p>
    <button type="button" class="secondary" id="copy-learning">${T("کپی پرامپت","Copy prompt")}</button>
    <span class="learning-status" id="learning-copy-status" role="status"></span>
   </details>
   <details>
    <summary>${T("پاسخ معیار","Answer key")}</summary>
    <p>${T("کیک ۳۴۰ واحد، کوکی ۴۰۰ واحد و نان ۲۰۰ واحد فروش داشته‌اند. جمع فروش ۹۴۰ واحد است و کوکی بیشترین فروش را از نظر مبلغ داشته است.","Cake: 340 units, Cookie: 400 units, Bread: 200 units. Total revenue is 940 units. Cookie has the highest revenue.")}</p>
   </details>
   <p class="learning-status">${T("فایل و پاسخ روی همین صفحه‌اند. برای اجرای پرامپت در ابزار دلخواهت باید به همان ابزار دسترسی داشته باشی.","The file and answer key are on this page. To run the prompt, you need access to your chosen AI tool.")}</p>
  </section>
 </article>`;
}
function mountLearningPage(){
 const exercise=main.querySelector("#learning-exercise");
 main.querySelector("#start-learning").onclick=()=>{exercise.focus({preventScroll:true});exercise.scrollIntoView({block:"start"});};
 main.querySelector("#copy-learning").onclick=async()=>{
  const prompt=main.querySelector("#learning-prompt");
  const status=main.querySelector("#learning-copy-status");
  try {
   await navigator.clipboard.writeText(prompt.textContent);
   status.textContent=T("پرامپت کپی شد.","Prompt copied.");
  } catch {
   const range=document.createRange();
   range.selectNodeContents(prompt);
   const selection=window.getSelection();
   selection.removeAllRanges();
   selection.addRange(range);
   status.textContent=T("متن را انتخاب کردم. حالا آن را کپی کن.","The text is selected. Copy it on your device.");
  }
 };
}
function render(useState){
 const previousVideo=main.querySelector("video");if(previousVideo){previousVideo.pause();previousVideo.removeAttribute("src");previousVideo.innerHTML="";previousVideo.load()}
 stopScene();if(!useState){[lang,page]=parseHash(location.hash);}
 root.lang=lang;root.dir=T("rtl","ltr");bar();
 if(page==="home"){
  main.innerHTML=home();
  const stopCrystal=mountSculpture(main.querySelector("#sculpt"));
  const stopReel=mountReel(main.querySelector("[data-carousel]"));
  stopScene=()=>{stopCrystal();stopReel()};
 }
 else if(page==="learning"){main.innerHTML=learningIndex();}
 else if(page==="work-6"){main.innerHTML=learningPage();mountLearningPage();}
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
   case "products":content=body(page)+'<div class="grid">'+[0,6,2,3].map(card).join("")+'</div>';break;
   case "consultation":content=form()+body(page);break;
   case "contact":content=contactChannels()+body(page);break;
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
