// رحال: السكربت الكامل (محاكاة تعليمية بدون خادم). البيانات تحفظ في متصفح المستخدم فقط.
const TRIPS=[
{id:1,name:'العلا: رحلة التراث والصخور',cat:'تراث',price:1200,days:3,city:'العلا',desc:'مدائن صالح وجبل الفيل وجولة بين الواحات.'},
{id:2,name:'الغوص في أملج',cat:'بحر',price:950,days:2,city:'أملج',desc:'غوص وسنوركلنج مع مدرب معتمد ومعدات كاملة.'},
{id:3,name:'جبال السودة، أبها',cat:'جبال',price:800,days:2,city:'أبها',desc:'تلفريك وإطلالات الضباب وجلسات المرتفعات.'},
{id:4,name:'مغامرة كثبان الربع الخالي',cat:'مغامرات',price:1500,days:3,city:'الشرقية',desc:'تخييم وسفاري ونجوم الصحراء مع مرشد محلي.'},
{id:5,name:'الدرعية التاريخية للعائلات',cat:'عائلية',price:450,days:1,city:'الرياض',desc:'حي الطريف وجولة مناسبة للأطفال ووجبة تراثية.'},
{id:6,name:'جزر فرسان',cat:'بحر',price:1000,days:3,city:'جازان',desc:'رحلة بحرية للجزر وبيوت فرسان القديمة.'}];
const VAT=0.15, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const fmt=n=>n.toLocaleString('ar-SA',{maximumFractionDigits:2});
// القائمة
$('.menu-toggle')?.addEventListener('click',()=>$('.nav-links').classList.toggle('open'));
// عرض الرحلات + التصنيف + البحث
let cat='all',q='';
function renderTrips(){const g=$('#tripGrid');if(!g)return;const lim=+g.dataset.limit||99;
 const list=TRIPS.filter(t=>(cat==='all'||t.cat===cat)&&(t.name+t.city+t.desc).includes(q)).slice(0,lim);
 g.innerHTML=list.length?list.map(t=>`<article class="trip-card"><div class="img"><img src="images/${t.id}.jpg" alt="${t.name}" onerror="this.remove()"></div><div class="body"><h3>${t.name}</h3><p class="muted">${t.city} · ${t.days} أيام · ${t.cat}</p><p>${t.desc}</p><p class="price">${fmt(t.price)} ر.س <span class="muted">للشخص (قبل الضريبة)</span></p><button class="btn" data-add="${t.id}">أضف للسلة</button></div></article>`).join(''):'<p>ما لقينا رحلات مطابقة. جرب كلمة ثانية أو اختر "الكل".</p>';}
 $$('.chip').forEach(c=>c.addEventListener('click',()=>{$$('.chip').forEach(x=>x.classList.remove('active'));c.classList.add('active');cat=c.dataset.cat;renderTrips()}));
$('#searchForm')?.addEventListener('submit',e=>{e.preventDefault();q=$('#searchBox').value.trim();renderTrips();$('#trips')?.scrollIntoView({behavior:'smooth'})});
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const cart=store.get('cart',[]);const it=cart.find(i=>i.id==b.dataset.add);it?it.n++:cart.push({id:+b.dataset.add,n:1,date:''});store.set('cart',cart);badge();b.textContent='تمت الإضافة ✓'});
function badge(){const n=store.get('cart',[]).reduce((a,i)=>a+i.n,0);$$('.cart-count').forEach(x=>x.textContent=n)}
// السلة والدفع (محاكاة)
function renderCart(){const box=$('#cartBox');if(!box)return;const cart=store.get('cart',[]);
 if(!cart.length){box.innerHTML='<p>سلتك فاضية. <a href="trips.html"><u>تصفح الرحلات</u></a></p>';$('#checkout')?.style.setProperty('display','none');return}
 box.innerHTML=cart.map((i,k)=>{const t=TRIPS.find(x=>x.id==i.id);return `<div class="cart-row"><strong>${t.name}</strong><input type="date" value="${i.date}" data-d="${k}" aria-label="تاريخ الرحلة"><input type="number" min="1" max="20" value="${i.n}" data-n="${k}" aria-label="عدد الأشخاص"><button class="btn ghost" style="color:var(--deep);border-color:var(--deep)" data-rm="${k}">حذف</button></div>`}).join('');
 const sub=cart.reduce((a,i)=>a+i.n*TRIPS.find(x=>x.id==i.id).price,0);
 $('#totals').innerHTML=`المجموع قبل الضريبة: ${fmt(sub)} ر.س<br>ضريبة القيمة المضافة (15%): ${fmt(sub*VAT)} ر.س<br><strong>الإجمالي: ${fmt(sub*(1+VAT))} ر.س</strong>`}
document.addEventListener('input',e=>{const c=store.get('cart',[]);if(e.target.dataset.d!==undefined){c[e.target.dataset.d].date=e.target.value}else if(e.target.dataset.n!==undefined){c[e.target.dataset.n].n=Math.max(1,+e.target.value||1);store.set('cart',c);renderCart();badge();return}store.set('cart',c)});
document.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(!r)return;const c=store.get('cart',[]);c.splice(r.dataset.rm,1);store.set('cart',c);renderCart();badge()});
$('#checkout')?.addEventListener('submit',e=>{e.preventDefault();const m=$('#payMsg'),c=store.get('cart',[]);
 const fail=t=>{m.textContent=t;m.className='msg err';m.style.display='block'};
 if(!store.get('user',null))return fail('سجل دخولك أو أنشئ حساباً أولاً لإتمام الحجز.');
 if(c.some(i=>!i.date||new Date(i.date)<new Date(new Date().toDateString())))return fail('اختر تاريخاً صحيحاً (اليوم أو بعده) لكل رحلة.');
 if(!$('#agree').checked)return fail('يجب الموافقة على الشروط وسياسة الاسترجاع والخصوصية.');
 const no='RH-'+Math.floor(100000+Math.random()*900000);store.set('cart',[]);badge();
 $('#cartSection').innerHTML=`<div class="card"><h2>تم تأكيد حجزك (محاكاة)</h2><p>رقم الحجز: <strong>${no}</strong></p><p>طريقة الدفع: ${$('input[name=pay]:checked').value}. هذا الموقع تعليمي ولم يتم خصم أي مبلغ ولا حفظ أي بيانات بطاقة.</p><a class="btn" href="index.html">العودة للرئيسية</a></div>`});
