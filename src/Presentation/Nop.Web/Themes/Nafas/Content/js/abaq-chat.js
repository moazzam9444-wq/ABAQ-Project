(() => {
  const root = document.querySelector('.abaq-chat');
  if (!root) return;
  const find = s => root.querySelector(s);
  const launch = find('.abaq-launch'), hello = find('.abaq-hello'), panel = find('section');
  const log = find('[role=log]'), form = find('form'), input = find('input[name=query]');
  const arabic = root.dataset.ar === 'yes';
  try {
    if (!document.documentElement.classList.contains('html-login-page') && !sessionStorage.getItem('abaq-welcome')) {
      hello.hidden = false;
      sessionStorage.setItem('abaq-welcome','1');
      setTimeout(() => hello.hidden = true, 8500);
    }
  } catch {}
  let trigger = launch;
  const options = document.querySelectorAll('.atelier-options button');
  let suggested = '';
  for (const choice of options) choice.onclick = () => {
    for (const item of options) item.setAttribute('aria-pressed', String(item === choice));
  };
  document.querySelector('.guide-chat')?.addEventListener('click', () => {
    const selected = document.querySelector('.atelier-options [aria-pressed=true]');
    if (selected && (!input.value.trim() || input.value === suggested)) {
      suggested = selected.dataset.prompt;
      input.value = suggested;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    toggle(true);
  });
  function toggle(open) {
    if (open) trigger = document.activeElement?.matches('.guide-chat') ? document.activeElement : launch;
    hello.hidden = true;
    panel.hidden = !open;
    find(".scent-shade").hidden = !open;
    document.body.classList.toggle("scent-open",open);
    document.querySelector(".master-wrapper-page").inert = open;
    launch.setAttribute('aria-expanded',String(open));
    (open ? input : trigger).focus();
  }
  launch.onclick = () => toggle(panel.hidden);
  hello.onclick = e => e.target.closest('button') ? hello.hidden = true : toggle(true);
  for (const b of root.querySelectorAll('.chat-heading button,.scent-shade')) b.onclick = () => toggle(false);
  const initial = [...log.children];
  find(".chat-heading button:last-child").onclick = () => {
    toggle(false);
    log.replaceChildren(...initial);
    latest=[];
    preferences={}; excluded=[]; activeRequest?.abort();
    input.value="";
    activeRequest?.abort();
  };
  panel.onkeydown = e => {
    if (e.key === 'Escape') {toggle(false);return;}
    if (e.key !== 'Tab') return;
    const tabs = [...panel.querySelectorAll('button:not(:disabled),a[href],input:not([type=hidden])')].filter(el=>el.offsetWidth);
    const last = tabs.at(-1);
    if (e.shiftKey && e.target===tabs[0]) {e.preventDefault();last.focus();}
    else if (!e.shiftKey && e.target===last) {e.preventDefault();tabs[0].focus();}
  };
  const phrases = JSON.parse(root.dataset.phrases || '{}');
  const local = (a,b) => phrases[b] ?? (arabic ? a : b);
  const node = (parent,tag,text,cls) => {
    const el = document.createElement(tag);
    if (text) el.textContent=text;
    if (cls) el.className=cls;
    parent.append(el);
    return el;
  };
  function send(text) {
    if (busy) return;
    input.value=text;
    form.requestSubmit();
  }
  function choices(options) {
    const row=node(log,'div','','scent-options');
    for (const [label,action] of options) node(row,'button',label).onclick=action;
    log.scrollTop=log.scrollHeight;
  }
  let latest=[], activeRequest;
  let preferences = {}, excluded = [];

  async function compare(items) {
    if(!items.length){
      bubble(local('اطلب ترشيحات أولًا، ثم اضغط مقارنة العطور.','Request recommendations first, then select Compare.'));
      families();return;
    }
    const norm=s=>s.normalize('NFKC').trim().toLowerCase();
    const records=items.map(p=>{
      const d=p.scent;
      return {...p,notes:d?.Notes||[],labels:(arabic?d?.NotesAr:d?.Notes)||[],family:d?.Family};
    });
    const familiesMap={
      'woody-perfumes':local('خشبية','Woody'),'floral-perfumes':local('زهرية','Floral'),
      'fresh-perfumes':local('منعشة','Fresh'),'amber-perfumes':local('شرقية وعنبرية','Amber & oriental')
    };
    const absent=local('غير متوفر في بيانات المتجر','Not listed in our catalog');
    const lowest=Math.min(...records.map(p=>Number.parseFloat(p.price)));
    const section=node(log,'div','','scent-comparison');
    section.setAttribute('role','region');
    section.setAttribute('aria-label',local('مقارنة العطور','Fragrance comparison'));
    node(section,'h3',local('قارن واختَر عطرك','Compare your fragrances'));
    node(section,'div',local('مقارنة العطور المعروضة حاليًا. الأسعار بالدينار الأردني.','Comparing the currently displayed fragrances. Prices are in JOD.'),'compare-intro');
    const viewport=node(section,'div','','compare-scroll');
    viewport.tabIndex=0;viewport.setAttribute('role','region');
    viewport.setAttribute('aria-label',local('جدول المقارنة، مرّر أفقياً لعرض كل العطور','Comparison table. Scroll horizontally to view all fragrances.'));
    const table=node(viewport,'table');
    table.style.setProperty('--compare-count',records.length);
    node(table,'caption',local('السعر والنوتات والفروقات بين العطور','Prices, notes and differences'));
    const tr=node(node(table,'thead'),'tr');
    node(tr,'th',local('التفاصيل','Details')).scope='col';
    records.forEach((p,i)=>{
      const th=node(tr,'th');th.scope='col';
      const badge=node(th,'small',Number.parseFloat(p.price)===lowest?local('الأقل سعرًا بين هذه الخيارات','Lowest price in this selection'):(i===0?local('الأقرب لوصفك ضمن هذه المجموعة','Closest to your description in this selection'):''),'compare-badge');
      const a=node(th,'a');a.href=p.url;
      const img=node(a,'img');img.src=p.image;img.alt='';img.loading='lazy';
      node(a,'span',p.name,'compare-name').dir='auto';
    });
    const body=node(table,'tbody');
    const row=(title,render)=>{
      const tr=node(body,'tr');node(tr,'th',title).scope='row';
      records.forEach((p,i)=>render(node(tr,'td'),p,i));
    };
    const tags=(cell,values)=>{
      if(!values.length){cell.textContent=absent;return;}
      const group=node(cell,'div','','compare-notes');
      values.slice(0,4).forEach(v=>node(group,'span',v).dir='auto');
      if(values.length>4){
        const more=node(cell,'details','','compare-more');
        node(more,'summary','+ '+(values.length-4)).setAttribute('aria-label',local('النوتات المسجّلة','Listed notes'));
        const rest=node(more,'div','','compare-notes');
        values.slice(4).forEach(v=>node(rest,'span',v).dir='auto');
      }
    };
    row(local('السعر','Price'),(c,p)=>{node(c,'b',Number.parseFloat(p.price).toLocaleString('en',{minimumFractionDigits:3,maximumFractionDigits:3})+' JOD').dir='ltr';});
    row(local('العائلة','Family'),(c,p)=>c.textContent=familiesMap[p.family]||absent);
    row(local('النوتات المسجّلة','Listed notes'),(c,p)=>tags(c,p.labels));
    row(local('ما يميّزه بينهم','What sets it apart'),(c,p)=>{
      const unique=p.notes.map((n,i)=>({note:n,label:p.labels[i]})).filter(n=>!records.some(o=>o!==p&&o.notes.some(v=>norm(v)===norm(n.note))));
      if(!p.notes.length)c.textContent=absent;
      else if(!unique.length)c.textContent=local('نوتاته المسجّلة مشتركة مع الخيارات الأخرى.','Its listed notes are shared with other options.');
      else tags(c,unique.map(n=>n.label));
    });
    row(local('متى تختاره؟','Why choose it?'),(c,p,i)=>{
      const reasons=[];
      if(i===0)reasons.push(local('الأقرب لوصفك ضمن هذه المجموعة','Closest to your description in this selection'));
      if(Number.parseFloat(p.price)===lowest)reasons.push(local('الأقل سعرًا بين هذه الخيارات','Lowest price in this selection'));
      if(!reasons.length)reasons.push(local('إذا كنت تفضّل نوتاته المختلفة بالأعلى','If you prefer its distinctive notes listed above'));
      c.textContent=reasons.join(local('، ',' · '));
    });
    row(local('اختَر العطر','Choose fragrance'),(c,p)=>{
      c.classList.add('compare-actions');
      const view=node(c,'a',local('تفاصيل العطر','View fragrance'),'compare-view');view.href=p.url;
      const add=node(c,'button',local('أضف للسلة','Add to bag'),'compare-add');
      add.type='button';add.onclick=()=>AjaxCart.addproducttocart_catalog('/addproducttocart/catalog/'+p.id+'/1/1');
    });
    const tip=node(section,'div','','compare-advice');
    node(tip,'strong',local('كيف تختار؟','How to decide'));
    const cheapest=records.filter(p=>Number.parseFloat(p.price)===lowest).map(p=>p.name).join(local(' أو ',' or '));
    node(tip,'div',local('لأقرب تطابق مع وصفك، ابدأ بـ ','For the closest match to your description, start with ')+records[0].name+local('. ولأقل تكلفة، اختر ','. For the lowest price, choose ')+cheapest+'.');
    node(section,'small',local('النوتات من بيانات المتجر، ولا تحدّد الافتتاحية والقلب والقاعدة. الثبات والفوحان غير موثّقين للمقارنة.','Notes are from our catalog and do not specify top, heart or base order. Longevity and projection are not documented for comparison.'));
    section.scrollIntoView({block:'start',behavior:'instant'});
  }
  function families() {
    choices([local('خشبي للمساء','Woody evening'),local('زهري ناعم','Soft floral'),local('منعش للصباح','Fresh morning'),local('عنبر دافئ','Warm amber')].map(s=>[s,()=>send(local('أريد عطرًا ','I want a perfume: ')+s)]));
  }
  for (const b of root.querySelectorAll('.chat-topics button')) b.onclick = () => {
    if (busy) return;
    bubble(b.textContent.trim(),true);
    switch(b.dataset.topic){
      case 'compare':return compare(latest);
      case 'learn':bubble(local('الخشبية دافئة وعميقة، والزهرية ناعمة، والمنعشة خفيفة، والعنبرية غنية بالتوابل. أي عائلة تحب تجرّب؟','Woody scents are deep, florals delicate, fresh scents light and ambers rich and spicy. Which would you try?'));break;
      case 'gift':
        bubble(local('كم ميزانية الهدية بالدينار؟','What is your gift budget in JOD?'));
        return choices([60,90,120].map(n=>[n+' JOD',()=>send(local('عطر هدية بحدود ','A fragrance gift under ')+n+' JOD')]));
      default:bubble(local('أي رائحة بتفضّل؟ اختر أو صف لي المناسبة والميزانية.','Which notes do you like? Pick one or describe your occasion and budget.'));
    }
    families();
  };
  function carousel(products,query) {
    const frame=node(log,'div','','scent-frame');
    const strip=node(frame,'div','','scent-strip');
    let page=0;
    const pages=Math.ceil(products.length/3);
    const pager=node(frame,'div','','scent-pager');
    const dots=node(pager,'div','','scent-dots');
    const count=node(pager,'span','','scent-count');
    function draw(n){
      page=(n+pages)%pages;
      count.textContent=local('المجموعة ','Selection ')+(page+1)+local(' من ',' of ')+pages;
      latest=products.slice(page*3,page*3+3);
      strip.replaceChildren();
      for(const p of latest){
        const card=node(strip,'article');
        const link=node(card,'a');
        link.href=p.url;
        const img=node(link,'img');img.src=p.image;img.alt='';
        const houses=['Yves Saint Laurent','Giorgio Armani','Dior','Chanel','Versace','Guerlain','Prada','Hermès'];
        const house=houses.find(h=>p.name.startsWith(h+' '));
        link.setAttribute('aria-label',p.name);
        if(house) node(link,'span',house,'scent-maker').dir='ltr';
        let name=house?p.name.slice(house.length).trim():p.name;
        if(house && name.startsWith(house+' ')) name=name.slice(house.length).trim();
        node(link,'strong',name).dir='auto';
        const buy=node(card,'div','','scent-buy');
        const price=node(buy,'b','','scent-price'); price.dir='ltr';
        node(price,'span',Number.parseFloat(p.price).toLocaleString('en',{maximumFractionDigits:3}));
        node(price,'small',local('د.أ','JOD'));
        for (const [kind,label] of [[1,local('أضف للسلة','Add to cart')],[2,local('أضف للمفضلة','Save to wishlist')]]){
          const btn=node(buy,'button',kind===2?'♡':'',kind===2?'scent-save':'scent-bag');
          if(kind===1) node(btn,'span',local('أضف للسلة','Add to bag'));
          btn.title=label;btn.setAttribute('aria-label',label+' '+p.name);
          btn.onclick=()=>AjaxCart.addproducttocart_catalog('/addproducttocart/catalog/'+p.id+'/'+kind+'/1');
        }
      }
      [...dots.children].forEach((d,i)=>d.setAttribute('aria-current',String(i===page)));
    }
    if(pages>1){
      for(let i=0;i<pages;i++){
        const dot=node(dots,'button');dot.setAttribute('aria-label',local('عرض مجموعة ','Show selection ')+(i+1));dot.onclick=()=>draw(i);
      }
    }
    draw(0);
    const actions=[[local('مقارنة العطور','Compare'),()=>compare(products.slice(page*3,page*3+3))],
      [local('تحديد ميزانية','Set budget'),()=>{input.value=query.replace(/[0-9٠-٩]+\s*(?:JOD|دينار|دنانير)?/ig,'').trim()+local(' بحدود ',' under ');input.focus();}]];
    if(pages>1)actions.unshift([local('اقتراح خيارات أخرى','More ideas'),()=>draw(page+1)]);
    choices(actions);
  }
  function bubble(text, mine=false) {
    const p = document.createElement('p');
    p.dir = 'auto';
    p.textContent = text;
    if (mine) p.className = 'mine';
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  let busy = false;
  form.onsubmit = async e => {
    e.preventDefault();
    const raw = input.value.trim();
    if (!raw || busy) return;
    const ar = /[ء-ي]/.test(raw) || (arabic && !/[a-z]/i.test(raw));
    const t = (a,b) => ar === arabic ? local(a,b) : (ar ? a : b);
    const data = new FormData(form);
    input.value = '';
    bubble(raw,true);
    const q = raw.toLowerCase().normalize('NFKC').replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا')
      .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[،,.!?؟]/g,' ').trim();
    const reply = (a,b,url) => {
      const p = bubble(t(a,b));
      if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.textContent = t('افتح الصفحة','View page');
        p.append(link);
        log.scrollTop = log.scrollHeight;
      }
    };
    busy=true;
    find('button[type=submit]').disabled=true;
    try {
      const scopeData=new FormData(form);
      scopeData.set('query',raw);
      scopeData.set('language',ar?'ar':'en');
      const scopeResponse=await fetch('/nafas/chat-scope',{method:'POST',body:scopeData,signal:AbortSignal.timeout(10000)});
      if(!scopeResponse.ok) throw new Error('Scope unavailable');
      const scope=await scopeResponse.json();
      if(!scope.allowed) { bubble(scope.message); return; }
    } catch {
      bubble(t('تعذّر جلب الترشيحات، جرّب بعد شوي.','Could not load recommendations. Try again shortly.'));
      return;
    } finally {
      busy=false;
      find('button[type=submit]').disabled=false;
    }
    const greeting = q.match(/^(?:و?السلام عليكم(?: ورحمة الله(?: وبركاته)?)?|مرحبا+|مرحبه|مرحبتي?ن|اهلا+(?: وسهلا)?|اهلين|هلا والله|هلا+|سلام|حياك الله|يا هلا|كيف الحال|السلام عليكو|يسعد مساك|صباح (?:الخير|النور)|مساء (?:الخير|النور)|كيفك|هاي|hello|hi|hey|good (?:morning|evening|afternoon))(?= |$)/);
    if (/مقارن|قارن|compare|comparison/.test(q)) return compare(latest);
    if (greeting) {
      reply(q.startsWith('السلام')?'وعليكم السلام ورحمة الله! كيف بقدر أساعدك بعطور عبق؟':'يا هلا فيك بعبق! شو حاب تعرف عن عطورنا؟','Hello and welcome to ABAQ! How can I help you with our fragrances?');
      if (!q.slice(greeting[0].length).trim()) return;
    }
    if (/^(شكرا|يسلمو|يعطيك العافية|thanks|thank you)/.test(q)) return reply('العفو، نورت عبق!','You’re welcome!');
    if (/توصيل|شحن|delivery|shipping/.test(q)) return reply('التوصيل داخل الأردن ٣ دنانير، ومجاني للطلبات من ١٠٠ دينار.','Delivery in Jordan costs 3 JOD and is free on orders from 100 JOD.');
    if (/كوبون|خصم|discount|coupon/.test(q)) return reply('جرّب ABAQ10 لخصم ١٠٪ أو ABAQ5 لخصم ٥ دنانير في السلة.','Try ABAQ10 for 10% off or ABAQ5 for 5 JOD off in the cart.','/cart');
    if (/فاتور|طلباتي|my orders|invoice/.test(q)) return reply('بتلاقي تفاصيل طلباتك والفواتير بحسابك.','Check your orders and invoices in your account.','/order/history');
    if (/دخول|حسابي|login|log in|sign in/.test(q)) return reply('سجّل دخولك بالبريد وكلمة المرور.','Sign in with your email and password.','/login');
    if (/سلة|السله|اشتري|cart|checkout/.test(q)) return reply('أضف العطر للسلة، وبعدها افتح السلة لإتمام الطلب.','Add a perfume to your cart, then open the cart to check out.','/cart');
    if (/وين.*(عطور|اقسام)|كل العطور|all fragrances|all perfumes/.test(q)) return reply('تصفّح كل العطور واختار الفئة والسعر المناسبين.','Browse all fragrances and filter by audience and price.','/perfumes');
    if (/تخزين|احفظ|store perfume|storage/.test(q)) return reply('احفظ العطر بعلبته بعيد عن الشمس والحرارة والرطوبة.','Keep the bottle in its box away from sunlight, heat and humidity.');
    if (/ثبات|يدوم|last longer|longevity/.test(q)) return reply('الثبات بيختلف حسب التركيبة والبشرة. جرّب العطر على بشرتك وراقب كيف بتتغير ريحته خلال اليوم.','Longevity varies with the formula and your skin. Sample it on your skin and check how it develops through the day.');
    if (/نوتات|notes|الفرق بين.*البارفان/.test(q) && /شو|ما هي|what|يعني/.test(q)) return reply('النوتات الافتتاحية أول روائح بتشمّها، بعدها بيظهر قلب العطر، وبالآخر بتبقى روائح القاعدة.','Top notes appear first, heart notes unfold next and base notes linger.');
    const audience = /نسائ|حريم|women|female|for her/.test(q)?'female':/رجال|\bmen\b|\bmale\b|for him/.test(q)?'male':/للجنسين|unisex/.test(q)?'unisex':'';
    const budget = q.match(/(?:ميزانيتي|بحدود|اقل من|تحت|بسعر|سعر|بحوالي|حوالي|بميزانيه|بميزانية|لا يزيد عن|under|budget|up to|priced? (?:at|under))\s*(\d+)|(\d+)\s*(?:دينار|دنانير|jod)/);
    const cap = budget && Number(budget[1] || budget[2]);
    // Product requests continue to the inline recommendation flow.
    const refinement = /كل العائلات|اي نوع|any scent family|ارخص|اقل سعرا|بدائل|غيرهم|غيرها|خيارات اخرى|cheaper|alternatives|other options|instead/.test(q);
    if (!audience && !cap && !refinement && !/عطر|عطور|روائح|رائحة|ريحه|ريحة|خشب|زهر|وردي|فانيلا|مسك|عنبر|ياسمين|عود|حمضي|منعش|ديور|شانيل|perfume|fragrance|scent|woody|floral|vanilla|musk|amber|jasmine|citrus|dior|chanel/.test(q))
      return reply('اختصاصي عطور عبق وخدمات المتجر فقط. اسألني مثلًا عن عطر خشبي أو التوصيل.','I only help with ABAQ fragrances and store services. Try asking about woody scents or delivery.');
    if (raw.length < 3) return;
    const next = {...preferences};
    if (audience) next.gender=audience;
    if (cap) next.budget=cap;
    if (/خشب|wood/i.test(q)) next.category="woody-perfumes";
    else if (/زهر|وردي|floral/i.test(q)) next.category="floral-perfumes";
    else if (/منعش|حمضي|fresh|citrus/i.test(q)) next.category="fresh-perfumes";
    else if (/عنبر|شرقي|عود|amber|oriental|oud/i.test(q)) next.category="amber-perfumes";
    if (/للجنسين|unisex/.test(q)) next.gender='unisex';
    if (/اي (عطر|نوع)|كل (الروائح|العائلات)|any (scent|family)/.test(q)) delete next.category;
    if (/بدون ميزاني|no budget/.test(q)) delete next.budget;
    const alternatives=/بدائل|غيرهم|غيرها|خيارات اخرى|alternatives|other options/.test(q);
    const requestExcluded=alternatives?[...new Set([...excluded,...latest.map(p=>p.id)])].slice(-100):[];
    if (/ارخص|اقل سعرا|cheaper/.test(q) && latest.length) {
      const min=Math.min(...latest.map(p=>parseFloat(p.price)));
      next.budget=Math.max(1,Math.floor(min-.001));
    }
    if (!refinement || !next.query) next.query=raw;
    data.set('query',next.query);
    if (next.gender) data.set('gender',next.gender);
    if (next.category) data.set('category',next.category);
    if (next.budget) data.set('budget',next.budget);
    for(const id of requestExcluded) data.append('excludeIds',id);
    preferences=next;
    busy = true;
    log.setAttribute('aria-busy','true');
    activeRequest = new AbortController();
    find('button[type=submit]').disabled = true;
    const waiting = bubble(t('بدور على خيارات مناسبة…','Looking for matches…'));
    data.set('language',ar?'ar':'en');
    try {
      const res = await fetch(form.action,{method:'POST',body:data,signal:AbortSignal.any([activeRequest.signal,AbortSignal.timeout(95000)])});
      const result = await res.json();
      if (!res.ok) throw new Error();
      waiting.textContent = result.products.length ? t('هاي أقرب عطور لذوقك:','My picks for you:') : result.message;
      preferences=next;
      excluded=requestExcluded;
      if(result.products.length) {
        carousel(result.products,raw);
      } else {
        choices([[local('تغيير الميزانية','Change budget'),()=>{input.value=local('بحدود ','Under ');input.focus();}],
          [local('كل العائلات العطرية','Any scent family'),()=>send(local('كل العائلات','Any scent family'))],
          [local('تصفّح العطور','Browse fragrances'),()=>{location.href='/perfumes';}]]);
      }
    } catch { waiting.textContent = t('تعذّر جلب الترشيحات، جرّب بعد شوي.','Could not load recommendations. Try again shortly.'); }
    finally { log.setAttribute('aria-busy','false');busy=false; find('button[type=submit]').disabled=false; log.scrollTop=log.scrollHeight; }
  };
})();
