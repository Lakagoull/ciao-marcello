// Menu: dishes, ingredients and prices from the restaurant's own online menu
const MENU = [
  { id: 'napolitaines', label: 'Napolitaines', items: [
    ['margherita', 'Margherita', 'la reine', 14, 'Tomates San Marzano, mozzarella, basilic, huile d’olive'],
    ['marinara', 'Marinara', 'ail & origan', 10, 'Tomates San Marzano, ail, origan, huile d’olive'],
    ['romana', 'Romana', 'anchois', 14, 'Tomates San Marzano, mozzarella, anchois de Collioure, origan'],
    ['stagioni', '4 Stagioni', 'quatre saisons', 16, 'San Marzano, mozzarella, anchois, jambon cuit, artichauts, champignons, olives'],
    ['fromaggi', '4 Fromaggi', 'quatre fromages', 16, 'Gorgonzola, parmesan, mozzarella, fontine'],
    ['colliure', 'La Colliure', 'anchois & ail', 15, 'Tomates San Marzano, anchois de Collioure, ail, huile d’olive'],
  ]},
  { id: 'maison', label: 'Créations ACDG', items: [
    ['marcello', 'La Marcello', 'la signature', 18, 'San Marzano, fior di ricotta au citron confit, thon fumé, câpres, sauge'],
    ['ninon', 'La Ninon', 'gorgonzola & lard', 16, 'Gorgonzola Panna Verde, olives taggiasche, fleurs de courgette, tomates cerises, lard colonnata'],
    ['margot', 'La Margot', 'mortadelle truffe', 19, 'San Marzano, treccione di bufala fumée, mortadella al tartufo, pesto pistache, câpres'],
    ['babou', 'La Babou', 'saucisse marseillaise', 17, 'San Marzano, gorgonzola, saucisses marseillaises, piment d’Espelette, épinards'],
    ['antonin', 'L’Antonin', 'jambon cru', 17, 'Tomates cerises, provolone piquant, roquette, parmesan, jambon cru'],
    ['gaga', 'La Gaga Lardo', 'pâte blanche', 16, 'Pâte blanche, huile d’olive, pousses d’épinard, fleurs de courgette, parmesan'],
  ]},
  { id: 'fritta', label: 'Fritta & sandwich', items: [
    ['fritta', 'La Craint dégun', 'pizza fritta', 15, 'Ricotta, mortadella Bologna, tomates San Marzano, pistaches'],
    ['fritta', 'La Fatch', 'pizza fritta', 15, 'Tomates San Marzano, mozzarella, basilic, jambon blanc'],
    ['fritta', 'La Vié de poule', 'pizza fritta', 15, 'Légumes de saison, fontine'],
    ['sandwich', 'Le sandwich', 'à composer', 10, '1 viande + 1 fromage au choix, légumes de saison'],
  ]},
  { id: 'dolci', label: 'Dolci', items: [
    ['tiramisu', 'Tiramisu', 'fait avec amour', 7, 'Le tiramisu de la maison'],
    ['nocciolata', 'Pizza Nocciolata', 'à partager', 10, 'Pâte blanche, Nutella italien sans huile de palme, éclats de noisettes'],
    ['fritta', 'Fritta Nocciolata', 'fritta sucrée', 10, 'Pizza fritta à la pâte à tartiner aux noisettes'],
  ]},
];

const $ = s => document.querySelector(s);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* tabs + shelf */
const tabs = $('.tabs'), shelf = $('#shelf');
tabs.innerHTML = MENU.map((c, i) =>
  `<button class="tab" type="button" role="tab" id="tab-${c.id}" aria-controls="shelf" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(c.label)}</button>`).join('');
const tabBtns = [...tabs.children];

function show(i) {
  tabBtns.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
  shelf.setAttribute('aria-labelledby', tabBtns[i].id);
  shelf.innerHTML = MENU[i].items.map(([img, name, note, price, ing], k) => `
    <article class="pz" style="--i:${k}">
      <div class="disc-wrap"><img class="disc" src="img/item-${img}.png" alt="${esc(name)}" width="900" height="900" loading="lazy"></div>
      <h3>${esc(name)}</h3>
      <p class="note">${esc(note)}</p>
      <p class="ing">${esc(ing)}</p>
      <span class="price">${price} €</span>
    </article>`).join('');
  shelf.scrollLeft = 0;
}
tabBtns.forEach((b, i) => b.addEventListener('click', () => show(i)));
tabs.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const cur = tabBtns.findIndex(b => b.getAttribute('aria-selected') === 'true');
  const n = (cur + step + tabBtns.length) % tabBtns.length;
  show(n); tabBtns[n].focus();
});
show(0);

document.querySelectorAll('.nav-arrow').forEach(btn => btn.addEventListener('click', () => {
  shelf.scrollBy({ left: (btn.classList.contains('next') ? 1 : -1) * 340, behavior: reduced ? 'auto' : 'smooth' });
}));

/* drag to scroll on desktop */
let dragX = null, startLeft = 0;
shelf.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; dragX = e.clientX; startLeft = shelf.scrollLeft; shelf.style.scrollSnapType = 'none'; });
addEventListener('pointermove', e => { if (dragX !== null) shelf.scrollLeft = startLeft - (e.clientX - dragX); });
addEventListener('pointerup', () => { if (dragX === null) return; dragX = null; shelf.style.scrollSnapType = ''; });

/* scroll reveal */
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (en.isIntersecting) { en.target.classList.add('on'); io.unobserve(en.target); }
}), { threshold: 0.2 });
document.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 90}ms`; io.observe(el); });

/* signature pizza turns with the scroll */
const sig = $('#sigDisc');
if (!reduced) {
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const r = sig.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) sig.style.rotate = `${(innerHeight - r.top) * 0.25}deg`;
      ticking = false;
    });
  }, { passive: true });
}
