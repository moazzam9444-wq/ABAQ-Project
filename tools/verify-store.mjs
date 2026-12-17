import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const origin='http://localhost:5090';
const jar=new Map();
const checks=[];
function record(name, details) { checks.push({name,details}); console.log('PASS',name,JSON.stringify(details)); }
async function request(url, options={}) {
  const headers={...options.headers,Cookie:[...jar].map(([k,v])=>`${k}=${v}`).join('; ')};
  const r=await fetch(new URL(url,origin),{...options,headers,redirect:'manual',signal:AbortSignal.timeout(100000)});
  for(const c of r.headers.getSetCookie()) {const pair=c.split(';')[0], i=pair.indexOf('=');jar.set(pair.slice(0,i),pair.slice(i+1));}
  if([301,302,303,307,308].includes(r.status)) return request(r.headers.get('location'));
  return {status:r.status,text:await r.text(),url:r.url};
}
const decode=s=>s.replaceAll('&amp;','&').replaceAll('&#x27;',"'").replaceAll('&quot;','"');
function token(html) {const m=html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/);assert(m,'Antiforgery token present');return decode(m[1]);}
async function post(url,fields,html) {return request(url,{method:'POST',body:new URLSearchParams({...fields,__RequestVerificationToken:token(html)})});}
let home=await request('/');assert.equal(home.status,200);assert(home.text.includes('dir="rtl"'));assert(home.text.includes('images/iris.png'));assert.equal((home.text.match(/class="product-item"/g)||[]).length,8);
record('Arabic home',{products:8,rtl:true});
const js=home.text.match(/src="([^\"]*Themes\/Nafas\/Content\/js\/nafas.js[^\"]*)"/);assert(js,'Finder script rendered');assert.equal((await request(decode(js[1]))).status,200);record('Finder JavaScript loaded',{});
const thumbnailUrls=new Set();
for(const slug of ['woody-perfumes','floral-perfumes','fresh-perfumes','amber-perfumes']) {const page=await request('/'+slug); const second=await request('/'+slug+'?page=2'); assert.equal((page.text.match(/class="product-item"/g)||[]).length,12); page.text+=second.text;assert.equal(page.status,200);assert.equal((page.text.match(/class="product-item"/g)||[]).length,15);for(const m of page.text.matchAll(/src="([^"]*\/images\/thumbs\/[^\"]+)"/g)){if(!m[1].includes('default-image'))thumbnailUrls.add(decode(m[1]));}record(slug,{products:15});}
assert.equal(thumbnailUrls.size,60);for(const image of thumbnailUrls){const r=await fetch(new URL(image,origin));assert.equal(r.status,200);assert(r.headers.get('content-type')?.startsWith('image/'));assert((await r.arrayBuffer()).byteLength>100)}record('All real catalog thumbnails',{images:60});
for(const [gender,total] of [['',60],['male',16],['female',24],['unisex',20]]){
  const ids=[];
  for(let page=1;page<=Math.ceil(total/12);page++){
    const r=await request('/perfumes?gender='+gender+'&page='+page);
    assert.equal(r.status,200);
    const items=[...r.text.matchAll(/class="product-item" data-productid="(\d+)"/g)];
    assert.equal(items.length,Math.min(12,total-12*(page-1)));
    ids.push(...items.map(x=>x[1]));
  }
  assert.equal(new Set(ids).size,total);
  record('Catalog '+(gender||'all'),{total});
}
await request('/changelanguage/1?returnUrl=%2F');home=await request('/');assert(home.text.includes('dir="ltr"'));assert(home.text.includes('Your scent.'));record('English home',{ltr:true});
const preview=await fetch(origin+'/nafas/sample-invoice',{headers:{Cookie:[...jar].map(([k,v])=>k+'='+v).join('; ')}});
assert.equal(preview.headers.get('content-type'),'application/pdf');
await fs.writeFile('artifacts/sample-en.pdf',new Uint8Array(await preview.arrayBuffer()));record('English PDF generated',{});
const productId=home.text.match(/data-productid="(\d+)"/)[1];
const added=await post(`/addproducttocart/catalog/${productId}/1/1`,{},home.text);assert.equal(added.status,200);const addedJson=JSON.parse(added.text);assert.equal(addedJson.success,true);record('Native add to cart',{productId});
let cart=await request('/cart');assert.equal(cart.status,200);assert(cart.text.includes('39.000 JOD'));record('JOD cart pricing',{unitPrice:'39.000 JOD'});
cart=await post('/cart',{discountcouponcode:'ABAQ10',applydiscountcouponcode:'Apply coupon'},cart.text);assert.equal(cart.status,200);assert(cart.text.includes('ABAQ10'));assert(cart.text.includes('3.900 JOD'));record('Percentage coupon',{code:'ABAQ10',discount:'3.900 JOD'});
const remove=cart.text.match(/name="(removediscount-\d+)"/);assert(remove);cart=await post('/cart',{[remove[1]]:''},cart.text);
cart=await post('/cart',{discountcouponcode:'ABAQ5',applydiscountcouponcode:'Apply coupon'},cart.text);assert(cart.text.includes('5.000 JOD'));record('Fixed coupon',{code:'ABAQ5',discount:'5.000 JOD'});
const checkout=await request('/checkout');assert.equal(checkout.status,200);assert(!checkout.text.includes('error-page'));record('Checkout reachable',{url:checkout.url});
const jordan=checkout.text.match(/<option[^>]*value="(\d+)"[^>]*>Jordan<\/option>/);assert(jordan,'Jordan available for checkout');
const billingResponse=await post('/checkout/OpcSaveBilling',{'billing_address_id':'0','ShipToSameAddress':'true','BillingNewAddress.FirstName':'NAFAS','BillingNewAddress.LastName':'QA Demo','BillingNewAddress.Email':'qa@nafas.invalid','BillingNewAddress.CountryId':jordan[1],'BillingNewAddress.StateProvinceId':'0','BillingNewAddress.City':'Amman','BillingNewAddress.Address1':'Educational demo — no delivery','BillingNewAddress.ZipPostalCode':'11118','BillingNewAddress.PhoneNumber':'0000000000'},checkout.text);
const billing=JSON.parse(billingResponse.text);assert(!billing.error,JSON.stringify(billing));assert.equal(billing.goto_section,'shipping_method');
const shippingHtml=billing.update_section.html;
const shippingValue=shippingHtml.match(/name="shippingoption" value="([^"]+)"/);assert(shippingValue,'Jordan shipping option present');assert(shippingHtml.includes('3.000 JOD'));record('Jordan billing and delivery',{fee:'3.000 JOD',guest:true});
const shippingResponse=await post('/checkout/OpcSaveShippingMethod',{shippingoption:decode(shippingValue[1])},checkout.text);
let shipping=JSON.parse(shippingResponse.text);if(shipping.goto_section==='payment_method'){assert(shipping.update_section.html.includes('Payments.NafasSandbox'));const review=JSON.parse((await post('/checkout/OpcSavePaymentMethod',{paymentmethod:'Payments.NafasSandbox'},checkout.text)).text);assert.equal(review.goto_section,'confirm_order');assert(review.update_section.html.includes('37.000 JOD'));record('Sandbox method available',{});shipping=JSON.parse((await post('/checkout/OpcSavePaymentMethod',{paymentmethod:'Payments.CheckMoneyOrder'},checkout.text)).text)}assert(!shipping.error,JSON.stringify(shipping));assert.equal(shipping.goto_section,'payment_info');assert(shipping.update_section.html.includes('Cash on delivery'));record('Offline demo payment',{});
const paymentResponse=await post('/checkout/OpcSavePaymentInfo',{},checkout.text);const payment=JSON.parse(paymentResponse.text);assert(!payment.error,JSON.stringify(payment));assert.equal(payment.goto_section,'confirm_order');assert(payment.update_section.html.includes('37.000 JOD'));record('Checkout reaches final order review',{total:'37.000 JOD',orderSubmitted:false});
const finder=await request('/fragrance-finder');assert.equal(finder.status,200);
const invalid=await post('/nafas/recommend',{query:'x',language:'en'},finder.text);assert.equal(invalid.status,400);record('AI validates input',{});
const csrf=await request('/nafas/recommend',{method:'POST',body:new URLSearchParams({query:'woody perfume',language:'en'})});assert.equal(csrf.status,400);record('AI rejects missing CSRF',{});
const empty=await post('/nafas/recommend',{query:'warm woody vanilla perfume',budget:'1',category:'woody-perfumes',language:'en'},finder.text);assert.equal(empty.status,200);assert.equal(JSON.parse(empty.text).products.length,0);record('AI no affordable products',{budget:1});
const ai=await post('/nafas/recommend',{query:'عطر خشبي دافئ للمساء مع التوابل',budget:'100',category:'woody-perfumes',language:'ar'},finder.text);assert.equal(ai.status,200,ai.text);const aiJson=JSON.parse(ai.text);assert.equal(aiJson.products.length,3);for(const p of aiJson.products){assert(parseFloat(p.price)<=100);assert.equal((await request(p.url)).status,200)}record('Real local neural AI',{products:aiJson.products.map(p=>({name:p.name,price:p.price})),category:'woody',budget:100});
await fs.mkdir('artifacts',{recursive:true});await fs.writeFile('artifacts/verification.json',JSON.stringify({date:new Date().toISOString(),checks},null,2));
console.log('All',checks.length,'checks passed.');

