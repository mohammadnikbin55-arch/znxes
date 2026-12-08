/* ---------- داده محصولات ---------- */
const PRODUCTS=[
  {id:1,name:"هدفون بی‌سیم",cat:"صوتی",e:"🎧",price:890000,old:1190000},
  {id:2,name:"ایرپاد بلوتوثی",cat:"صوتی",e:"🎵",price:650000,old:790000},
  {id:3,name:"ساعت هوشمند",cat:"پوشیدنی",e:"⌚",price:1450000,old:1800000},
  {id:4,name:"مچ‌بند سلامت",cat:"پوشیدنی",e:"📿",price:520000,old:650000},
  {id:5,name:"پاوربانک ۲۰ هزار",cat:"لوازم جانبی",e:"🔋",price:480000,old:590000},
  {id:6,name:"شارژر سریع ۶۵ وات",cat:"لوازم جانبی",e:"🔌",price:320000,old:400000},
  {id:7,name:"اسپیکر قابل حمل",cat:"صوتی",e:"🔊",price:740000,old:920000},
  {id:8,name:"هولدر موبایل ماشین",cat:"لوازم جانبی",e:"📱",price:150000,old:210000}
];

const fa=n=>Number(n).toLocaleString("fa-IR");
const $=id=>document.getElementById(id);
let cart={},cat="همه",term="";
try{cart=JSON.parse(localStorage.getItem("cart")||"{}")||{}}catch(e){cart={}}
function save(){try{localStorage.setItem("cart",JSON.stringify(cart))}catch(e){}}

/* ---------- رندر ---------- */
function renderCats(){
  const list=["همه",...new Set(PRODUCTS.map(p=>p.cat))];
  $("cats").innerHTML=list.map(c=>`<button class="cat${c===cat?" on":""}" data-c="${c}">${c}</button>`).join("");
}

function renderGrid(){
  setTimeout(reveal,0);
  const list=PRODUCTS.filter(p=>(cat==="همه"||p.cat===cat)&&p.name.includes(term));
  $("grid").innerHTML=list.length?list.map(p=>`
    <div class="card"><div class="pic">${p.e}</div><div class="info">
      <h3>${p.name}</h3>
      <div class="old">${fa(p.old)} تومان</div>
      <div class="price">${fa(p.price)} تومان</div>
      <button class="add" data-id="${p.id}">افزودن به سبد</button>
    </div></div>`).join("")
  :'<div class="empty">محصولی پیدا نشد.</div>';
}

function renderCart(){
  const ids=Object.keys(cart).filter(k=>cart[k]>0);
  let sum=0,count=0;
  $("items").innerHTML=ids.length?ids.map(id=>{
    const p=PRODUCTS.find(x=>x.id==id);
    sum+=p.price*cart[id];count+=cart[id];
    return `<div class="row"><span class="e">${p.e}</span>
      <div class="n">${p.name}<br><span class="price">${fa(p.price*cart[id])} تومان</span></div>
      <div class="q"><button data-m="${id}">−</button><span>${fa(cart[id])}</span><button data-p="${id}">+</button></div></div>`;
  }).join(""):'<div class="empty">سبد خرید خالی است.</div>';
  $("sum").textContent=fa(sum)+" تومان";
  $("cnt").textContent=fa(count);
}

function toggle(on){
  $("drawer").classList.toggle("on",on);
  $("shade").classList.toggle("on",on);
}
function toast(t){
  const el=$("toast");el.textContent=t;el.classList.add("on");
  setTimeout(()=>el.classList.remove("on"),1400);
}

/* ---------- رویدادها ---------- */
$("cats").onclick=e=>{const c=e.target.dataset.c;if(c){cat=c;renderCats();renderGrid()}};
$("q").oninput=e=>{term=e.target.value.trim();renderGrid()};
$("grid").onclick=e=>{
  const id=e.target.dataset.id;
  if(id){cart[id]=(cart[id]||0)+1;save();renderCart();toast("به سبد اضافه شد")}
};
$("items").onclick=e=>{
  const p=e.target.dataset.p,m=e.target.dataset.m;
  if(p)cart[p]++;
  if(m){cart[m]--;if(cart[m]<=0)delete cart[m]}
  if(p||m){save();renderCart()}
};
$("open").onclick=()=>toggle(true);
$("close").onclick=$("shade").onclick=()=>toggle(false);
$("buy").onclick=()=>{
  if(!Object.keys(cart).length){toast("سبد خرید خالی است");return}
  cart={};save();renderCart();toggle(false);toast("سفارش شما ثبت شد ✓");
};

/* ---------- ورود کارت‌ها از کنار هنگام اسکرول ---------- */
const io="IntersectionObserver" in window
  ?new IntersectionObserver(es=>{es.forEach(en=>{
      if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}
    })},{threshold:.1})
  :null;
function reveal(){
  document.querySelectorAll(".card:not(.in)").forEach((c,i)=>{
    c.style.transitionDelay=(i%4)*90+"ms";
    io?io.observe(c):c.classList.add("in");
  });
}

/* ---------- موج پس‌زمینه ---------- */
const WAVE="M0 100Q100 40 200 100T400 100T600 100T800 100T1000 100T1200 100T1400 100T1600 100V200H0Z";
const cfg=[["#0f2b7a",.35,"100%"],["#0c2266",.5,"72%"],["#081a4d",.75,"46%"]];
$("waves").innerHTML=cfg.map(c=>
  `<svg viewBox="0 0 1600 200" preserveAspectRatio="none" style="height:${c[2]}"><path d="${WAVE}" fill="${c[0]}" fill-opacity="${c[1]}"/></svg>`
).join("");

const L=[...document.querySelectorAll(".waves svg")],sp=[.35,.6,.9],off=[0,0,0];
let lastY=window.scrollY;
const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function draw(){
  L.forEach((s,i)=>{
    const per=s.clientWidth/4;
    s.style.transform=`translateX(${-(((off[i]%per)+per)%per)}px)`;
  });
}
addEventListener("scroll",()=>{
  const y=window.scrollY,d=y-lastY;lastY=y;
  off.forEach((_,i)=>off[i]+=d*(i+1)*.8);
  draw();
},{passive:true});
(function loop(){
  if(still)return;
  off.forEach((_,i)=>off[i]+=sp[i]*.5);
  draw();
  requestAnimationFrame(loop);
})();

/* ---------- نوار متحرک ---------- */
const tk=["🚚 ارسال سریع","🔒 پرداخت امن","↩️ بازگشت کالا","⭐ ضمانت اصالت","🎁 تخفیف ویژه"];
$("tk").innerHTML=[...tk,...tk,...tk,...tk,...tk,...tk].map(x=>`<span>${x}</span>`).join("");

/* ---------- شروع ---------- */
renderCats();renderGrid();renderCart();draw();