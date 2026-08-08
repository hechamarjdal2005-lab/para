document.addEventListener('DOMContentLoaded',()=>{
  const loader=document.querySelector('.loader'); if(loader) window.addEventListener('load',()=>setTimeout(()=>loader.classList.add('hide'),350));
  const nav=document.querySelector('.nav-links'), menu=document.querySelector('.menu-btn');
  if(menu) menu.addEventListener('click',()=>{nav.classList.toggle('open'); menu.setAttribute('aria-expanded',nav.classList.contains('open'));});
  document.querySelectorAll('.nav-links a').forEach(a=>a.addEventListener('click',()=>nav?.classList.remove('open')));
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.1});
  document.querySelectorAll('.reveal').forEach((el,i)=>{el.style.transitionDelay=`${Math.min(i*60,300)}ms`;observer.observe(el)});
  const filterButtons=document.querySelectorAll('.filter-btn'), cards=document.querySelectorAll('.product-card');
  filterButtons.forEach(btn=>btn.addEventListener('click',()=>{filterButtons.forEach(b=>b.classList.remove('active'));btn.classList.add('active');const cat=btn.dataset.filter;cards.forEach(card=>{const show=cat==='all'||card.dataset.category===cat;card.style.display=show?'flex':'none';})}));
  const form=document.querySelector('#contactForm');
  if(form) form.addEventListener('submit',e=>{e.preventDefault();let ok=true;form.querySelectorAll('[required]').forEach(input=>{const err=input.parentElement.querySelector('.error');if(!input.value.trim()||(input.type==='email'&&!/^\S+@\S+\.\S+$/.test(input.value))){ok=false;if(err)err.style.display='block'}else if(err)err.style.display='none'});if(ok){form.reset();showToast('Merci ! Votre message a bien été préparé.')}});
  const cartKey='omnicare-cart';
  let cart=JSON.parse(localStorage.getItem(cartKey)||'[]');
  if(document.querySelector('.products-grid')) setupCart();
  function setupCart(){
    const area=document.querySelector('.filters');
    if(area&&!document.querySelector('.cart-button')){const b=document.createElement('button');b.className='cart-button';b.type='button';b.innerHTML='🛒 Panier <span class="cart-count">0</span>';area.appendChild(b);b.addEventListener('click',openCart)}
    document.querySelectorAll('[data-toast]').forEach(el=>el.addEventListener('click',e=>{e.preventDefault();const card=el.closest('.product-card');addToCart(card.querySelector('h3').textContent.trim(),parsePrice(card.querySelector('.price').textContent));}));
    renderCart();
  }
  function parsePrice(text){const match=text.match(/([0-9]+)/);return match?Number(match[1]):0}
  function addToCart(name,price){const item=cart.find(product=>product.name===name);item?item.qty++:cart.push({name,price,qty:1});saveCart();renderCart();showToast(`${name} ajouté au panier`)}
  function saveCart(){localStorage.setItem(cartKey,JSON.stringify(cart))}
  function renderCart(){
    const count=document.querySelector('.cart-count');if(count)count.textContent=cart.reduce((sum,item)=>sum+item.qty,0);
    let panel=document.querySelector('.cart-panel');if(!panel){panel=document.createElement('aside');panel.className='cart-panel';panel.innerHTML='<div class="cart-head"><h3>Votre panier</h3><button class="cart-close" aria-label="Fermer">×</button></div><div class="cart-items"></div><div class="cart-foot"><div class="cart-total"></div><button class="btn whatsapp-btn" type="button">Commander sur WhatsApp</button><button class="cart-clear" type="button">Vider le panier</button></div>';document.body.appendChild(panel);panel.querySelector('.cart-close').addEventListener('click',closeCart);panel.querySelector('.whatsapp-btn').addEventListener('click',sendWhatsApp);panel.querySelector('.cart-clear').addEventListener('click',()=>{cart=[];saveCart();renderCart()})}
    const items=panel.querySelector('.cart-items');items.innerHTML=cart.length?cart.map((item,index)=>`<div class="cart-item"><div><strong>${item.name}</strong><small>${item.price} DH / unité</small></div><div class="cart-controls"><button data-minus="${index}">−</button><span>${item.qty}</span><button data-plus="${index}">+</button><button class="remove-item" data-remove="${index}">×</button></div></div>`).join(''):'<p class="empty-cart">Votre panier est vide.<br>Ajoutez vos produits préférés.</p>';
    const total=cart.reduce((sum,item)=>sum+(item.price*item.qty),0);panel.querySelector('.cart-total').innerHTML=`Total estimé <strong>${total} DH</strong>`;panel.querySelector('.whatsapp-btn').disabled=!cart.length;panel.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>changeQty(Number(b.dataset.minus),-1));panel.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>changeQty(Number(b.dataset.plus),1));panel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart.splice(Number(b.dataset.remove),1);saveCart();renderCart()});
  }
  function changeQty(index,delta){cart[index].qty+=delta;if(cart[index].qty<1)cart.splice(index,1);saveCart();renderCart()}
  function openCart(){document.querySelector('.cart-panel')?.classList.add('open')}
  function closeCart(){document.querySelector('.cart-panel')?.classList.remove('open')}
  function sendWhatsApp(){if(!cart.length)return;const lines=cart.map(item=>`• ${item.name} x${item.qty} — ${item.price*item.qty} DH`).join('\n');const total=cart.reduce((sum,item)=>sum+(item.price*item.qty),0);const message=`Bonjour OmniCare, je souhaite commander :\n${lines}\n\nTotal estimé : ${total} DH\n\nMerci de confirmer la disponibilité.`;window.open(`https://wa.me/212676049692?text=${encodeURIComponent(message)}`,'_blank')}
  function showToast(message){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';document.body.appendChild(t)}t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),4000)}
});