// الحساب (محاكاة: لا تخزن كلمة المرور؛ في النظام الحقيقي تشفر في الخادم)
const modal=$('#authModal');
$$('[data-auth]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();const u=store.get('user',null);if(u&&b.dataset.auth==='login'){return}modal.classList.add('open');tab(b.dataset.auth)}));
function tab(t){$('#regOnly').style.display=t==='register'?'block':'none';$('#authTitle').textContent=t==='register'?'إنشاء حساب':'تسجيل الدخول';modal.dataset.mode=t}
$('#closeAuth')?.addEventListener('click',()=>modal.classList.remove('open'));
$('#authForm')?.addEventListener('submit',e=>{e.preventDefault();const m=$('#authMsg'),em=$('#email').value.trim(),pw=$('#pw').value;
 if(pw.length<8){m.textContent='كلمة المرور لازم تكون 8 خانات على الأقل.';m.className='msg err';m.style.display='block';return}
 const name=modal.dataset.mode==='register'?$('#uname').value.trim()||'عميل رحال':(store.get('user',{}).name||em.split('@')[0]);
 store.set('user',{name,email:em});m.textContent='أهلاً '+name+'، تم تسجيل دخولك.';m.className='msg';m.style.display='block';setTimeout(()=>{modal.classList.remove('open');userUI()},900)});
function userUI(){const u=store.get('user',null),l=$('[data-auth=login]');if(u&&l){l.textContent='مرحباً '+u.name;}}
// التقييمات
$('#reviewForm')?.addEventListener('submit',e=>{e.preventDefault();const n=$('#rname').value.trim()||'زائر',t=$('#rtext').value.trim(),s=+$('#rstars').value;if(!t)return;
 $('#reviews').insertAdjacentHTML('afterbegin',`<div class="card"><div class="stars">${'★'.repeat(s)+'☆'.repeat(5-s)}</div><p></p><p class="muted"></p></div>`);const c=$('#reviews').firstElementChild;c.children[1].textContent=t;c.children[2].textContent='— '+n;e.target.reset()});
// المساعد الذكي (قائم على قواعد؛ يمكن ربطه لاحقاً بنموذج ذكاء اصطناعي)
const BOT=[[/سعر|كم|تكلف|ميزاني/,'أسعارنا تبدأ من 450 ر.س للشخص (الدرعية) وتصل إلى 1500 ر.س (الربع الخالي)، وتضاف ضريبة القيمة المضافة 15% وتظهر قبل التأكيد.'],
[/عائل|اطفال|أطفال/,'للعائلات أنصح برحلة الدرعية التاريخية (يوم واحد) أو جبال السودة في أبها.'],[/بحر|غوص|شاطئ/,'للبحر عندنا الغوص في أملج وجزر فرسان.'],[/علا|تراث|تاريخ/,'رحلة العلا (3 أيام) هي الأفضل للتراث: مدائن صالح وجبل الفيل.'],
[/مغامر|صحراء|تخييم/,'مغامرة الربع الخالي فيها تخييم وسفاري مع مرشد محلي.'],[/استرجاع|الغاء|إلغاء|استبدال/,'تقدر تلغي أو تطلب استرداد حسب سياسة الاسترجاع في صفحة السياسات. راجعها قبل الدفع.'],
[/دفع|مدى|ابل|apple|stc|بطاق/,'نقبل (في المحاكاة) مدى وApple Pay وSTC Pay والبطاقات الائتمانية. الدفع الحقيقي يتم عبر بوابة دفع مرخصة من ساما.'],
[/خصوصي|بيانات|امان|أمان/,'نحمي بياناتك وفق نظام حماية البيانات الشخصية. التفاصيل في صفحة السياسات.'],[/تواصل|شكوى|رقم|جوال/,'تواصل معنا من صفحة "تواصل معنا"، وعندنا إجراء واضح لمعالجة الشكاوى في صفحة السياسات.']];
$('#botFab')?.addEventListener('click',()=>$('#bot').classList.toggle('open'));
function say(t,c){const l=$('#botLog');const d=document.createElement('div');d.className='m '+c;d.textContent=t;l.appendChild(d);l.scrollTop=l.scrollHeight}
$('#botForm')?.addEventListener('submit',e=>{e.preventDefault();const i=$('#botIn'),t=i.value.trim();if(!t)return;say(t,'u');i.value='';
 const r=BOT.find(x=>x[0].test(t));setTimeout(()=>say(r?r[1]:'ما فهمت سؤالك. جرب تسأل عن الأسعار أو نوع الرحلة أو الدفع أو الاسترجاع.','b'),400)});
say('هلا! أنا مساعد رحال. اسألني عن الرحلات أو الأسعار أو الدفع.','b');
renderTrips();renderCart();badge();userUI();
