import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";
import sample from "./sample-menu.js";

const $ = (selector) => document.querySelector(selector);
const grid = $("#menu-grid"), status = $("#status"), filters = $("#filters"), search = $("#search");
const currency = new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" });
const categories = ["All Items", "Burgers", "Chicken", "Sides", "Shakes"];
let menu = [], category = "All Items", bag = {};
try { bag = JSON.parse(localStorage.getItem("stackHouseBag") || "{}"); if (!bag || typeof bag !== "object" || Array.isArray(bag)) bag = {}; } catch { bag = {}; }

function asItems(raw) {
  if (!raw || typeof raw !== "object") return [];
  const records = Array.isArray(raw) ? raw.map((x,i) => [String(i),x]) : Object.entries(raw);
  return records.filter(([,v]) => v && typeof v === "object" && !Array.isArray(v)).map(([id, v]) => ({
    id: String(id), name: String(v.name || "Untitled item").slice(0,90),
    description: typeof v.description === "string" ? v.description.slice(0,300) : "Freshly made to order.",
    category: typeof v.category === "string" ? v.category.trim() : "Other",
    price: Number.isFinite(Number(v.price)) && Number(v.price) >= 0 ? Number(v.price) : null,
    image: typeof v.image === "string" && /^https:\/\//i.test(v.image) ? v.image : "",
    badge: typeof v.badge === "string" ? v.badge.slice(0,28) : "",
    available: v.available !== false
  })).filter(item => item.available);
}
function node(tag, className, text) { const el = document.createElement(tag); if(className) el.className=className; if(text!==undefined) el.textContent=text; return el; }
function makeFilters() {
  filters.replaceChildren();
  const options = [...new Set([...categories, ...menu.map(m=>m.category).filter(c=>!categories.includes(c))])];
  options.forEach(c=>{const b=node("button", "filter"+(category===c?" active":""),c); b.type="button";b.setAttribute("aria-pressed",String(category===c));b.addEventListener("click",()=>{category=c;makeFilters();render();});filters.append(b);});
}
function render() {
  const term=search.value.trim().toLowerCase();
  const visible=menu.filter(m=>(category==="All Items"||m.category===category)&&(`${m.name} ${m.description} ${m.category}`.toLowerCase().includes(term)));
  $("#item-count").textContent=`${visible.length} ${visible.length===1?"item":"items"}`;
  grid.replaceChildren();
  if(!visible.length){status.textContent=menu.length?"No menu items match your search. Try another category or keyword.":"No menu items are available right now.";return;}
  status.textContent="";
  visible.forEach(m=>{
    const card=node("article","card");const art=node("div","card-image");
    if(m.image){const img=node("img");img.src=m.image;img.alt=m.name;img.loading="lazy";img.addEventListener("error",()=>{img.remove();art.setAttribute("aria-label",m.name+" image unavailable");});art.append(img);}
    if(m.badge)art.append(node("span","badge",m.badge.toUpperCase()));
    const body=node("div","card-body"), title=node("div","card-title-line"), h=node("h3",null,m.name);
    title.append(h,node("span","price",m.price===null?"Ask in store":currency.format(m.price)));
    const p=node("p",null,m.description),btn=node("button","add-btn");btn.type="button";btn.disabled=m.price===null;btn.append(node("span",null,m.price===null?"Unavailable":"Add to bag"),node("span",null,"＋"));
    btn.addEventListener("click",()=>{bag[m.id]=(Number(bag[m.id])||0)+1;saveBag();btn.firstChild.textContent="Added!";setTimeout(()=>{if(btn.isConnected)btn.firstChild.textContent="Add to bag";},1100);});
    body.append(title,p,btn);card.append(art,body);grid.append(card);
  });
}
function saveBag(){try{localStorage.setItem("stackHouseBag",JSON.stringify(bag));}catch{}renderBag();}
function renderBag(){
  for(const id of Object.keys(bag)){if(!menu.some(m=>m.id===id)||!Number.isFinite(Number(bag[id]))||Number(bag[id])<=0)delete bag[id];}
  const count=Object.values(bag).reduce((a,n)=>a+Number(n),0);$("#bag-count").textContent=count;
  const box=$("#bag-items");box.replaceChildren();let total=0;
  if(!count)box.append(node("p",null,"Your bag is empty. Pick something delicious from the menu!"));
  menu.filter(m=>bag[m.id]&&m.price!==null).forEach(m=>{
    const qty=Math.min(99,Math.floor(Number(bag[m.id])));bag[m.id]=qty;total+=m.price*qty;
    const row=node("div","bag-item"),info=node("div"),heading=node("strong",null,m.name),detail=node("small",null,`${currency.format(m.price)} each`),controls=node("div","qty");
    const minus=node("button",null,"−"),num=node("span",null,String(qty)),plus=node("button",null,"+");minus.setAttribute("aria-label","Remove one "+m.name);plus.setAttribute("aria-label","Add one "+m.name);
    minus.addEventListener("click",()=>{bag[m.id]--;if(!bag[m.id])delete bag[m.id];saveBag();});plus.addEventListener("click",()=>{bag[m.id]=Math.min(99,qty+1);saveBag();});
    controls.append(minus,num,plus);info.append(heading,detail,controls);row.append(info,node("strong",null,currency.format(m.price*qty)));box.append(row);
  });$("#subtotal").textContent=currency.format(total);
}
function showBag(open){$("#bag-panel").hidden=!open;$("#bag-overlay").hidden=!open;document.body.style.overflow=open?"hidden":"";if(open)$("#close-bag").focus();else $("#open-bag").focus();}
$("#open-bag").addEventListener("click",()=>showBag(true));$("#close-bag").addEventListener("click",()=>showBag(false));$("#bag-overlay").addEventListener("click",()=>showBag(false));$("#clear-bag").addEventListener("click",()=>{bag={};saveBag();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("#bag-panel").hidden)showBag(false);});
search.addEventListener("input",render);
function load(raw){menu=asItems(raw);makeFilters();render();renderBag();}
if(!firebaseConfig.apiKey || firebaseConfig.apiKey.includes("PASTE_")){
  load(sample.menu);status.textContent="Preview mode: showing sample content. Add your Firebase settings to connect live data.";
  // Rendering below doesn't overwrite the preview notice until next search/filter.
} else {
  try {const db=getDatabase(initializeApp(firebaseConfig));onValue(ref(db,"menu"),snapshot=>load(snapshot.val()),error=>{status.textContent="Could not load the live menu. Check Firebase configuration and database read permissions.";grid.replaceChildren();$("#item-count").textContent="";console.error(error);});}
  catch(error){status.textContent="Firebase configuration error. Check firebase-config.js.";console.error(error);}
}
