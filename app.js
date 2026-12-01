(function(){
const P=window.PLACES,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const CATCOL={history:"#b5651d",hidden:"#6a4c93",fun:"#0a9396",food:"#c2410c"};
const CATICO={history:"\u{1F3DB}",hidden:"\u2728",fun:"\u26F5",food:"\u{1F37D}"};
const GRAD={history:["#7a4a1a","#d99a4e"],hidden:["#3d2b66","#8a6fc0"],fun:["#005f73","#2bb0b8"],food:["#9a3412","#f59e0b"]};
const st={cat:"all",area:"all",budget:0,rating:0,fav:false,q:"",nav:"home",view:"grid",near:null,plan:null,lang:"en"};
let favs=[];try{favs=JSON.parse(localStorage.getItem("alexFavs")||"[]")}catch(e){}
try{const l=localStorage.getItem("alexLang");if(l==="ar"||l==="en")st.lang=l}catch(e){}
const saveFavs=()=>{try{localStorage.setItem("alexFavs",JSON.stringify(favs))}catch(e){}};
const t=k=>(I18N[st.lang][k]!==undefined?I18N[st.lang][k]:I18N.en[k]||k);
const ar=()=>st.lang==="ar";
const pv=(p,k)=>(ar()&&AR[p.id]&&AR[p.id][k]!==undefined)?AR[p.id][k]:p[k];
const catN=c=>ar()?AR_CATS[c]:(CATS.find(x=>x[0]===c)||[])[1];
const _unused='<span class="area"><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z" fill="#ee6c4d"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=n=>String(n);
const stars=r=>{const f=Math.round(r);return '<span class="stars" aria-label="'+r+' / 5">'+"\u2605".repeat(f)+"<i>"+"\u2605".repeat(5-f)+"</i><b>"+r.toFixed(1)+"</b></span>"};
const price=n=>'<span class="price"><b>'+"$".repeat(n)+"</b><span>"+"$".repeat(3-n)+"</span></span>";
function km(a,b){const R=6371,d=Math.PI/180,dl=(b.lat-a.lat)*d,dn=(b.lng-a.lng)*d;const x=Math.sin(dl/2)**2+Math.cos(a.lat*d)*Math.cos(b.lat*d)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))}
const has=p=>p.lat!=null&&p.lng!=null;
const dist=p=>(st.near&&has(p))?km(st.near,p):null;
const kmTxt=d=>d.toFixed(d<10?1:0)+" "+(ar()?"كم":"km");
function media(p){
  const g=GRAD[p.cat];
  const fb='<div class="ph" style="background:linear-gradient(135deg,'+g[0]+','+g[1]+')"><svg class="pat" viewBox="0 0 60 60" preserveAspectRatio="xMidYMid slice"><defs><pattern id="w'+p.id+Math.random().toString(36).slice(2,6)+'" width="30" height="12" patternUnits="userSpaceOnUse"><path d="M0 6q7.5-8 15 0t15 0" fill="none" stroke="#fff" stroke-width="1.5"/></pattern></defs><rect width="100%" height="100%" fill="#ffffff10"/></svg><div class="ico">'+CATICO[p.cat]+'</div><span>'+esc(catN(p.cat))+'</span></div>';
  if(!p.imgs.length)return fb;
  return '<img src="assets/img/p/'+p.imgs[0]+'" alt="'+esc(pv(p,"name"))+'" loading="lazy" onerror="this.outerHTML=this.dataset.fb" data-fb="'+esc(fb)+'">';
}
function filtered(){
  const q=st.q.trim().toLowerCase();
  let l=P.filter(p=>{
    if(st.cat!=="all"&&p.cat!==st.cat)return false;
    if(st.nav!=="home"&&p.cat!==st.nav)return false;
    if(st.fav&&!favs.includes(p.id))return false;
    if(q&&!(p.name+" "+catN(p.cat)+" "+p.short+" "+(AR[p.id]?AR[p.id].name+" "+AR[p.id].short:"")).toLowerCase().includes(q))return false;
    return true;
  });
  if(st.near)l=l.slice().sort((a,b)=>(has(a)?dist(a):1e9)-(has(b)?dist(b):1e9));
  return l;
}
function card(p,i){
  const on=favs.includes(p.id),d=dist(p);
  return '<article class="card" style="animation-delay:'+Math.min(i,10)*45+'ms"><div class="thumb">'+media(p)+'<span class="badge">'+esc(catN(p.cat))+'</span>'+
  (d!==null?'<span class="dist">'+kmTxt(d)+'</span>':'')+
  '<button class="heart'+(on?' on':'')+'" data-fav="'+p.id+'" aria-label="'+esc(pv(p,"name"))+'" aria-pressed="'+on+'">'+(on?"\u2665":"\u2661")+'</button></div>'+
  '<div class="c-body"><h3>'+esc(pv(p,"name"))+'</h3><p>'+esc(pv(p,"short"))+'</p><p class="c-hours">\u{1F552} '+esc(pv(p,"hours"))+'</p>'+
  '<div class="c-actions"><button class="btn btn-blue" data-open="'+p.id+'">'+t("view_details")+'</button><button class="btn btn-ghost" data-fav="'+p.id+'" aria-pressed="'+on+'">'+(on?"\u2665 "+t("saved"):"\u2661 "+t("save"))+'</button></div>'+
  '<div class="c-tools"><a class="tool wa" href="'+waUrl(p)+'" target="_blank" rel="noopener" aria-label="'+t("share_wa")+'">'+WA+' '+t("share_wa")+'</a><button class="tool cmp'+(cmp.includes(p.id)?' on':'')+'" data-cmp="'+p.id+'" aria-pressed="'+cmp.includes(p.id)+'">\u21C4 '+(cmp.includes(p.id)?t("compare_added"):t("compare"))+'</button></div></div></article>';
}
let cmp=[];
const WA='<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.4 14.2c-.2.6-1.300 1.200-1.800 1.200-.5.100-1 .2-3.300-.7-2.800-1.200-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.400 0 .5l-.4.600-.3.300c-.1.100-.3.300-.1.600.2.300.7 1.200 1.500 1.900 1 .9 1.900 1.200 2.200 1.300.3.100.4.100.6-.1l.8-1c.2-.3.400-.2.600-.1l2 1c.3.100.5.200.5.300.1.200.1.800-.1 1.300z"/></svg>';
function waUrl(p){
  const txt=t("share_text")+" "+pv(p,"name")+"\n"+p.maps;
  return "https://wa.me/?text="+encodeURIComponent(txt);
}
let map,layer,userMarker;
function render(){
  const list=filtered();
  $("#grid").innerHTML=list.map(card).join("");
  $("#empty").hidden=list.length>0;
  $("#resultLine").textContent=list.length+" "+(list.length===1?t("found1"):t("foundN"))+(st.near?" · "+t("sorted_dist"):"");
  $("#favCount").textContent=favs.length;
  $("#nearBtn").setAttribute("aria-pressed",!!st.near);$("#nearBtn").textContent=t(st.near?"nearest_on":"nearest");
  $("#nearBtn").classList.toggle("on",!!st.near);
  const showGrid=st.view==="grid";
  $("#grid").hidden=!showGrid||!list.length;
  $("#empty").hidden=list.length>0||!showGrid;
  $("#mapWrap").hidden=showGrid;
  renderPlan();renderCmpBar();
  $("#mapNote").hidden=showGrid;
  if(!showGrid){const n=list.filter(p=>!has(p)).length;$("#mapNote").textContent=n?t("map_note").replace("{n}",n):"";drawMap(list)}
}
function drawMap(list){
  if(typeof L==="undefined"){$("#map").innerHTML='<p style="padding:30px">Map library not loaded.</p>';return}
  if(!map){
    map=L.map("map",{scrollWheelZoom:false}).setView([31.22,29.93],11);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Tiles &copy; Esri"}).addTo(map);
    layer=L.layerGroup().addTo(map);
    map.on("click",()=>map.scrollWheelZoom.enable());
  }
  layer.clearLayers();
  const pts=[];
  const planned=st.plan?st.plan.map(id=>P.find(p=>p.id===id)).filter(has):null;
  (planned||list.filter(has)).forEach((p,i)=>{
    const inner=planned?'<i class="n">'+(i+1)+'</i>':'<i>'+CATICO[p.cat]+'</i>';
    const ic=L.divIcon({className:"",html:'<div class="pin'+(planned?" num":"")+'" style="background:'+(planned?"#ee6c4d":CATCOL[p.cat])+'">'+inner+'</div>',iconSize:[30,30],iconAnchor:[15,30],popupAnchor:[0,-28]});
    const m=L.marker([p.lat,p.lng],{icon:ic,title:pv(p,"name"),alt:pv(p,"name")}).addTo(layer);
    const d=dist(p);
    m.bindPopup('<div class="pop-card" dir="'+(ar()?"rtl":"ltr")+'">'+(p.imgs.length?'<img src="assets/img/p/'+p.imgs[0]+'" alt="">':"")+'<b>'+esc(pv(p,"name"))+'</b><small>'+esc(catN(p.cat))+(d!==null?" \u00b7 "+kmTxt(d):"")+'</small><button data-open="'+p.id+'">'+t("view_details")+'</button></div>');
    pts.push([p.lat,p.lng]);
  });
  if(planned&&planned.length>1)L.polyline(planned.map(p=>[p.lat,p.lng]),{color:"#ee6c4d",weight:4,dashArray:"8 8",opacity:.9}).addTo(layer);
  if(userMarker){map.removeLayer(userMarker);userMarker=null}
  if(st.near){userMarker=L.circleMarker([st.near.lat,st.near.lng],{radius:9,color:"#fff",weight:3,fillColor:"#1a73e8",fillOpacity:1}).addTo(map).bindTooltip(t("you_are_here"));pts.push([st.near.lat,st.near.lng])}
  setTimeout(()=>{map.invalidateSize();if(pts.length>1)map.fitBounds(pts,{padding:[40,40],maxZoom:13});else if(pts.length)map.setView(pts[0],14)},60);
}
function toast(m,long){const e=$("#toast");e.textContent=m;e.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("show"),long?4500:1800)}
function toggleFav(id){
  const p=P.find(x=>x.id===id),i=favs.indexOf(id);
  if(i>-1){favs.splice(i,1);toast(t("toast_removed"))}else{favs.push(id);toast("\u2665 "+t("toast_added")+pv(p,"name"))}
  saveFavs();render();if(!$("#modal").hidden)modalFav(id);
}
function modalFav(id){const on=favs.includes(id);const b=$("#mFav");b.className="btn btn-fav"+(on?" on":"");b.textContent=on?"\u2665 "+t("saved"):"\u2661 "+t("save_fav");b.dataset.fav=id}
let lastFocus,openId=null;
function fillModal(p){
  $("#mImg").innerHTML='<div class="m-main">'+media(p)+'</div>'+(p.imgs.length>1?'<div class="thumbs">'+p.imgs.map((f,k)=>'<button class="th'+(k?'':' on')+'" data-th="'+f+'" aria-label="Photo '+(k+1)+'"><img src="assets/img/p/'+f+'" alt=""></button>').join("")+'</div>':'');
  $("#mBadge").textContent=catN(p.cat);$("#mTitle").textContent=pv(p,"name");
  const d=dist(p);
  $("#mMeta").innerHTML=(d!==null?'<span class="dist-inline">'+kmTxt(d)+'</span>':'');
  $("#mOverview").textContent=pv(p,"short");
  $("#mMap").href=p.maps;
  $("#mMap").textContent=t("open_maps");
  $("#mHours").textContent=pv(p,"hours");
  modalFav(p.id);
  $("#mShare").href=waUrl(p);$("#mShare").innerHTML=WA+" "+t("share_wa");
  $("#mCmp").dataset.cmp=p.id;$("#mCmp").textContent="\u21C4 "+t(cmp.includes(p.id)?"compare_added":"compare");
}
function openModal(id){
  const p=P.find(x=>x.id===id);if(!p)return;
  lastFocus=document.activeElement;openId=id;fillModal(p);
  $("#modal").hidden=false;document.body.classList.add("lock");$("#modal .sheet").scrollTop=0;$("#modal .x").focus();
}
function closeModal(){$("#modal").hidden=true;openId=null;document.body.classList.remove("lock");if(lastFocus)lastFocus.focus()}
// ---------- team ----------
const L2=o=>o[st.lang];
function ava(m,cls){
  const ini=(m.name.en.split(" ")[0][0]||"?");
  return '<div class="av2 '+cls+'" data-ini="'+esc(ini)+'"><span>'+esc(ini)+'</span><img src="assets/img/team/'+m.photo+'" alt="'+esc(L2(m.name))+'" onerror="this.remove()"></div>';
}
function renderTeam(){
  const ld=TEAM_LEADER;
  $("#teamName").innerHTML=esc(L2(TEAM_NAME))+" <small>"+esc(L2(TEAM_NAME_NOTE))+"</small>";
  $("#teamBox").innerHTML='<h3>'+t("about_team")+'</h3>'+
   '<div class="leader" id="leaderCard"><svg class="crown" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M3 18l-1-11 5 4 5-8 5 8 5-4-1 11z" fill="#e9c46a" stroke="#b8860b" stroke-width="1"/></svg>'+ava(ld,"big")+'<div><b>'+esc(L2(ld.name))+'</b><span class="lrole">'+esc(L2(ld.role))+'</span><small>'+esc(L2(ld.joke))+'</small></div></div>'+
   '<p class="hint">'+t("about_hint")+'</p>'+
   '<figure class="grp"><img src="assets/img/team/team.jpg" alt="" onerror="this.parentNode.remove()"><figcaption>'+t("about_photo")+'</figcaption></figure>'+
   '<h4 class="people">'+t("about_people")+'</h4><div class="crew">'+TEAM.map(m=>'<div class="mate">'+ava(m,"")+'<div><b>'+esc(L2(m.name))+'</b><span>'+esc(L2(m.role))+'</span><small>'+esc(L2(m.joke))+'</small></div></div>').join("")+'</div>'+
   '<p class="uni">'+t("about_uni")+'</p>';
  $("#leaderCard").onclick=()=>{$("#leaderCard").classList.remove("salute");void $("#leaderCard").offsetWidth;$("#leaderCard").classList.add("salute");toast(t("about_salute"))};
}
// ---------- team (names only) ----------
const TEAM_NAMES=[["Farida Medhat","فريدة مدحت"],["Hana Emad","هنا عماد"],["Fady Sameh","فادي سامح"],["Omar Ahmed Mohamed","عمر أحمد محمد"],["Omar Abdelaziz","عمر عبد العزيز"],["Aya Mohamed","آية محمد"],["Jana Ahmed","جنى أحمد"],["El Qassem Abdelmohsen","القاسم عبد المحسن"],["Moataz Adel","معتز عادل"],["Mostafa Hassan","مصطفى حسن"]];
const ini=n=>n.split(" ").slice(0,2).map(w=>w[0]).join("").toUpperCase();
function renderTeamNames(){
  const ln=ar()?"عمر أحمد حافظ":"Omar Ahmed Hafez";
  $("#teamLeader").innerHTML='<div class="person lead"><div class="av">'+(ar()?"ع":"OH")+'</div><strong>'+esc(ln)+'</strong><span>'+t("team_leader")+'</span></div>';
  $("#teamGrid").innerHTML=TEAM_NAMES.map(m=>'<div class="person"><div class="av">'+(ar()?esc(m[1][0]):esc(ini(m[0])))+'</div><strong>'+esc(ar()?m[1]:m[0])+'</strong><span>'+t("team_member")+'</span></div>').join("");
}
// ---------- language ----------
function buildStatic(){
  $("#pills").innerHTML=CATS.map(c=>'<button class="pill'+(c[0]===st.cat?" on":"")+'" role="tab" aria-selected="'+(c[0]===st.cat)+'" data-cat="'+c[0]+'">'+esc(catN(c[0]))+'</button>').join("");
}
function applyLang(){
  const h=document.documentElement;h.lang=st.lang;h.dir=ar()?"rtl":"ltr";
  document.title=ar()?"يلا أليكس | اكتشف الإسكندرية، مصر":"Yalla Alex | Explore Alexandria, Egypt";
  $$("[data-i18n]").forEach(e=>e.textContent=t(e.dataset.i18n));
  $$("[data-i18n-ph]").forEach(e=>e.placeholder=t(e.dataset.i18nPh));
  buildStatic();renderTeamNames();
  try{localStorage.setItem("alexLang",st.lang)}catch(e){}
  if(!$("#modal").hidden&&openId)fillModal(P.find(x=>x.id===openId));
  if(!$("#planModal").hidden)buildPlanModal();if(!$("#cmpModal").hidden)openCmp();
  render();
}
$("#langBtn").onclick=()=>{st.lang=ar()?"en":"ar";applyLang()};
function setPill(){$$(".pill").forEach(b=>{const on=b.dataset.cat===st.cat;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)})}
function setNav(n){
  st.nav=n;st.cat="all";setPill();
  $$("#nav a").forEach(a=>a.classList.toggle("active",a.dataset.nav===n));
  $("#nav").classList.remove("open");$("#burger").setAttribute("aria-expanded","false");
}
function resetAll(){Object.assign(st,{cat:"all",fav:false,q:"",nav:"home",near:null,plan:null});$("#q").value="";$("#favOnly").setAttribute("aria-pressed","false");buildStatic();setNav("home");render()}
document.addEventListener("click",e=>{
  const t2=e.target.closest("[data-cat],[data-open],[data-fav],[data-close],[data-closeplan],[data-closecmp],[data-cmp],[data-nav],[data-th]");
  if(!t2){if(!e.target.closest(".search"))hideSugg();return}
  if(t2.dataset.th){const im=$("#mImg .m-main img");if(im)im.src="assets/img/p/"+t2.dataset.th;$$("#mImg .th").forEach(b=>b.classList.toggle("on",b===t2));return}
  if(t2.dataset.cat){st.cat=t2.dataset.cat;st.nav="home";$$("#nav a").forEach(a=>a.classList.toggle("active",a.dataset.nav==="home"));setPill();render()}
  else if(t2.dataset.open){if(!$("#planModal").hidden)closePlanModal();if(!$("#cmpModal").hidden)closeCmp();openModal(t2.dataset.open)}
  else if(t2.dataset.fav)toggleFav(t2.dataset.fav);
  else if(t2.hasAttribute("data-close"))closeModal();
  else if(t2.hasAttribute("data-closeplan"))closePlanModal();
  else if(t2.hasAttribute("data-closecmp"))closeCmp();
  else if(t2.dataset.cmp)toggleCmp(t2.dataset.cmp);
  else if(t2.dataset.nav){
    if(t2.dataset.nav==="about"){$("#nav").classList.remove("open");$$("#nav a").forEach(a=>a.classList.toggle("active",a.dataset.nav==="about"));return}
    if(t2.dataset.nav==="home"){e.preventDefault();resetAll();window.scrollTo({top:0,behavior:"smooth"});return}
    setNav(t2.dataset.nav);render();
  }
});
$("#favOnly").onclick=e=>{st.fav=!st.fav;e.currentTarget.setAttribute("aria-pressed",st.fav);render()};
$("#reset").onclick=$("#reset2").onclick=resetAll;
function setView(v){st.view=v==="map"?"map":"grid";$$("#viewToggle button").forEach(b=>{const on=b.dataset.view===st.view;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});render()}
$("#viewToggle").addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(b)setView(b.dataset.view)});

$("#burger").onclick=()=>{const o=$("#nav").classList.toggle("open");$("#burger").setAttribute("aria-expanded",o)};
document.addEventListener("keydown",e=>{if(e.key==="Escape"){if(!$("#modal").hidden)closeModal();if(!$("#planModal").hidden)closePlanModal();if(!$("#cmpModal").hidden)closeCmp();hideSugg()}});
// ---------- compare (2 places side by side) ----------
function toggleCmp(id){
  const i=cmp.indexOf(id);
  if(i>-1)cmp.splice(i,1);
  else if(cmp.length>=2){toast(t("compare_max"),true);return}
  else cmp.push(id);
  if(cmp.length===1&&i===-1)toast(t("compare_pick"));
  render();if(!$("#modal").hidden&&openId)fillModal(P.find(x=>x.id===openId));
}
function renderCmpBar(){
  const bar=$("#cmpBar");
  if(!cmp.length){bar.hidden=true;return}
  bar.hidden=false;
  $("#cmpItems").innerHTML=cmp.map(id=>{const p=P.find(x=>x.id===id);return '<span class="cmp-chip">'+esc(pv(p,"name"))+' <button data-cmp="'+id+'" aria-label="'+t("remove")+'">\u00d7</button></span>'}).join("");
  $("#cmpGo").textContent=t("compare_now");$("#cmpGo").disabled=cmp.length<2;
  $("#cmpClear").textContent=t("compare_clear");
}
function openCmp(){
  if(cmp.length<2)return;
  const [a,b]=cmp.map(id=>P.find(x=>x.id===id));
  const rows=[
   [t("compare_c1"),catN(a.cat),catN(b.cat)],
   [t("compare_c6"),esc(pv(a,"hours")),esc(pv(b,"hours"))],
   [t("compare_c2"),a.imgs.length,b.imgs.length],
   [t("compare_c3"),has(a)?t("yes"):t("no"),has(b)?t("yes"):t("no")]
  ];
  const cell=(v,w)=>'<td'+(w?' class="win"':'')+'>'+v+(w?' <em>'+t("compare_better")+'</em>':'')+'</td>';
  $("#cTitle").textContent=t("compare_title");
  $("#cmpTable").innerHTML='<table class="cmp-table"><thead><tr><th></th>'+[a,b].map(p=>'<th><div class="cmp-img">'+media(p)+'</div><span>'+esc(pv(p,"name"))+'</span><button class="link" data-open="'+p.id+'">'+t("view_details")+'</button></th>').join("")+'</tr></thead><tbody>'+
   rows.map(r=>{const w=[0,0];return '<tr><th scope="row">'+esc(r[0])+'</th>'+cell(r[1],w[0])+cell(r[2],w[1])+'</tr>'}).join("")+'</tbody></table>';
  $("#cmpModal").hidden=false;document.body.classList.add("lock");
}
function closeCmp(){$("#cmpModal").hidden=true;document.body.classList.remove("lock")}
$("#cmpGo").onclick=openCmp;
$("#cmpClear").onclick=()=>{cmp=[];render()};
// ---------- nearest ----------
$("#nearBtn").onclick=()=>{
  if(st.near){st.near=null;render();return}
  if(!navigator.geolocation){toast(t("geo_unsupported"),true);return}
  toast(t("geo_loading"));
  navigator.geolocation.getCurrentPosition(pos=>{
    st.near={lat:pos.coords.latitude,lng:pos.coords.longitude};render();toast(t("geo_ok"));
    if(st.view==="grid")$("#explore").scrollIntoView({behavior:"smooth"});
  },()=>{st.near=null;render();toast(t("geo_denied"),true)},{enableHighAccuracy:false,timeout:9000,maximumAge:60000});
};
// ---------- day plan ----------
let picks=[];
function buildPlanModal(){
  const fl=favs.map(id=>P.find(p=>p.id===id)).filter(Boolean);
  $("#pTitle").textContent=t("plan_title");
  $("#pMsg").textContent="";
  if(fl.length<3){
    $("#pSub").textContent=t("plan_need");$("#pList").innerHTML="";$("#pBuild").hidden=true;$("#pCancel").textContent=t("plan_cancel");
    $("#pList").innerHTML='<button class="btn btn-gold" id="pBrowse">'+t("plan_browse")+'</button>';
    $("#pBrowse").onclick=()=>{closePlanModal();$("#explore").scrollIntoView({behavior:"smooth"})};
    return;
  }
  picks=picks.filter(id=>favs.includes(id));
  if(!picks.length)picks=fl.slice(0,4).map(p=>p.id);
  $("#pSub").textContent=t("plan_sub");$("#pBuild").hidden=false;
  $("#pList").innerHTML=fl.map(p=>'<label class="pitem"><input type="checkbox" value="'+p.id+'"'+(picks.includes(p.id)?" checked":"")+'><span class="pn">'+esc(pv(p,"name"))+'</span><small>'+esc(catN(p.cat))+'</small></label>').join("");
  $$("#pList input").forEach(i=>i.onchange=()=>{
    if(i.checked){if(picks.length>=4){i.checked=false;$("#pMsg").textContent=t("plan_max");return}picks.push(i.value)}
    else picks=picks.filter(x=>x!==i.value);
    $("#pMsg").textContent="";$("#pBuild").textContent=t("plan_build")+" ("+picks.length+")";
  });
  $("#pBuild").textContent=t("plan_build")+" ("+picks.length+")";
}
function openPlanModal(){lastFocus=document.activeElement;buildPlanModal();$("#planModal").hidden=false;document.body.classList.add("lock")}
function closePlanModal(){$("#planModal").hidden=true;document.body.classList.remove("lock")}
$("#planBtn").onclick=openPlanModal;
$("#pBuild").onclick=()=>{
  if(picks.length<3){$("#pMsg").textContent=t("plan_min");return}
  const pl=picks.map(id=>P.find(p=>p.id===id));
  const loc=pl.filter(has),rest0=pl.filter(p=>!has(p));
  const order=[];
  if(loc.length){
    let cur=st.near?loc.reduce((a,b)=>km(st.near,a)<=km(st.near,b)?a:b):loc.reduce((a,b)=>a.lng<=b.lng?a:b);
    order.push(cur);const rest=loc.filter(p=>p!==cur);
    while(rest.length){let bi=0,bd=1e9;rest.forEach((p,i)=>{const d=km(cur,p);if(d<bd){bd=d;bi=i}});cur=rest.splice(bi,1)[0];order.push(cur)}
  }
  rest0.forEach(p=>order.push(p));
  st.plan=order.map(p=>p.id);
  closePlanModal();setView("grid");$("#explore").scrollIntoView({behavior:"smooth"});toast(t("plan_built"));
};
function renderPlan(){
  const el=$("#planPanel");
  if(!st.plan){el.hidden=true;el.innerHTML="";return}
  const ps=st.plan.map(id=>P.find(p=>p.id===id));
  let tot=0;const legs=ps.map((p,i)=>{if(!i||!has(p)||!has(ps[i-1]))return null;const d=km(ps[i-1],p);tot+=d;return d});
  const nm=p=>encodeURIComponent(p.q);
  const g="https://www.google.com/maps/dir/?api=1&origin="+nm(ps[0])+"&destination="+nm(ps[ps.length-1])+(ps.length>2?"&waypoints="+ps.slice(1,-1).map(nm).join("%7C"):"");
  el.innerHTML='<div class="pp-head"><h3>'+t("plan_route")+'</h3><span>'+t("plan_total")+" "+kmTxt(tot)+'</span></div><ol class="pp-list">'+
   ps.map((p,i)=>'<li><span class="pp-n">'+(i+1)+'</span><button class="pp-name" data-open="'+p.id+'">'+esc(pv(p,"name"))+'</button><small>'+esc(catN(p.cat))+(legs[i]!==null?" \u00b7 +"+kmTxt(legs[i]):"")+'</small></li>').join("")+
   '</ol><p class="pp-note">'+t("plan_note")+" "+t(st.near?"plan_start_you":"plan_start_west")+'</p><div class="pp-actions"><a class="btn btn-blue" href="'+g+'" target="_blank" rel="noopener">'+t("plan_gmaps")+'</a><button class="btn btn-ghost" id="ppClear">'+t("plan_clear")+'</button></div>';
  el.hidden=false;
  $("#ppClear").onclick=()=>{st.plan=null;render()};
}
// ---------- autocomplete ----------
let sel=-1,items=[];
function hideSugg(){$("#sugg").hidden=true;sel=-1}
function hl(s,q){const i=s.toLowerCase().indexOf(q);return i<0?esc(s):esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length))}
$("#q").addEventListener("input",e=>{
  const q=e.target.value.trim().toLowerCase();st.q=e.target.value;render();
  if(!q){hideSugg();return}
  items=P.filter(p=>(p.name+" "+catN(p.cat)+" "+(AR[p.id]?AR[p.id].name:"")).toLowerCase().includes(q)).slice(0,6);
  const u=$("#sugg");
  u.innerHTML=items.length?items.map(p=>'<li role="option" data-id="'+p.id+'">'+CATICO[p.cat]+' <span>'+hl(pv(p,"name"),q)+'</span><small>'+esc(catN(p.cat))+'</small></li>').join(""):'<li>'+t("no_match")+'</li>';
  u.hidden=false;sel=-1;
});
$("#sugg").addEventListener("mousedown",e=>{const li=e.target.closest("li[data-id]");if(li){e.preventDefault();pick(li.dataset.id)}});
function pick(id){hideSugg();$("#q").value="";st.q="";render();openModal(id)}
$("#q").addEventListener("keydown",e=>{
  const lis=$$("#sugg li[data-id]");if(!lis.length)return;
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+lis.length)%lis.length;lis.forEach((l,i)=>l.classList.toggle("sel",i===sel))}
  else if(e.key==="Enter"){e.preventDefault();pick((lis[sel>=0?sel:0]).dataset.id)}
});
$("#statCount").textContent=P.length;$("#statPhotos").textContent=P.reduce((n,p)=>n+p.imgs.length,0);
applyLang();
window.__alex={st};
})();
