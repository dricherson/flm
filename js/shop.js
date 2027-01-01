/* ================================================================
   FILAMENT, LIGHT & MAGIC - Shop JS
   Sections: STATE | AUTH | NAV | CATALOG | IN-STOCK | CHECKOUT |
             PORTFOLIO | EVENTS | FAQ | CART | 3D | ADMIN | INIT
   ================================================================ */

/* -- STATE -- */
const ADMIN_HASH = 'e371cd463b0f237d14dde36e9f742302582acffe6f7033826b1b65b46a1b89e9';
let adminUnlocked = false;
let activeView = 'shop';
let filterCat = 'all';
let instockFilterCat = 'all';
let miniS = {};
let cart = [], nextCid = 1;
let instockCart = [], nextIcid = 1;
let pendingBuf = null, pendingPhotos = [], pendingInstockPhotos = [], pendingPortPhotos = [];
let lbIdx = 0;
const DC = ['#1e3fa5','#c0392b','#2d6a4f','#c9952a','#9b5bd9','#5bd9d9','#d9855b','#aaa'];
let MS = {model:null,parts:[],assign:{},sel:null,qty:1,scene:null,camera:null,renderer:null,animId:null,meshMap:{},autoTheta:.5,tab:'photo'};

let cats = ['Figurines','Home Decor','Toys','Tools','Collectibles','Jewelry'];
let fils = {
  fdm:[
    {id:1,name:'Galaxy Black',brand:'Bambu',material:'PLA',hex:'#1a1a2e'},
    {id:2,name:'Marble White',brand:'Bambu',material:'PLA',hex:'#f0ede8'},
    {id:3,name:'Royal Blue',brand:'eSUN',material:'PETG',hex:'#1e3fa5'},
    {id:4,name:'Flame Orange',brand:'Hatchbox',material:'PLA',hex:'#e8531a'},
    {id:5,name:'Dragon Gold',brand:'Bambu',material:'Silk PLA',hex:'#c9952a'},
    {id:6,name:'Inferno Red',brand:'Hatchbox',material:'PLA',hex:'#c0392b'},
    {id:7,name:'Forest Green',brand:'eSUN',material:'PLA+',hex:'#2d6a4f'},
  ],
  resin:[
    {id:101,name:'Grey Standard',brand:'Elegoo',material:'Matte',hex:'#9ca3af'},
    {id:102,name:'Clear',brand:'Anycubic',material:'Glossy',hex:'#bfdbfe'},
    {id:103,name:'Bone White',brand:'Elegoo',material:'Matte',hex:'#f9f4e8'},
    {id:104,name:'Shadow Black',brand:'Siraya',material:'Matte',hex:'#1f2937'},
  ]
};
let nextMid = 20, nextFid = 200;
let pending = {fdm:[], resin:[]};

let models = [
  {id:1,name:'Articulated Dragon',cat:'Figurines',type:'4color',price:24.99,desc:'Fully poseable print-in-place dragon. Choose up to 4 colors.',featured:true,buf:null,photos:[],ts:1000},
  {id:2,name:'Geometric Vase',cat:'Home Decor',type:'1color',price:9.99,desc:'Modern faceted vase, perfect for dried flowers.',featured:true,buf:null,photos:[],ts:999},
  {id:3,name:'Dragon Medallion',cat:'Collectibles',type:'resin',price:12.99,desc:'High-detail resin collectors coin with crisp scale texture.',featured:true,buf:null,photos:[],ts:998},
  {id:4,name:'Hex Organizer',cat:'Tools',type:'4color',price:14.99,desc:'Modular hex-grid desk organizer.',featured:false,buf:null,photos:[],ts:997},
  {id:5,name:'Cable Clip Set',cat:'Tools',type:'1color',price:3.99,desc:'Clip-on cable managers to keep your desk tidy.',featured:false,buf:null,photos:[],ts:996},
  {id:6,name:'Mini Bust',cat:'Figurines',type:'resin',price:19.99,desc:'Highly detailed resin character bust.',featured:false,buf:null,photos:[],ts:995},
];

let instockItems = []; // loaded from Inventory sheet
let nextIid = 2000;

let portfolioItems = [
  {id:3001,name:'Illuminated Dragon Lamp',cat:'e',desc:'Custom RGB LED dragon sculpture with remote control. Printed in 6 colors with embedded lighting.',photos:[],featured:true},
  {id:3002,name:'Cosplay Armor Set',cat:'c',desc:'Full chest and shoulder armor printed in ABS+ with metallic finish. Hinged for easy wear.',photos:[],featured:true},
  {id:3003,name:'Mechanical Iris Box',cat:'m',desc:'Functioning iris-mechanism jewelry box with 47 interlocking printed parts.',photos:[],featured:false},
  {id:3004,name:'Dragon Head Wall Mount',cat:'a',desc:'Paintable multi-part wall sculpture with removable flame elements.',photos:[],featured:false},
];
let nextPid = 4000;

let events = [
  {id:5001,name:'Wichita Maker Faire',date:'2026-05-17',location:'Wichita, KS',address:'Century II Convention Center, Wichita, KS',desc:'Come see us print live! Full printer fleet running and finished prints for sale.',livePrinting:true,url:''},
  {id:5002,name:'Kansas Comic Con',date:'2026-06-28',location:'Wichita, KS',address:'Hyatt Regency Wichita, 400 W Waterman St, Wichita, KS',desc:'Find us in the vendor hall with cosplay props, figurines, and custom order signups.',livePrinting:false,url:''},
];
let nextEid = 6000;

let faqs = [
  {id:7001,q:'What is 3D printing?',a:'3D printing builds objects layer by layer from a digital file, adding material one thin layer at a time until the object is complete.'},
  {id:7002,q:'What materials do you print in?',a:'We print in PLA, PETG, Silk PLA, flexible TPU, and more. We also offer high-detail resin printing. Ask us what is best for your project.'},
  {id:7003,q:'How long does a custom print take?',a:'Small items may take 30 minutes. Large or detailed pieces can take 12-24 hours. We will give you an estimated timeline when you submit your order.'},
  {id:7004,q:'Can I supply my own STL file?',a:'Absolutely. Contact us with your model and we will quote based on material, size, and complexity.'},
  {id:7005,q:'What is the difference between FDM and resin printing?',a:'FDM melts plastic filament and is great for large, durable, colorful prints. Resin uses UV-cured liquid for extremely fine detail - ideal for miniatures and jewelry. Resin is typically more expensive.'},
  {id:7006,q:'Do you offer local pickup?',a:'Yes! We are based in Wichita, KS. Choose local pickup at checkout for in-stock items at no charge.'},
  {id:7007,q:'What if my print has a defect?',a:'We inspect every print before fulfillment. If something is not right we will reprint at no charge. Reach out within 7 days of receiving your order.'},
];
let nextFaqId = 8000;

let shopSettings = {
  freeShippingThreshold: 50,
  shippingTiers: [
    {maxOz:8, rate:4.99},
    {maxOz:16, rate:6.99},
    {maxOz:32, rate:8.99},
    {maxOz:9999, rate:12.99},
  ],
  paypalEmail: '',
  location: 'Wichita, KS',
};

/* -- INVENTORY CSV -- */
const INVENTORY_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRAJpAH0JzB1uBoSUAd2x_LuCe-PQhxlh-tPxZmcJ9GmtXR266eOIPMllBmasSZE3haBUGjcKJqPAJE/pub?gid=0&single=true&output=csv';
const CATEGORIES_CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRAJpAH0JzB1uBoSUAd2x_LuCe-PQhxlh-tPxZmcJ9GmtXR266eOIPMllBmasSZE3haBUGjcKJqPAJE/pub?gid=338385142&single=true&output=csv';
let categories = {};

function parseCSV(text) {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map(line => {
    const vals = []; let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (c === '"') inQ = !inQ;
      else if (c === ',' && !inQ) { vals.push(cur.trim().replace(/^"|"$/g, '')); cur = ''; }
      else cur += c;
    }
    vals.push(cur.trim().replace(/^"|"$/g, ''));
    const obj = {}; headers.forEach((h, i) => obj[h] = vals[i] || '');
    return obj;
  });
}

let catTree = {};      // id -> {id, name, parent, children: []}
let catById = {};

function buildCatTree(rows) {
  catById = {};
  catTree = {};
  rows.forEach(r => {
    if (!r.ID) return;
    const node = { id: r.ID, name: r.Name || r.Child || r.ID, parent: r.Parent || '', children: [] };
    catById[r.ID] = node;
  });
  Object.values(catById).forEach(n => {
    if (n.parent && catById[n.parent]) catById[n.parent].children.push(n);
    else catTree[n.id] = n; // root
  });
}

function getDescendantIds(id) {
  const ids = [id];
  const node = catById[id];
  if (!node) return ids;
  node.children.forEach(c => ids.push(...getDescendantIds(c.id)));
  return ids;
}

async function loadInventory() {
  try {
    const [invRes, catRes] = await Promise.all([fetch(INVENTORY_CSV), fetch(CATEGORIES_CSV)]);
    const [invText, catText] = await Promise.all([invRes.text(), catRes.text()]);
    buildCatTree(parseCSV(catText));
    const items = [];
    parseCSV(invText).forEach(r => {
      if (!r.ID || !r.Name || !r.Category_ID || !r.Price || r.Qty === '') return;
      const qty = parseInt(r.Qty, 10) || 0;
      const zeroInv = String(r.zero_inv || '').toLowerCase() === 'true';
      if (qty === 0 && !zeroInv) return;
      const numColors = parseInt(r.Num_colors || '0', 10);
      const colors = [r.Color1, r.Color2, r.Color3, r.Color4].filter(Boolean);
      if (String(r.MultiColor).toUpperCase() === 'TRUE' && colors.length < numColors) return;
      const price = parseFloat(String(r.Price).replace(/[^0-9.]/g, '')) || 0;
      items.push({
        id: r.ID,
        name: r.Name,
        cat: (categories[r.Category_ID] || {}).name || r.Category_ID,
        catId: r.Category_ID, // ← add this line
        price: price,
        qty: qty,
        height: parseFloat(r.Height) || 0,
        width: parseFloat(r.Width) || 0,
        length: parseFloat(r.Length) || 0,
        m_uom: r.M_UOM || '',
        weight: parseFloat(r.Weight) || 0,
        w_uom: r.W_UOM || '',
        desc: r.Description || r.Name,
        featured: String(r.featured || '').toLowerCase() === 'true',
        photos: [{ dataUrl: 'images/products/' + r.ID + '/' + r.ID + '_1.png' }],
        filament: r.Filament || "",
        colors: colors,
        stl: r.stl_file || "",
      });
    });
    instockItems = items;
    renderInstock();
  } catch (e) {
    console.error('Inventory load failed', e);
  }
}

/* -- AUTH -- */
async function sha256(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2,'0')).join('');
}

async function adminLogin() {
  const pw = document.getElementById('admin-pw').value;
  const hash = await sha256(pw);
  const errEl = document.getElementById('admin-login-err');
  if (hash === ADMIN_HASH) {
    adminUnlocked = true;
    document.getElementById('admin-login-overlay').classList.remove('open');
    document.getElementById('admin-pw').value = '';
    errEl.textContent = '';
    showAdmin();
  } else {
    errEl.textContent = 'Incorrect password.';
    document.getElementById('admin-pw').value = '';
    document.getElementById('admin-pw').focus();
  }
}

function adminLogout() {
  adminUnlocked = false;
  switchView('shop');
  window.history.replaceState(null, '', window.location.pathname);
}

function checkAdminURL() {
  if (new URLSearchParams(window.location.search).has('admin')) {
    document.getElementById('admin-login-overlay').classList.add('open');
    setTimeout(function() { document.getElementById('admin-pw').focus(); }, 100);
  }
}

/* -- NAV -- */
function switchView(view) {
  activeView = view;
  document.querySelectorAll('.nav-tab').forEach(function(t) {
    t.classList.toggle('on', t.dataset.view === view);
  });
  document.querySelectorAll('.page-view').forEach(function(v) {
    v.classList.toggle('active', v.id === 'view-' + view);
  });
  var shopCart = document.getElementById('shop-cart-btn');
  var isCart = document.getElementById('instock-cart-btn');
  if (shopCart) shopCart.style.display = (view === 'shop') ? 'flex' : 'none';
  if (isCart) isCart.style.display = (view === 'instock') ? 'flex' : 'none';
  if (view === 'instock') renderInstock();
  if (view === 'portfolio') renderPortfolio();
  if (view === 'events') renderEvents();
  if (view === 'faq') renderFaq();
}

function showAdmin() {
  if (!adminUnlocked) return;
  activeView = 'admin';
  document.querySelectorAll('.page-view').forEach(function(v) { v.classList.remove('active'); });
  document.getElementById('view-admin').classList.add('active');
  document.querySelectorAll('.nav-tab').forEach(function(t) { t.classList.remove('on'); });
  syncCatSel(); syncAdminCats(); renderAdminList(); renderPal('fdm'); renderPal('resin');
  renderAdminInstock(); renderAdminPortfolio(); renderAdminEvents(); renderAdminFaq();
}

function goHome() {
  filterCat = 'all';
  document.getElementById('search').value = '';
  switchView('shop');
}

/* -- CATALOG -- */
function renderCatalog() {
  var q = (document.getElementById('search').value || '').toLowerCase();
  var el = document.getElementById('catalog-wrap');
  el.innerHTML = '';
  var all = models.filter(function(m) {
    return !q || m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q);
  });
  var filtered = (filterCat === 'all') ? all : all.filter(function(m) { return m.cat === filterCat; });

  if (!q) {
    var feat = models.filter(function(m) { return m.featured; });
    if (feat.length) {
      var sec = document.createElement('div');
      sec.innerHTML = '<div class="sec-title">Popular picks</div>';
      var g = document.createElement('div');
      g.className = 'feat-grid';
      feat.forEach(function(m) { g.appendChild(mkCard(m, true)); });
      sec.appendChild(g);
      el.appendChild(sec);
      feat.forEach(function(m) { setTimeout(function() { initMini(m, 'f'); }, 60); });
    }
  }

  var sec2 = document.createElement('div');
  var pills = document.createElement('div');
  pills.className = 'cat-pills';
  var allCats = [['all','All']].concat([...new Set(models.map(function(m) { return m.cat; }))].map(function(c) { return [c,c]; }));
  allCats.forEach(function(pair) {
    var b = document.createElement('button');
    b.className = 'cpill' + (filterCat === pair[0] ? ' on' : '');
    b.textContent = pair[1];
    b.onclick = function() { filterCat = pair[0]; renderCatalog(); };
    pills.appendChild(b);
  });
  sec2.appendChild(pills);
  var title = document.createElement('div');
  title.className = 'sec-title';
  title.textContent = q ? ('Results for "' + q + '"') : (filterCat === 'all' ? 'All prints' : filterCat);
  sec2.appendChild(title);
  if (!filtered.length) {
    var p = document.createElement('p');
    p.style.cssText = 'font-size:13px;color:var(--text3);padding:20px 0';
    p.textContent = 'No prints found.';
    sec2.appendChild(p);
  } else {
    var g2 = document.createElement('div');
    g2.className = 'prod-grid';
    filtered.forEach(function(m) { g2.appendChild(mkCard(m, false)); });
    sec2.appendChild(g2);
    filtered.forEach(function(m) { setTimeout(function() { initMini(m, 'c'); }, 60); });
  }
  el.appendChild(sec2);
}

function mkCard(m, feat) {
  ['f','c'].forEach(function(sfx) {
    var key = 'mini-' + m.id + '-' + sfx;
    if (miniS[key]) { cancelAnimationFrame(miniS[key].aid); miniS[key].ren.dispose(); delete miniS[key]; }
  });
  var inCart = cart.some(function(c) { return c.modelId === m.id; });
  var hasPhoto = m.photos && m.photos.length > 0;
  var card = document.createElement('div');
  card.className = 'prod-card';
  var thumbId = 'mini-' + m.id + '-' + (feat ? 'f' : 'c');
  var badges = (feat ? '<div class="feat-badge">&#9733; Popular</div>' : '') +
               (inCart ? '<div class="in-cart-badge">In cart &#10003;</div>' : '');
  var thumbContent = hasPhoto ? '<img src="' + m.photos[0].dataUrl + '" alt="' + m.name + '">' : '';
  card.innerHTML =
    '<div class="card-thumb" id="' + thumbId + '">' + badges + thumbContent + '</div>' +
    '<div class="card-body">' +
      '<div class="card-cat">' + m.cat + '</div>' +
      '<div class="card-name">' + m.name + '</div>' +
      '<div class="card-desc">' + m.desc.slice(0,85) + (m.desc.length > 85 ? '...' : '') + '</div>' +
      '<div class="card-footer">' +
        '<span class="price">$' + m.price.toFixed(2) + '</span>' +
        '<button class="btn-sm" onclick="event.stopPropagation();openProduct(' + m.id + ')">Customize</button>' +
      '</div>' +
    '</div>';
  card.onclick = function() { openProduct(m.id); };
  return card;
}

function initMini(m, sfx) {
  var thumbEl = document.getElementById('mini-' + m.id + '-' + sfx);
  if (!thumbEl) return;
  if (m.photos && m.photos.length && thumbEl.querySelector('img')) return;
  if (thumbEl.querySelector('canvas')) return;
  var key = 'mini-' + m.id + '-' + sfx;
  var w = thumbEl.clientWidth || 195, h = 160;
  var sc = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(40, w/h, .01, 200);
  var ren = new THREE.WebGLRenderer({antialias:true, alpha:true});
  ren.setSize(w, h);
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  thumbEl.appendChild(ren.domElement);
  sc.add(new THREE.AmbientLight(0xffffff, .75));
  var dl = new THREE.DirectionalLight(0xffd700, 1.1);
  dl.position.set(3,6,5);
  sc.add(dl);
  cam.position.set(2.5, 2, 4);
  cam.lookAt(0,0,0);
  var pal = (m.type === 'resin') ? fils.resin : fils.fdm;
  var col = pal.length ? new THREE.Color(pal[0].hex) : new THREE.Color(0x1e3fa5);
  var geo = (m.type === 'resin') ? new THREE.IcosahedronGeometry(.9,1) :
            (m.type === '4color') ? new THREE.SphereGeometry(.9,9,7) :
            new THREE.BoxGeometry(1.2,.9,.6);
  var mesh = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({color:col, flatShading:true, shininess:80, specular:new THREE.Color(0xffd700)}));
  sc.add(mesh);
  miniS[key] = {sc:sc, cam:cam, ren:ren, mesh:mesh};
  (function loop() { miniS[key].aid = requestAnimationFrame(loop); mesh.rotation.y += .007; ren.render(sc, cam); }());
}

/* -- PRODUCT MODAL -- */
async function openProduct(id) {
  var m = models.find(function(x) { return x.id === id; });
  if (!m) return;
  MS.model = m; MS.parts = []; MS.assign = {}; MS.sel = null; MS.qty = 1;
  MS.meshMap = {}; MS.autoTheta = .5; MS.tab = 'photo';
  document.getElementById('mp-name').textContent = m.name;
  document.getElementById('mp-cat').textContent = m.cat;
  document.getElementById('mp-price').textContent = '$' + m.price.toFixed(2);
  document.getElementById('mp-desc').textContent = m.desc;
  document.getElementById('mp-qty').textContent = '1';
  updateLP();
  setHeroPhoto(m);
  renderColorUI();
  switchTab('photo');
  document.getElementById('modal-wrap').classList.add('open');
  setTimeout(function() { initModalViewer(m); }, 80);
}

function setHeroPhoto(m) {
  var pane = document.getElementById('photo-pane');
  var ph = document.getElementById('photo-placeholder');
  var hint = document.getElementById('gallery-hint');
  pane.querySelectorAll('img').forEach(function(i) { i.remove(); });
  if (!m.photos || !m.photos.length) {
    ph.style.display = 'flex'; hint.classList.remove('vis'); pane.style.cursor = 'default'; return;
  }
  ph.style.display = 'none';
  var img = document.createElement('img');
  img.src = m.photos[0].dataUrl; img.alt = m.name;
  img.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block;transition:transform .2s';
  pane.insertBefore(img, hint);
  if (m.photos.length > 1) {
    hint.classList.add('vis');
    document.getElementById('gallery-hint-txt').textContent = 'View all ' + m.photos.length + ' photos';
    pane.style.cursor = 'zoom-in';
  } else {
    hint.classList.remove('vis');
    pane.style.cursor = 'zoom-in';
  }
}

function switchTab(tab) {
  MS.tab = tab;
  document.getElementById('vtab-photo').classList.toggle('on', tab === 'photo');
  document.getElementById('vtab-3d').classList.toggle('on', tab === '3d');
  document.getElementById('photo-pane').style.display = (tab === 'photo') ? 'flex' : 'none';
  var vp = document.getElementById('viewer-pane');
  vp.classList.toggle('show', tab === '3d');
  if (tab === '3d' && MS.renderer) document.getElementById('hint-pill').style.display = 'block';
}

function openLightbox() {
  var lb = document.getElementById('lightbox');
  if (lb) lb.style.zIndex = '600';   // higher than the details panel
  var m = MS.model;
  if (!m || !m.photos || !m.photos.length) return;
  lbIdx = 0;
  document.getElementById('lb-title').textContent = m.name;
  var img = document.getElementById('lb-img');
  var thumbs = document.getElementById('lb-thumbs');
  thumbs.innerHTML = '';
  function show(i) {
    lbIdx = Math.max(0, Math.min(m.photos.length - 1, i));
    img.src = m.photos[lbIdx].dataUrl;
    document.getElementById('lb-counter').textContent = (lbIdx+1) + ' / ' + m.photos.length;
    document.getElementById('lb-prev').style.display = lbIdx > 0 ? 'flex' : 'none';
    document.getElementById('lb-next').style.display = lbIdx < m.photos.length-1 ? 'flex' : 'none';
    thumbs.querySelectorAll('.lb-thumb').forEach(function(t,j) { t.classList.toggle('on', j === lbIdx); });
  }
  m.photos.forEach(function(p, i) {
    var t = document.createElement('div'); t.className = 'lb-thumb';
    var ti = document.createElement('img'); ti.src = p.dataUrl; ti.alt = 'Photo ' + (i+1);
    t.appendChild(ti); t.onclick = function() { show(i); }; thumbs.appendChild(t);
  });
  document.getElementById('lightbox').classList.add('open');
  show(0);
  thumbs.style.display = m.photos.length <= 1 ? 'none' : 'flex';
}

function lbNav(d) {
  var m = MS.model;
  if (!m || !m.photos) return;
  lbIdx = Math.max(0, Math.min(m.photos.length-1, lbIdx+d));
  document.getElementById('lb-img').src = m.photos[lbIdx].dataUrl;
  document.getElementById('lb-counter').textContent = (lbIdx+1) + ' / ' + m.photos.length;
  document.getElementById('lb-prev').style.display = lbIdx > 0 ? 'flex' : 'none';
  document.getElementById('lb-next').style.display = lbIdx < m.photos.length-1 ? 'flex' : 'none';
  document.getElementById('lb-thumbs').querySelectorAll('.lb-thumb').forEach(function(t,j) { t.classList.toggle('on', j === lbIdx); });
}
function closeLightbox() { document.getElementById('lightbox').classList.remove('open'); }

/* -- 3D VIEWER -- */
function getTags(el, n) {
  var r = el.getElementsByTagNameNS('http://schemas.microsoft.com/3dmanufacturing/core/2015/02', n);
  return r.length ? r : el.getElementsByTagName(n);
}

function parseSTL(buf) {
  var dv = new DataView(buf), tc = dv.getUint32(80, true);
  var isBin = Math.abs(buf.byteLength - (84 + tc*50)) < 8 && tc > 0;
  var verts = [];
  if (isBin) {
    for (var i = 0; i < tc; i++) {
      var o = 84 + i*50 + 12;
      for (var v = 0; v < 3; v++) verts.push(dv.getFloat32(o+v*12,true), dv.getFloat32(o+v*12+4,true), dv.getFloat32(o+v*12+8,true));
    }
  } else {
    var txt = new TextDecoder().decode(buf);
    var re = /vertex\s+([\d.eE+\-]+)\s+([\d.eE+\-]+)\s+([\d.eE+\-]+)/g, mm;
    while ((mm = re.exec(txt))) verts.push(+mm[1], +mm[2], +mm[3]);
  }
  if (!verts.length) return null;
  var geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

async function parse3mf(buf) {
  var zip = await JSZip.loadAsync(buf);
  var mf = Object.keys(zip.files).find(function(k) { return k.endsWith('.model'); });
  if (!mf) return null;
  var xml = await zip.files[mf].async('string');
  var doc = new DOMParser().parseFromString(xml, 'text/xml');
  var objs = getTags(doc, 'object');
  var parts = [], idx = 0;
  for (var i = 0; i < objs.length; i++) {
    var obj = objs[i];
    var mEl = getTags(obj,'mesh')[0]; if (!mEl) continue;
    var vEl = getTags(mEl,'vertices')[0], tEl = getTags(mEl,'triangles')[0];
    if (!vEl || !tEl) continue;
    var vs = getTags(vEl,'vertex'), ts = getTags(tEl,'triangle');
    if (!vs.length || !ts.length) continue;
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(vs.length*3);
    for (var v = 0; v < vs.length; v++) { pos[v*3]=+vs[v].getAttribute('x'); pos[v*3+1]=+vs[v].getAttribute('y'); pos[v*3+2]=+vs[v].getAttribute('z'); }
    var ind = new Uint32Array(ts.length*3);
    for (var t = 0; t < ts.length; t++) { ind[t*3]=+ts[t].getAttribute('v1'); ind[t*3+1]=+ts[t].getAttribute('v2'); ind[t*3+2]=+ts[t].getAttribute('v3'); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(new THREE.BufferAttribute(ind, 1));
    geo.computeVertexNormals();
    parts.push({id:obj.getAttribute('id')||'p'+idx, name:obj.getAttribute('name')||'Part '+(idx+1), geo:geo, color:DC[idx%DC.length]});
    idx++;
  }
  return parts.length ? parts : null;
}

async function initModalViewer(m) {
  var cont = document.getElementById('viewer-pane');
  if (MS.renderer) return;
  var W = cont.clientWidth || 520, H = 460;
  MS.scene = new THREE.Scene();
  MS.camera = new THREE.PerspectiveCamera(42, W/H, .01, 500);
  MS.renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
  MS.renderer.setSize(W, H);
  MS.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  cont.appendChild(MS.renderer.domElement);
  MS.scene.add(new THREE.AmbientLight(0xffffff, .8));
  var dl = new THREE.DirectionalLight(0xffd700, 1.4); dl.position.set(5,10,7); MS.scene.add(dl);
  var fl = new THREE.DirectionalLight(0x3060ff, .5); fl.position.set(-4,-2,-4); MS.scene.add(fl);
  var phi = 1.1, rad = 7, isDrag = false, lm = {x:0,y:0}, moved = false, autoOn = true;
  var rc = new THREE.Raycaster(), mouse = new THREE.Vector2();
  function updCam() {
    MS.camera.position.set(rad*Math.sin(phi)*Math.sin(MS.autoTheta), rad*Math.cos(phi), rad*Math.sin(phi)*Math.cos(MS.autoTheta));
    MS.camera.lookAt(0,0,0);
  }
  updCam();
  cont.addEventListener('mousedown', function(e) { isDrag=true; lm={x:e.clientX,y:e.clientY}; moved=false; autoOn=false; e.preventDefault(); });
  function onUp(e) {
    if (isDrag && !moved && m.type==='4color' && Object.keys(MS.meshMap).length) {
      var r = cont.getBoundingClientRect();
      mouse.x = ((e.clientX-r.left)/r.width)*2-1;
      mouse.y = -((e.clientY-r.top)/r.height)*2+1;
      rc.setFromCamera(mouse, MS.camera);
      var hits = rc.intersectObjects(Object.values(MS.meshMap));
      if (hits.length) {
        MS.sel = hits[0].object.userData.partId;
        hlParts(); renderChips();
        var l = document.getElementById('swatch-lbl');
        if (l) l.textContent = (MS.parts.find(function(p) { return p.id===MS.sel; })||{name:'Part'}).name + ' color';
        renderSwatches(MS.sel, fils.fdm);
      }
    }
    isDrag = false;
  }
  function onMove(e) {
    if (!isDrag) return;
    var dx = e.clientX-lm.x, dy = e.clientY-lm.y;
    if (Math.abs(dx)>2 || Math.abs(dy)>2) moved = true;
    lm = {x:e.clientX, y:e.clientY};
    MS.autoTheta -= dx*.012;
    phi = Math.max(.1, Math.min(Math.PI-.1, phi-dy*.012));
    updCam();
  }
  window.addEventListener('mouseup', onUp);
  window.addEventListener('mousemove', onMove);
  cont.addEventListener('wheel', function(e) { e.preventDefault(); rad=Math.max(1.5,Math.min(25,rad+e.deltaY*.025)); updCam(); }, {passive:false});
  (function loop() { MS.animId=requestAnimationFrame(loop); if(autoOn){MS.autoTheta+=.005;updCam();} if(MS.renderer&&MS.scene&&MS.camera)MS.renderer.render(MS.scene,MS.camera); }());
  document.getElementById('mv-load').style.display = 'flex';
  if (m.type === '4color' && m.buf) {
    var parts = await parse3mf(m.buf);
    if (parts && parts.length > 1) {
      MS.parts = parts;
      var ap = [];
      parts.forEach(function(p) { var a=p.geo.attributes.position.array; for(var i=0;i<a.length;i++) ap.push(a[i]); });
      var tmp = new THREE.BufferGeometry();
      tmp.setAttribute('position', new THREE.Float32BufferAttribute(ap, 3));
      tmp.computeBoundingBox();
      var bb = tmp.boundingBox;
      var cx=(bb.max.x+bb.min.x)/2, cy=(bb.max.y+bb.min.y)/2, cz=(bb.max.z+bb.min.z)/2;
      var sz=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)||1, sc=5/sz;
      parts.forEach(function(p) {
        var g = p.geo.clone(), pa = g.attributes.position;
        for (var i=0;i<pa.count;i++) pa.setXYZ(i,(pa.getX(i)-cx)*sc,(pa.getY(i)-cy)*sc,(pa.getZ(i)-cz)*sc);
        pa.needsUpdate = true; g.computeVertexNormals();
        var col = fils.fdm.length ? new THREE.Color(fils.fdm[0].hex) : new THREE.Color(p.color);
        var mat = new THREE.MeshPhongMaterial({color:col, shininess:60, specular:new THREE.Color(0xffd700)});
        var mesh = new THREE.Mesh(g, mat); mesh.userData.partId = p.id;
        MS.scene.add(mesh); MS.meshMap[p.id] = mesh;
      });
      document.getElementById('hint-pill').textContent = 'Drag to orbit \u00b7 Click part to recolor';
      document.getElementById('mv-load').style.display = 'none';
      renderColorUI();
      return;
    }
  }
  var geo = null;
  if (m.buf) { try { geo = parseSTL(m.buf); } catch(e) {} }
  if (!geo) {
    geo = (m.type==='resin') ? new THREE.IcosahedronGeometry(1.2,1) :
          (m.type==='4color') ? new THREE.SphereGeometry(1.2,10,8) :
          new THREE.BoxGeometry(1.5,1.1,.8);
  } else {
    var bb2 = new THREE.Box3().setFromBufferAttribute(geo.attributes.position);
    var cx2=(bb2.max.x+bb2.min.x)/2, cy2=(bb2.max.y+bb2.min.y)/2, cz2=(bb2.max.z+bb2.min.z)/2;
    var sz2=Math.max(bb2.max.x-bb2.min.x,bb2.max.y-bb2.min.y,bb2.max.z-bb2.min.z)||1, sc2=5/sz2;
    geo.translate(-cx2*sc2,-cy2*sc2,-cz2*sc2); geo.scale(sc2,sc2,sc2);
  }
  var pal2 = (m.type==='resin') ? fils.resin : fils.fdm;
  var col2 = pal2.length ? new THREE.Color(pal2[0].hex) : new THREE.Color(0x2d9a6a);
  var mesh2 = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({color:col2, shininess:70, specular:new THREE.Color(0xffd700)}));
  MS.scene.add(mesh2);
  document.getElementById('hint-pill').textContent = 'Drag to orbit \u00b7 Scroll to zoom';
  document.getElementById('mv-load').style.display = 'none';
}

function renderColorUI() {
  var m = MS.model;
  var el = document.getElementById('mp-colors');
  el.innerHTML = '';
  var pal = (m.type==='resin') ? fils.resin : fils.fdm;
  if (!pal.length) { el.innerHTML = '<p style="font-size:12px;color:var(--text3)">No colors available yet.</p>'; return; }
  if (m.type === '4color' && MS.parts.length > 1) {
    el.innerHTML = '<div class="sec-lbl">Colors by part</div><div id="pchips" style="margin-bottom:8px;display:flex;flex-wrap:wrap"></div><div class="sec-lbl" id="swatch-lbl">Color</div><div class="swatch-grid" id="swatch-grid"></div>';
    renderChips();
  } else {
    el.innerHTML = '<div class="sec-lbl">' + (m.type==='resin' ? 'Material' : 'Color') + '</div><div class="swatch-grid" id="swatch-grid"></div>';
    renderSwatches('single', pal);
  }
}

function renderChips() {
  var el = document.getElementById('pchips'); if (!el) return; el.innerHTML = '';
  MS.parts.forEach(function(p) {
    var fid = MS.assign[p.id];
    var fil = fid ? fils.fdm.find(function(f) { return f.id===fid; }) : null;
    var c = document.createElement('div'); c.className = 'pchip' + (MS.sel===p.id ? ' on' : '');
    c.innerHTML = '<div class="pchip-dot" style="background:' + (fil?fil.hex:p.color) + '"></div>' + p.name;
    c.onclick = function() {
      MS.sel = p.id; hlParts(); renderChips();
      var l = document.getElementById('swatch-lbl'); if (l) l.textContent = p.name + ' color';
      renderSwatches(p.id, fils.fdm); switchTab('3d');
    };
    el.appendChild(c);
  });
  if (MS.sel) renderSwatches(MS.sel, fils.fdm);
}

function renderSwatches(key, pal) {
  var grid = document.getElementById('swatch-grid'); if (!grid) return; grid.innerHTML = '';
  var cur = MS.assign[key];
  pal.forEach(function(fil) {
    var wrap = document.createElement('div'); wrap.className = 'swatch-item';
    var sw = document.createElement('div'); sw.className = 'swatch' + (cur===fil.id ? ' on' : '');
    sw.style.background = fil.hex;
    sw.onclick = function() {
      MS.assign[key] = fil.id;
      if (key === 'single') {
        var mesh = MS.scene && MS.scene.children.find(function(c) { return c.isMesh; });
        if (mesh) mesh.material.color = new THREE.Color(fil.hex);
      } else {
        if (MS.meshMap[key]) MS.meshMap[key].material.color = new THREE.Color(fil.hex);
        var pt = MS.parts.find(function(x) { return x.id===key; }); if (pt) pt.color = fil.hex;
      }
      switchTab('3d'); renderSwatches(key, pal); if (MS.parts.length > 1) renderChips();
    };
    var lbl = document.createElement('div'); lbl.className = 'swatch-lbl'; lbl.textContent = fil.name;
    wrap.appendChild(sw); wrap.appendChild(lbl); grid.appendChild(wrap);
  });
}

function hlParts() {
  Object.entries(MS.meshMap).forEach(function(pair) {
    pair[1].material.emissive = new THREE.Color(pair[0]===MS.sel ? 0x1a2a44 : 0x000000);
  });
}

function mbgClick(e) { if (e.target === document.getElementById('modal-wrap')) closeModal(); }

function closeModal() {
  document.getElementById('modal-wrap').classList.remove('open');
  if (MS.animId) cancelAnimationFrame(MS.animId);
  if (MS.renderer) {
    MS.renderer.dispose();
    var c = document.getElementById('viewer-pane').querySelector('canvas');
    if (c) c.remove();
  }
  MS.renderer = null;
  document.getElementById('hint-pill').style.display = 'none';
}

function adjQty(d) { MS.qty=Math.max(1,MS.qty+d); document.getElementById('mp-qty').textContent=MS.qty; updateLP(); }
function updateLP() { if (MS.model) document.getElementById('mp-lp').textContent='$'+(MS.model.price*MS.qty).toFixed(2); }

/* -- CUSTOM PRINT CART -- */
function addToCart() {
  var m = MS.model;
  var pal = (m.type==='resin') ? fils.resin : fils.fdm;
  var cs = [];
  if (m.type === '4color' && MS.parts.length > 1) {
    MS.parts.forEach(function(p) {
      var fid=MS.assign[p.id]; var fil=fid?fils.fdm.find(function(f){return f.id===fid;}):null;
      cs.push({partName:p.name, fil:fil, color:fil?fil.hex:p.color});
    });
  } else {
    var fid2=MS.assign['single']; var fil2=fid2?pal.find(function(f){return f.id===fid2;}):null;
    cs.push({partName:null, fil:fil2, color:fil2?fil2.hex:'#888'});
  }
  cart.push({id:nextCid++, modelId:m.id, name:m.name, cat:m.cat, price:m.price, qty:MS.qty, cs:cs, type:m.type, photo:m.photos&&m.photos.length?m.photos[0].dataUrl:null});
  var btn = document.getElementById('btn-add');
  btn.textContent = 'Added \u2713'; btn.classList.add('done');
  setTimeout(function() { btn.textContent='Add to cart'; btn.classList.remove('done'); closeModal(); }, 800);
  updateCartUI(); renderCatalog();
}

function updateCartUI() {
  var total = cart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var count = cart.reduce(function(s,c){return s+c.qty;},0);
  var cc = document.getElementById('cart-count');
  cc.textContent = count; cc.classList.toggle('vis', count > 0);
  document.getElementById('cart-total').textContent = '$'+total.toFixed(2);
  renderCartItems();
}

function renderCartItems() {
  var el = document.getElementById('cart-items-el'); el.innerHTML = '';
  if (!cart.length) { el.innerHTML = '<div class="cart-empty">Your cart is empty.<br><br>Browse the catalog and customize a print.</div>'; return; }
  cart.forEach(function(item) {
    var div = document.createElement('div'); div.className = 'ci';
    var sw = item.cs.map(function(c){return '<div class="ci-sw" style="background:'+c.color+'"></div>';}).join('');
    var cl = item.cs.map(function(c){return (c.partName?c.partName+': ':'')+(c.fil?c.fil.name:'No color');}).join(' \u00b7 ');
    div.innerHTML =
      '<div class="ci-top">' +
        '<div class="ci-thumb">' + (item.photo?'<img src="'+item.photo+'" alt="">':'<canvas id="cit-'+item.id+'" width="52" height="52"></canvas>') + '</div>' +
        '<div style="flex:1;min-width:0"><div class="ci-name">'+item.name+'</div><div class="ci-cat">'+item.cat+'</div></div>' +
        '<button class="ci-del" onclick="removeItem('+item.id+')">&#10005;</button>' +
      '</div>' +
      '<div class="ci-swatches">'+sw+'</div>' +
      '<div class="ci-clabel">'+cl+'</div>' +
      '<div class="ci-bot">' +
        '<div class="ci-qty"><button class="ci-qbtn" onclick="adjCQ('+item.id+',-1)">\u2212</button><span class="ci-qval">'+item.qty+'</span><button class="ci-qbtn" onclick="adjCQ('+item.id+',1)">+</button></div>' +
        '<span class="ci-price">$'+(item.price*item.qty).toFixed(2)+'</span>' +
      '</div>';
    el.appendChild(div);
    if (!item.photo) setTimeout(function(){initCThumb(item);}, 30);
  });
}

function initCThumb(item) {
  var canvas = document.getElementById('cit-'+item.id); if (!canvas) return;
  var sc=new THREE.Scene(), cam=new THREE.PerspectiveCamera(40,1,.01,200);
  var ren=new THREE.WebGLRenderer({antialias:true,alpha:true,canvas:canvas});
  ren.setSize(52,52); ren.setPixelRatio(Math.min(devicePixelRatio,2));
  sc.add(new THREE.AmbientLight(0xffffff,.8));
  var dl=new THREE.DirectionalLight(0xffd700,1.2); dl.position.set(3,5,4); sc.add(dl);
  cam.position.set(2,1.5,3); cam.lookAt(0,0,0);
  var m=models.find(function(x){return x.id===item.modelId;});
  var col=item.cs[0]&&item.cs[0].color?item.cs[0].color:'#888';
  var geo=(m&&m.type==='resin')?new THREE.IcosahedronGeometry(.8,1):(m&&m.type==='4color')?new THREE.SphereGeometry(.8,8,6):new THREE.BoxGeometry(1,.75,.5);
  var mesh=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:new THREE.Color(col),flatShading:true,shininess:60}));
  sc.add(mesh); var t=0;
  (function loop(){requestAnimationFrame(loop);mesh.rotation.y=t+=.01;ren.render(sc,cam);}());
}

function adjCQ(id,d){var c=cart.find(function(x){return x.id===id;});if(!c)return;c.qty=Math.max(1,c.qty+d);updateCartUI();}
function removeItem(id){cart=cart.filter(function(x){return x.id!==id;});updateCartUI();renderCatalog();}
function clearCart(){if(!confirm('Clear your cart?'))return;cart=[];updateCartUI();renderCatalog();}
function toggleCart(){document.getElementById('cart-drawer').classList.toggle('open');}

function openOrderForm() {
  if (!cart.length) return;
  var total=cart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var el=document.getElementById('order-summary-lines'); el.innerHTML='';
  cart.forEach(function(item){
    var row=document.createElement('div'); row.className='order-line';
    var colors=item.cs.map(function(c){return (c.partName?c.partName+': ':'')+(c.fil?c.fil.name:'?');}).join(', ');
    row.innerHTML='<span style="color:var(--text)">'+item.name+' x'+item.qty+'</span><span style="color:var(--text2)">'+colors+'</span><span style="color:var(--text2)">$'+(item.price*item.qty).toFixed(2)+'</span>';
    el.appendChild(row);
  });
  var tot=document.createElement('div'); tot.className='order-total-row';
  tot.innerHTML='<span style="font-size:13px;color:var(--text2)">Estimated total</span><span style="font-family:Cinzel,serif;font-size:17px;color:var(--gold-lt)">$'+total.toFixed(2)+'</span>';
  el.appendChild(tot);
  document.getElementById('o-err').textContent='';
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('order-wrap').classList.add('open');
}

function closeOrderForm(){document.getElementById('order-wrap').classList.remove('open');document.getElementById('cart-drawer').classList.add('open');}

function submitOrder(){
  var name=document.getElementById('o-name').value.trim();
  var email=document.getElementById('o-email').value.trim();
  var err=document.getElementById('o-err');
  if(!name){err.textContent='Please enter your name.';return;}
  if(!email||!email.includes('@')){err.textContent='Please enter a valid email.';return;}
  var total=cart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var ci=document.getElementById('confirm-items'); ci.innerHTML='';
  cart.forEach(function(item){
    var row=document.createElement('div'); row.className='order-line';
    var colors=item.cs.map(function(c){return (c.partName?c.partName+': ':'')+(c.fil?c.fil.name:'?');}).join(', ');
    row.innerHTML='<span style="color:var(--text)">'+item.name+' x'+item.qty+'</span><span style="color:var(--text2);font-size:11px">'+colors+'</span><span style="color:var(--text2)">$'+(item.price*item.qty).toFixed(2)+'</span>';
    ci.appendChild(row);
  });
  var tot=document.createElement('div'); tot.className='order-total-row';
  tot.innerHTML='<span style="color:var(--text2)">Total</span><span style="font-family:Cinzel,serif;color:var(--gold-lt)">$'+total.toFixed(2)+'</span>';
  ci.appendChild(tot);
  console.log('ORDER:', {name:name, email:email, cart:cart});
  cart=[]; updateCartUI(); renderCatalog();
  document.getElementById('order-wrap').classList.remove('open');
  document.getElementById('confirm-wrap').classList.add('open');
}
function closeConfirm(){document.getElementById('confirm-wrap').classList.remove('open');}

/* -- IN-STOCK -- */
function calcShipping(oz){
  var tiers=shopSettings.shippingTiers;
  for(var i=0;i<tiers.length;i++){if(oz<=tiers[i].maxOz)return tiers[i].rate;}
  return tiers[tiers.length-1].rate;
}

function renderInstock() {
  var wrap = document.getElementById('instock-wrap');
  if (!wrap) return;
  wrap.innerHTML = '';

  // Breadcrumb / tree filter
  var trail = [];
  var current = instockFilterCat === 'all' ? null : catById[instockFilterCat];
  while (current) { trail.unshift(current); current = catById[current.parent]; }

  var crumb = document.createElement('div');
  crumb.style.cssText = 'padding:14px 24px 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center';
  var allBtn = document.createElement('button');
  allBtn.className = 'cpill' + (instockFilterCat === 'all' ? ' on' : '');
  allBtn.textContent = 'All';
  allBtn.onclick = function() { instockFilterCat = 'all'; renderInstock(); };
  crumb.appendChild(allBtn);
  trail.forEach(function(n, i) {
    var sep = document.createElement('span'); sep.textContent = '›'; sep.style.color = 'var(--text3)';
    crumb.appendChild(sep);
    var b = document.createElement('button');
    b.className = 'cpill' + (i === trail.length - 1 ? ' on' : '');
    b.textContent = n.name;
    b.onclick = function() { instockFilterCat = n.id; renderInstock(); };
    crumb.appendChild(b);
  });
  wrap.appendChild(crumb);

  // Child pills of the current node
  var parentNode = instockFilterCat === 'all' ? null : catById[instockFilterCat];
  var children = parentNode ? parentNode.children : Object.values(catTree);
  if (children.length) {
    var childRow = document.createElement('div');
    childRow.style.cssText = 'padding:8px 24px 0;display:flex;gap:6px;flex-wrap:wrap';
    children.forEach(function(c) {
      var b = document.createElement('button');
      b.className = 'cpill';
      b.textContent = c.name;
      b.onclick = function() { instockFilterCat = c.id; renderInstock(); };
      childRow.appendChild(b);
    });
    wrap.appendChild(childRow);
  }

  // Filter items by selected node + descendants
  var allowed = instockFilterCat === 'all' ? null : new Set(getDescendantIds(instockFilterCat));
  var filtered = instockItems.filter(function(m) {
    return !allowed || allowed.has(String(m.Category_ID || m.catId));
  });

  var t2 = document.createElement('div');
  t2.className = 'sec-title';
  t2.style.padding = '12px 24px 0';
  t2.textContent = instockFilterCat === 'all' ? 'All in-stock items' : (catById[instockFilterCat] || {}).name || '';
  wrap.appendChild(t2);

  var g2 = document.createElement('div');
  g2.className = 'prod-grid';
  g2.style.padding = '0 24px 24px';
  if (!filtered.length) {
    var p = document.createElement('p');
    p.style.cssText = 'font-size:13px;color:var(--text3);padding:20px 0';
    p.textContent = 'No items available right now.';
    g2.appendChild(p);
  } else {
    filtered.forEach(function(m) { g2.appendChild(mkInstockCard(m, false)); });
  }
  wrap.appendChild(g2);
}

function mkInstockCard(m, feat) {
  var card = document.createElement('div');
  card.className = 'prod-card';
  var hasPhoto = m.photos && m.photos.length > 0;
  var soldOut = m.qty <= 0;
  var low = m.qty > 0 && m.qty <= 5;
  var inCart = instockCart.some(function(c) { return c.itemId === m.id; });

  card.innerHTML =
    '<div class="card-thumb">' +
      '<div class="instock-badge">In Stock</div>' +
      (feat ? '<div class="feat-badge" style="left:auto;right:7px">&#9733;</div>' : '') +
      (hasPhoto ? '<img src="' + m.photos[0].dataUrl + '" alt="' + m.name + '">' : '') +
      (inCart ? '<div class="in-cart-badge">In cart</div>' : '') +
      (soldOut ? '<div class="sold-out-overlay"><div class="sold-out-text">Sold Out</div></div>' : '') +
    '</div>' +
    '<div class="card-body">' +
      '<div class="card-cat">' + m.cat + '</div>' +
      '<div class="card-name">' + m.name + '</div>' +
      '<div class="' + (low ? 'qty-remaining low' : 'qty-remaining') + '">' +
        (soldOut ? 'Sold out' : low ? 'Only ' + m.qty + ' left!' : m.qty + ' available') +
      '</div>' +
      '<div class="card-desc" style="margin-top:4px">' + m.desc.slice(0, 80) + (m.desc.length > 80 ? '...' : '') + '</div>' +
      '<div class="card-footer">' +
        '<span class="price">$' + m.price.toFixed(2) + '</span>' +
        '<button class="btn-sm"' + (soldOut ? ' disabled' : '') + ' onclick="event.stopPropagation();addInstockToCart(' + m.id + ')">' +
          (soldOut ? 'Sold Out' : 'Add to cart') +
        '</button>' +
      '</div>' +
    '</div>';

  // Click anywhere on the card (except the Add to cart button) opens the photo lightbox
// Click anywhere on the card (except Add to cart) opens a details view
  card.onclick = function() {
    openInstockDetails(m);
  };

  return card;
}

function openInstockDetails(m) {
  // Build a simple details overlay
  var existing = document.getElementById('instock-details');
  if (existing) existing.remove();

  var overlay = document.createElement('div');
  overlay.id = 'instock-details';
  overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:400;display:flex;align-items:center;justify-content:center;padding:20px';
  overlay.onclick = function(e) { if (e.target === overlay) overlay.remove(); };

  var box = document.createElement('div');
  box.style.cssText = 'background:#161a24;border:1px solid #c9952a66;border-radius:12px;max-width:720px;width:100%;max-height:90vh;overflow:auto;padding:20px;position:relative';

  var closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.style.cssText = 'position:absolute;top:10px;right:12px;background:none;border:none;color:#a89060;font-size:28px;cursor:pointer';
  closeBtn.onclick = function() { overlay.remove(); };
  box.appendChild(closeBtn);

  var title = document.createElement('div');
  title.style.cssText = 'font-family:Cinzel,serif;font-size:20px;color:#f0c040;margin-bottom:6px';
  title.textContent = m.name;
  box.appendChild(title);

  var meta = document.createElement('div');
  meta.style.cssText = 'font-size:13px;color:#a89060;margin-bottom:12px';
  meta.textContent = m.cat + ' · $' + m.price.toFixed(2) + ' · ' + (m.qty > 0 ? m.qty + ' in stock' : 'Sold out');
  box.appendChild(meta);

  // Photos
    var gallery = document.createElement('div');
  gallery.style.cssText = 'display:flex;gap:8px;overflow-x:auto;margin-bottom:14px;padding-bottom:4px';
  box.appendChild(gallery);

  var allPhotos = []; // collect every image that loads

  function addToLightbox(imgEl) {
    imgEl.style.cssText = 'height:180px;border-radius:8px;border:1px solid #c9952a44;cursor:pointer';
    imgEl.onclick = function() {
      // Give the lightbox every image we found
      MS.model = Object.assign({}, m, { photos: allPhotos });
      openLightbox();
    };
    gallery.appendChild(imgEl);
  }

  // First image
  if (m.photos && m.photos[0]) {
    var first = new Image();
    first.onload = function() {
      allPhotos.push({ dataUrl: first.src });
      addToLightbox(first);
    };
    first.src = m.photos[0].dataUrl;
  }

  // Additional images
  for (var i = 2; i <= 6; i++) {
    (function(num) {
      var url = 'images/products/' + m.id + '/' + m.id + '_' + num + '.png';
      var img = new Image();
      img.onload = function() {
        allPhotos.push({ dataUrl: img.src });
        addToLightbox(img);
      };
      img.onerror = function() {};
      img.src = url;
    })(i);
  }

  // Description
  var desc = document.createElement('div');
  desc.style.cssText = 'font-size:14px;color:#e8e0d0;line-height:1.5;margin-bottom:12px';
  desc.textContent = m.desc || '';
  box.appendChild(desc);

  // Extra details
  var extras = [];
  if (m.filament) extras.push('Filament: ' + m.filament);
  if (m.colors && m.colors.length) extras.push('Colors: ' + m.colors.join(', '));
  if (m.length && m.m_uom) extras.push('Length: ' + m.length + ' ' + m.m_uom );
  if (m.width && m.m_uom) extras.push('Width: ' + m.width + ' ' + m.m_uom);
  if (m.height && m.m_uom) extras.push('Height: ' + m.height + ' ' + m.m_uom);
  if (m.weight && m.w_uom) extras.push('Weight: ' + m.weight + ' ' + m.w_uom);
  //if (m.stl) extras.push('STL: ' + m.stl);
  if (extras.length) {
    var extraEl = document.createElement('div');
    extraEl.style.cssText = 'font-size:12px;color:#a89060;margin-bottom:16px';
    extraEl.innerHTML = extras.join('<br>');
    box.appendChild(extraEl);
  }

  // Add to cart button
  if (m.qty > 0) {
    var addBtn = document.createElement('button');
    addBtn.className = 'btn-sm';
    addBtn.textContent = 'Add to cart';
    addBtn.onclick = function() { addInstockToCart(m.id); overlay.remove(); };
    box.appendChild(addBtn);
  }

  overlay.appendChild(box);
  document.body.appendChild(overlay);
}

function addInstockToCart(id){
  var m=instockItems.find(function(x){return x.id===id;}); if(!m||m.qty<=0)return;
  var ex=instockCart.find(function(c){return c.itemId===id;});
  if(ex){if(ex.qty>=m.qty){alert('No more in stock!');return;}ex.qty++;}
  else{instockCart.push({id:nextIcid++,itemId:id,name:m.name,cat:m.cat,price:m.price,qty:1,weight:m.weight||0,photo:m.photos&&m.photos.length?m.photos[0].dataUrl:null});}
  updateInstockCartUI(); renderInstock();
}

function updateInstockCartUI(){
  var count=instockCart.reduce(function(s,c){return s+c.qty;},0);
  var total=instockCart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var cc=document.getElementById('instock-cart-count');
  if(cc){cc.textContent=count;cc.classList.toggle('vis',count>0);}
  var te=document.getElementById('instock-cart-total');
  if(te)te.textContent='$'+total.toFixed(2);
  renderInstockCartItems();
}

function renderInstockCartItems(){
  var el=document.getElementById('instock-cart-items'); if(!el)return; el.innerHTML='';
  if(!instockCart.length){el.innerHTML='<div class="cart-empty">Your in-stock cart is empty.</div>';return;}
  instockCart.forEach(function(item){
    var div=document.createElement('div'); div.className='ci';
    div.innerHTML=
      '<div class="ci-top">'+
        '<div class="ci-thumb">'+(item.photo?'<img src="'+item.photo+'" alt="">':'<div style="width:100%;height:100%;background:var(--dark4);display:flex;align-items:center;justify-content:center;font-size:18px;opacity:.3">&#128247;</div>')+'</div>'+
        '<div style="flex:1;min-width:0"><div class="ci-name">'+item.name+'</div><div class="ci-cat">'+item.cat+'</div></div>'+
        '<button class="ci-del" onclick="removeInstockItem('+item.id+')">&#10005;</button>'+
      '</div>'+
      '<div class="ci-bot">'+
        '<div class="ci-qty"><button class="ci-qbtn" onclick="adjInstockQty('+item.id+',-1)">\u2212</button><span class="ci-qval">'+item.qty+'</span><button class="ci-qbtn" onclick="adjInstockQty('+item.id+',1)">+</button></div>'+
        '<span class="ci-price">$'+(item.price*item.qty).toFixed(2)+'</span>'+
      '</div>';
    el.appendChild(div);
  });
}

function adjInstockQty(id,d){
  var c=instockCart.find(function(x){return x.id===id;}); if(!c)return;
  var m=instockItems.find(function(x){return x.id===c.itemId;});
  c.qty=Math.max(1,Math.min(m?m.qty:99,c.qty+d)); updateInstockCartUI();
}
function removeInstockItem(id){instockCart=instockCart.filter(function(x){return x.id!==id;});updateInstockCartUI();renderInstock();}
function toggleInstockCart(){document.getElementById('instock-cart-drawer').classList.toggle('open');}

/* -- CHECKOUT -- */
var checkoutShipMethod='ship';

function openCheckout(){
  if(!instockCart.length)return;
  document.getElementById('instock-cart-drawer').classList.remove('open');
  checkoutShipMethod='ship';
  document.querySelectorAll('.pickup-opt').forEach(function(el){el.classList.toggle('sel',el.dataset.method==='ship');});
  document.getElementById('ship-addr-section').style.display='flex';
  renderCheckoutLines();
  document.getElementById('checkout-wrap').classList.add('open');
}
function closeCheckout(){document.getElementById('checkout-wrap').classList.remove('open');}

function setShipMethod(method){
  checkoutShipMethod=method;
  document.querySelectorAll('.pickup-opt').forEach(function(el){el.classList.toggle('sel',el.dataset.method===method);});
  document.getElementById('ship-addr-section').style.display=(method==='ship')?'flex':'none';
  renderCheckoutLines();
}

function renderCheckoutLines(){
  var el=document.getElementById('checkout-lines'); if(!el)return; el.innerHTML='';
  var sub=instockCart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var oz=instockCart.reduce(function(s,c){return s+c.weight*c.qty;},0);
  var ship=checkoutShipMethod==='pickup'?0:calcShipping(oz);
  instockCart.forEach(function(item){
    var row=document.createElement('div'); row.className='order-line';
    row.innerHTML='<span style="color:var(--text)">'+item.name+' x'+item.qty+'</span><span style="color:var(--text2)">$'+(item.price*item.qty).toFixed(2)+'</span>';
    el.appendChild(row);
  });
  var sr=document.createElement('div'); sr.className='order-line';
  sr.innerHTML='<span style="color:var(--text2)">Shipping'+(checkoutShipMethod==='pickup'?' (pickup)':'')+'</span><span style="color:'+(ship===0?'#6de09a':'var(--text2)')+'">$'+ship.toFixed(2)+'</span>';
  el.appendChild(sr);
  var tr=document.createElement('div'); tr.className='order-total-row';
  tr.innerHTML='<span style="color:var(--text2)">Total</span><span style="font-family:Cinzel,serif;font-size:19px;color:var(--gold-lt)">$'+(sub+ship).toFixed(2)+'</span>';
  el.appendChild(tr);
}

function validateCheckout(){
  if(checkoutShipMethod==='ship'){
    var fields=['co-name','co-addr','co-city','co-state','co-zip'];
    for(var i=0;i<fields.length;i++){
      var v=document.getElementById(fields[i]); if(!v||!v.value.trim())return 'Please fill in all shipping fields.';
    }
  }
  return null;
}

function payWithPayPal(){
  var err=validateCheckout(); if(err){document.getElementById('checkout-err').textContent=err;return;}
  var sub=instockCart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var oz=instockCart.reduce(function(s,c){return s+c.weight*c.qty;},0);
  var ship=checkoutShipMethod==='pickup'?0:calcShipping(oz);
  var total=(sub+ship).toFixed(2);
  var email=shopSettings.paypalEmail||'your@paypal.email';
  var items=instockCart.map(function(c){return c.name+' x'+c.qty;}).join(', ');
  var params=new URLSearchParams({cmd:'_xclick',business:email,item_name:'FLM Order: '+items,amount:total,currency_code:'USD',no_shipping:checkoutShipMethod==='pickup'?1:0,return:window.location.href,cancel_return:window.location.href});
  window.location.href='https://www.paypal.com/cgi-bin/webscr?'+params.toString();
}

function payWithGooglePay(){
  var err=validateCheckout(); if(err){document.getElementById('checkout-err').textContent=err;return;}
  var sub=instockCart.reduce(function(s,c){return s+c.price*c.qty;},0);
  var oz=instockCart.reduce(function(s,c){return s+c.weight*c.qty;},0);
  var ship=checkoutShipMethod==='pickup'?0:calcShipping(oz);
  var total=(sub+ship).toFixed(2);
  if(!window.PaymentRequest){alert('Google Pay is not supported here. Please use PayPal.');return;}
  var req=new PaymentRequest(
    [{supportedMethods:'https://google.com/pay',data:{environment:'TEST',apiVersion:2,apiVersionMinor:0,merchantInfo:{merchantName:'Filament Light & Magic'},allowedPaymentMethods:[{type:'CARD',parameters:{allowedAuthMethods:['PAN_ONLY','CRYPTOGRAM_3DS'],allowedCardNetworks:['MASTERCARD','VISA']},tokenizationSpecification:{type:'PAYMENT_GATEWAY',parameters:{gateway:'stripe',stripe:{version:'2018-10-31',publishableKey:'pk_test_placeholder'}}}}]}}],
    {total:{label:'Filament, Light & Magic',amount:{currency:'USD',value:total}}},
    {requestPayerEmail:true,requestPayerName:true}
  );
  req.show().then(function(result){result.complete('success');finalizeInstockOrder();}).catch(function(e){if(e.name!=='AbortError')alert('Payment could not be completed. Please try PayPal.');});
}

function finalizeInstockOrder(){
  instockCart=[]; updateInstockCartUI(); renderInstock(); closeCheckout();
  document.getElementById('instock-confirm-wrap').classList.add('open');
}

/* -- PORTFOLIO -- */
var portLabels={e:'Electronics',m:'Mechanical',c:'Cosplay & Props',a:'Artistic'};
var portClass={e:'tag-e',m:'tag-m',c:'tag-c',a:'tag-a'};

function renderPortfolio(){
  var wrap=document.getElementById('portfolio-wrap'); if(!wrap)return; wrap.innerHTML='';
  var feat=portfolioItems.filter(function(p){return p.featured;});
  if(feat.length){
    var s1=document.createElement('div'); s1.style.padding='20px 24px 0';
    s1.innerHTML='<div class="sec-title">Featured work</div>';
    var g1=document.createElement('div'); g1.className='port-grid'; g1.style.padding='0';
    feat.forEach(function(p){g1.appendChild(mkPortCard(p));});
    s1.appendChild(g1); wrap.appendChild(s1);
  }
  var s2=document.createElement('div'); s2.style.padding='16px 24px 0';
  s2.innerHTML='<div class="sec-title">All projects</div>';
  var g2=document.createElement('div'); g2.className='port-grid'; g2.style.padding='0';
  portfolioItems.forEach(function(p){g2.appendChild(mkPortCard(p));});
  s2.appendChild(g2); wrap.appendChild(s2);
  var cta=document.createElement('div'); cta.className='port-cta'; cta.style.marginTop='20px';
  cta.innerHTML='<div class="port-cta-title">Have something in mind?</div><p class="port-cta-sub">We do electronics integration, mechanical assemblies, cosplay props, and artistic pieces. If you can imagine it, we can probably print it.</p><button class="btn-primary" style="width:auto;padding:10px 24px" onclick="openQuoteModal(0)">Request a custom project</button>';
  wrap.appendChild(cta);
}

function mkPortCard(p){
  var card=document.createElement('div'); card.className='port-card';
  var hasPhoto=p.photos&&p.photos.length>0;
  card.innerHTML=
    '<div class="port-img">'+
      (hasPhoto?'<img src="'+p.photos[0].dataUrl+'" alt="'+p.name+'">':'<div class="port-img-ph">&#128444;</div>')+
    '</div>'+
    '<div class="port-body">'+
      '<div class="port-tag '+(portClass[p.cat]||'tag-a')+'">'+(portLabels[p.cat]||p.cat)+'</div>'+
      '<div class="port-name">'+p.name+'</div>'+
      '<div class="port-desc">'+p.desc+'</div>'+
      '<button class="btn-sm" onclick="openQuoteModal('+p.id+')">Request something similar</button>'+
    '</div>';
  return card;
}

function openQuoteModal(pid){
  var p=pid?portfolioItems.find(function(x){return x.id===pid;}):null;
  document.getElementById('quote-ref').value=p?p.name:'';
  document.getElementById('quote-wrap').classList.add('open');
}
function closeQuoteModal(){document.getElementById('quote-wrap').classList.remove('open');}

function submitQuote(){
  var name=document.getElementById('quote-name').value.trim();
  var email=document.getElementById('quote-email').value.trim();
  var desc=document.getElementById('quote-desc').value.trim();
  var err=document.getElementById('quote-err');
  if(!name||!email||!desc){err.textContent='Please fill in all required fields.';return;}
  console.log('QUOTE:',{name:name,email:email,type:document.getElementById('quote-type').value,ref:document.getElementById('quote-ref').value,desc:desc});
  closeQuoteModal();
  alert('Thank you! We will be in touch within 1-2 business days.');
}

/* -- EVENTS -- */
function renderEvents(){
  var wrap=document.getElementById('events-list'); if(!wrap)return; wrap.innerHTML='';
  var sorted=[].concat(events).sort(function(a,b){return new Date(a.date)-new Date(b.date);});
  if(!sorted.length){wrap.innerHTML='<div style="text-align:center;padding:60px 20px;color:var(--text3);font-size:13px">No upcoming events yet. Check back soon!</div>';return;}
  sorted.forEach(function(ev){
    var d=new Date(ev.date+'T12:00:00');
    var month=d.toLocaleString('default',{month:'short'}).toUpperCase();
    var card=document.createElement('div'); card.className='event-card';
    card.innerHTML=
      '<div class="event-date-col">'+
        '<div class="event-month">'+month+'</div>'+
        '<div class="event-day">'+d.getDate()+'</div>'+
        '<div class="event-year">'+d.getFullYear()+'</div>'+
      '</div>'+
      '<div class="event-body">'+
        (ev.livePrinting?'<div class="live-badge"><span class="live-dot"></span>Live printing</div>':'')+
        '<div class="event-name">'+ev.name+'</div>'+
        '<div class="event-loc">&#128205; '+ev.location+'</div>'+
        '<div class="event-desc">'+ev.desc+'</div>'+
        '<div class="event-actions">'+
          '<button class="btn-sm" onclick="downloadICS('+ev.id+')">&#128197; Add to calendar</button>'+
          (ev.address?'<a class="btn-sm" href="https://maps.google.com/?q='+encodeURIComponent(ev.address)+'" target="_blank" rel="noopener">&#128506; Map</a>':'')+
          (ev.url?'<a class="btn-sm" href="'+ev.url+'" target="_blank" rel="noopener">Event site</a>':'')+
        '</div>'+
      '</div>';
    wrap.appendChild(card);
  });
}

function downloadICS(id){
  var ev=events.find(function(e){return e.id===id;}); if(!ev)return;
  var d=ev.date.replace(/-/g,'');
  var ics='BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//FLM//Shop//EN\nBEGIN:VEVENT\nDTSTART:'+d+'\nDTEND:'+d+'\nSUMMARY:'+ev.name+'\nDESCRIPTION:'+ev.desc.replace(/\n/g,'\\n')+'\nLOCATION:'+(ev.address||ev.location)+'\nEND:VEVENT\nEND:VCALENDAR';
  var a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'}));
  a.download=ev.name.replace(/\s+/g,'-')+'.ics'; a.click();
}

/* -- FAQ -- */
function renderFaq(){
  var wrap=document.getElementById('faq-list'); if(!wrap)return; wrap.innerHTML='';
  faqs.forEach(function(faq){
    var item=document.createElement('div'); item.className='faq-item';
    item.innerHTML='<div class="faq-q" onclick="toggleFaq(this.parentElement)"><span>'+faq.q+'</span><span class="faq-chevron">&#8964;</span></div><div class="faq-a">'+faq.a+'</div>';
    wrap.appendChild(item);
  });
}

function toggleFaq(item){
  var wasOpen=item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(function(i){i.classList.remove('open');});
  if(!wasOpen)item.classList.add('open');
}

/* -- ADMIN CATALOG -- */
function syncCatSel(){
  var sel=document.getElementById('a-cat-sel'); if(!sel)return;
  sel.innerHTML='<option value="">-- select --</option>';
  cats.forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=c;sel.appendChild(o);});
}
function syncAdminCats(){
  var el=document.getElementById('cat-admin'); if(!el)return; el.innerHTML='';
  cats.forEach(function(c){
    var r=document.createElement('div');
    r.style.cssText='display:flex;align-items:center;justify-content:space-between;padding:5px 8px;border:1px solid var(--border);border-radius:6px;background:var(--dark3);font-size:13px;color:var(--text)';
    r.innerHTML=c+'<button class="adel" onclick="removeCat(\''+c+'\')">&#10005;</button>'; el.appendChild(r);
  });
}
function addCat(){var v=document.getElementById('new-cat').value.trim();if(!v||cats.includes(v))return;cats.push(v);document.getElementById('new-cat').value='';syncAdminCats();syncCatSel();}
function removeCat(c){if(models.some(function(m){return m.cat===c;})){alert('"'+c+'" is used by existing models.');return;}cats=cats.filter(function(x){return x!==c;});syncAdminCats();syncCatSel();}

function handleModelFile(f){if(!f)return;document.getElementById('a-fn').textContent=f.name+' ('+Math.round(f.size/1024)+'KB)';var r=new FileReader();r.onload=function(e){pendingBuf=e.target.result;};r.readAsArrayBuffer(f);}
function handlePhotos(files){pendingPhotos=[];Array.from(files).forEach(function(f){var r=new FileReader();r.onload=function(e){pendingPhotos.push({name:f.name,dataUrl:e.target.result});renderPhotoPrev();};r.readAsDataURL(f);});}
function renderPhotoPrev(){var el=document.getElementById('photo-preview');if(!el)return;el.innerHTML='';pendingPhotos.forEach(function(p,i){var item=document.createElement('div');item.className='photo-prev-item';item.innerHTML='<img src="'+p.dataUrl+'" alt="'+p.name+'"><button class="photo-prev-del" onclick="removePhoto('+i+')">&#10005;</button>';el.appendChild(item);});}
function removePhoto(i){pendingPhotos.splice(i,1);renderPhotoPrev();}

function addModel(){
  var name=document.getElementById('a-name').value.trim();
  var catSel=document.getElementById('a-cat-sel').value,catNew=document.getElementById('a-cat-new').value.trim();
  var cat=catNew||catSel;
  var price=parseFloat(document.getElementById('a-price').value);
  var type=document.getElementById('a-type').value;
  var desc=document.getElementById('a-desc').value.trim()||'Custom 3D print.';
  var feat=document.getElementById('a-feat').checked;
  var err=document.getElementById('a-err'),ok=document.getElementById('a-ok');
  err.textContent='';ok.textContent='';
  if(!name){err.textContent='Name required.';return;}
  if(!cat){err.textContent='Category required.';return;}
  if(isNaN(price)||price<0){err.textContent='Valid price required.';return;}
  if(!pendingBuf){err.textContent='Upload a model file.';return;}
  if(catNew&&!cats.includes(catNew)){cats.push(catNew);syncAdminCats();syncCatSel();}
  models.push({id:nextMid++,name:name,cat:cat,type:type,price:price,desc:desc,featured:feat,buf:pendingBuf,photos:[].concat(pendingPhotos),ts:Date.now()});
  ['a-name','a-cat-new','a-price','a-desc'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
  document.getElementById('a-cat-sel').value='';document.getElementById('a-feat').checked=false;
  document.getElementById('a-fn').textContent='';document.getElementById('photo-preview').innerHTML='';
  pendingBuf=null;pendingPhotos=[];
  ok.textContent='Added!';setTimeout(function(){ok.textContent='';},2200);
  renderAdminList();renderCatalog();
}

function renderAdminList(){
  var el=document.getElementById('admin-list');if(!el)return;el.innerHTML='';
  document.getElementById('model-cnt').textContent=models.length+' items';
  models.forEach(function(m){
    var row=document.createElement('div');row.className='arow';
    var col=m.type==='4color'?'#7ab0ff':m.type==='1color'?'#6de09a':'#cc88ff';
    var pc=m.photos?m.photos.length:0;
    row.innerHTML='<button class="astar'+(m.featured?' on':'')+'" onclick="toggleFeat('+m.id+')">&#9733;</button>'+
      (pc>0?'<img src="'+m.photos[0].dataUrl+'" alt="" style="width:28px;height:28px;border-radius:4px;object-fit:cover;border:1px solid var(--border);flex-shrink:0">':'<div style="width:28px;height:28px;border-radius:4px;background:var(--dark4);border:1px solid var(--border);flex-shrink:0"></div>')+
      '<span style="flex:1;font-size:13px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+m.name+'</span>'+
      '<span style="font-size:11px;color:var(--text3)">'+m.cat+'</span>'+
      '<span style="font-size:10px;color:'+col+';border:1px solid '+col+'33;padding:2px 7px;border-radius:20px">'+(m.type==='4color'?'4-col':m.type==='1color'?'1-col':'resin')+'</span>'+
      '<span style="font-family:Cinzel,serif;font-size:12px;color:var(--gold)">$'+m.price.toFixed(2)+'</span>'+
      '<button class="adel" onclick="delModel('+m.id+')">&#10005;</button>';
    el.appendChild(row);
  });
}
function toggleFeat(id){var m=models.find(function(x){return x.id===id;});if(m)m.featured=!m.featured;renderAdminList();renderCatalog();}
function delModel(id){if(!confirm('Remove?'))return;models=models.filter(function(m){return m.id!==id;});renderAdminList();renderCatalog();}

/* -- FILAMENT PALETTE -- */
function parseLib(file,pal){
  if(!file)return;
  var reader=new FileReader();
  reader.onload=function(e){
    var text=e.target.result;
    var ext=file.name.split('.').pop().toLowerCase();
    try{
      var rows=ext==='json'?parseLibJSON(text):parseLibCSV(text);
      pending[pal]=rows;showPrev(pal,rows);
    }catch(err){alert('Error: '+err.message);}
  };
  reader.readAsText(file);
}
function parseLibJSON(t){var raw=JSON.parse(t);var arr=Array.isArray(raw)?raw:(raw.filaments||Object.values(raw));return arr.map(function(r){return {name:(r.name||'').trim(),hex:nHex(r.hex||r.color||''),brand:(r.brand||'').trim(),material:(r.material||r.finish||'').trim()};}).filter(function(r){return r.name&&r.hex;});}
function parseLibCSV(t){var lines=t.split(/\r?\n/).filter(function(l){return l.trim();});if(lines.length<2)throw new Error('Need header row');var h=lines[0].split(',').map(function(x){return x.trim().toLowerCase().replace(/[^a-z]/g,'');});var ni=h.indexOf('name'),hi=['hex','color'].map(function(x){return h.indexOf(x);}).find(function(i){return i>=0;});var bi=h.indexOf('brand'),mi=['material','finish','mat'].map(function(x){return h.indexOf(x);}).find(function(i){return i>=0;});if(ni<0||hi===undefined)throw new Error('Need name + hex');return lines.slice(1).map(function(l){var c=l.split(',').map(function(x){return x.trim().replace(/^"|"$/g,'');});return{name:c[ni]||'',hex:nHex(c[hi]||''),brand:bi>=0?c[bi]||'':'',material:mi>=0?c[mi]||'':''};}).filter(function(r){return r.name&&r.hex;});}
function nHex(h){h=h.trim();if(!h.startsWith('#'))h='#'+h;if(/^#[0-9a-fA-F]{3}$/.test(h))h='#'+[].concat([...h.slice(1)]).map(function(c){return c+c;}).join('');return /^#[0-9a-fA-F]{6}$/.test(h)?h.toLowerCase():'';}
function showPrev(pal,rows){var isF=pal==='fdm';document.getElementById(isF?'fprev':'rprev').style.display='';document.getElementById(isF?'fprev-cnt':'rprev-cnt').textContent=rows.length+' items';var tbody=document.getElementById(isF?'fprev-body':'rprev-body');tbody.innerHTML='';rows.forEach(function(f){var tr=document.createElement('tr');tr.innerHTML='<td><div style="width:12px;height:12px;border-radius:3px;background:'+f.hex+'"></div></td><td>'+f.name+'</td><td style="color:var(--text2)">'+(f.brand||'-')+'</td><td style="font-family:monospace;font-size:10px;color:var(--text3)">'+f.hex+'</td>';tbody.appendChild(tr);});}
function confirmLib(pal){pending[pal].forEach(function(f){fils[pal].push({id:nextFid++,name:f.name,hex:f.hex,brand:f.brand,material:f.material});});pending[pal]=[];document.getElementById(pal==='fdm'?'fprev':'rprev').style.display='none';renderPal(pal);}
function cancelLib(pal){pending[pal]=[];document.getElementById(pal==='fdm'?'fprev':'rprev').style.display='none';}
function addManFil(pal){var p=pal==='fdm'?'fn':'rn';var name=document.getElementById(p+'-name').value.trim();var hex=nHex(document.getElementById(p+'-hex').value);var brand=document.getElementById(p+'-brand').value.trim();var mat=document.getElementById(p+'-mat').value.trim();if(!name)return;fils[pal].push({id:nextFid++,name:name,hex:hex,brand:brand,material:mat});['name','brand','mat'].forEach(function(f){document.getElementById(p+'-'+f).value='';});renderPal(pal);}
function clearPal(pal){if(!confirm('Clear palette?'))return;fils[pal]=[];renderPal(pal);}
function removeFil(pal,id){fils[pal]=fils[pal].filter(function(f){return f.id!==id;});renderPal(pal);}
function renderPal(pal){var el=document.getElementById(pal+'-pal');if(!el)return;el.innerHTML='';document.getElementById(pal==='fdm'?'fdm-cnt':'res-cnt').textContent=fils[pal].length;if(!fils[pal].length){el.innerHTML='<p style="font-size:12px;color:var(--text3)">No entries yet.</p>';return;}fils[pal].forEach(function(f){var r=document.createElement('div');r.className='apal-row';r.innerHTML='<div style="width:18px;height:18px;border-radius:4px;background:'+f.hex+';flex-shrink:0;border:1px solid rgba(255,255,255,.1)"></div><span style="font-size:13px;flex:1;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+f.name+'</span><span style="font-size:10px;color:var(--text3)">'+(f.brand||'')+'</span><button class="adel" onclick="removeFil(\''+pal+'\','+f.id+')">&#10005;</button>';el.appendChild(r);});}
function exportLib(pal,fmt){var data=fils[pal];var content,mime,ext;if(fmt==='json'){content=JSON.stringify(data.map(function(f){return {name:f.name,hex:f.hex,brand:f.brand,material:f.material};}),null,2);mime='application/json';ext='json';}else{content='name,hex,brand,material\n'+data.map(function(f){return [f.name,f.hex,f.brand,f.material].map(function(v){return '"'+(v||'').replace(/"/g,'""')+'"';}).join(',');}).join('\n');mime='text/csv';ext='csv';}var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:mime}));a.download='flm-'+pal+'.'+ext;a.click();}
function xtab(tid,show,h1,h2,btn){document.getElementById(tid).querySelectorAll('.apill').forEach(function(b){b.classList.remove('on');});btn.classList.add('on');[show,h1,h2].forEach(function(id,i){if(!id)return;var el=document.getElementById(id);if(el)el.style.display=i===0?'flex':'none';});}

/* -- ADMIN IN-STOCK -- */
function renderAdminInstock(){
  var el=document.getElementById('admin-instock-list');if(!el)return;el.innerHTML='';
  var cnt=document.getElementById('instock-cnt');if(cnt)cnt.textContent=instockItems.length+' items';
  instockItems.forEach(function(m){
    var row=document.createElement('div');row.className='arow';
    var pc=m.photos?m.photos.length:0;
    row.innerHTML='<button class="astar'+(m.featured?' on':'')+'" onclick="toggleInstockFeat('+m.id+')">&#9733;</button>'+
      (pc>0?'<img src="'+m.photos[0].dataUrl+'" alt="" style="width:28px;height:28px;border-radius:4px;object-fit:cover;border:1px solid var(--border);flex-shrink:0">':'<div style="width:28px;height:28px;border-radius:4px;background:var(--dark4);border:1px solid var(--border);flex-shrink:0"></div>')+
      '<span style="flex:1;font-size:13px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+m.name+'</span>'+
      '<span style="font-size:11px;color:var(--text3)">'+m.cat+'</span>'+
      '<span style="font-size:11px;color:'+(m.qty>5?'#6de09a':m.qty>0?'#f59e0b':'#f87171')+'">'+m.qty+' left</span>'+
      '<span style="font-family:Cinzel,serif;font-size:12px;color:var(--gold)">$'+m.price.toFixed(2)+'</span>'+
      '<button class="adel" onclick="delInstockItem('+m.id+')">&#10005;</button>';
    el.appendChild(row);
  });
}
function toggleInstockFeat(id){var m=instockItems.find(function(x){return x.id===id;});if(m)m.featured=!m.featured;renderAdminInstock();}
function delInstockItem(id){if(!confirm('Remove?'))return;instockItems=instockItems.filter(function(m){return m.id!==id;});renderAdminInstock();}
function handleInstockPhotos(files){pendingInstockPhotos=[];Array.from(files).forEach(function(f){var r=new FileReader();r.onload=function(e){pendingInstockPhotos.push({name:f.name,dataUrl:e.target.result});};r.readAsDataURL(f);});}
function addInstockItem(){
  var name=document.getElementById('is-name').value.trim();
  var cat=document.getElementById('is-cat').value.trim()||'General';
  var price=parseFloat(document.getElementById('is-price').value);
  var qty=parseInt(document.getElementById('is-qty').value)||0;
  var weight=parseFloat(document.getElementById('is-weight').value)||0;
  var desc=document.getElementById('is-desc').value.trim()||'';
  var feat=document.getElementById('is-feat').checked;
  var err=document.getElementById('is-err'),ok=document.getElementById('is-ok');
  err.textContent='';ok.textContent='';
  if(!name){err.textContent='Name required.';return;}
  if(isNaN(price)||price<0){err.textContent='Valid price required.';return;}
  instockItems.push({id:nextIid++,name:name,cat:cat,price:price,qty:qty,weight:weight,desc:desc,featured:feat,photos:[].concat(pendingInstockPhotos),ts:Date.now()});
  ['is-name','is-cat','is-price','is-qty','is-weight','is-desc'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
  document.getElementById('is-feat').checked=false;pendingInstockPhotos=[];
  ok.textContent='Added!';setTimeout(function(){ok.textContent='';},2000);
  renderAdminInstock();
}

/* -- ADMIN PORTFOLIO -- */
function renderAdminPortfolio(){
  var el=document.getElementById('admin-port-list');if(!el)return;el.innerHTML='';
  portfolioItems.forEach(function(p){
    var row=document.createElement('div');row.className='arow';
    var pc=p.photos?p.photos.length:0;
    row.innerHTML='<button class="astar'+(p.featured?' on':'')+'" onclick="togglePortFeat('+p.id+')">&#9733;</button>'+
      (pc>0?'<img src="'+p.photos[0].dataUrl+'" alt="" style="width:28px;height:28px;border-radius:4px;object-fit:cover;border:1px solid var(--border);flex-shrink:0">':'<div style="width:28px;height:28px;border-radius:4px;background:var(--dark4);border:1px solid var(--border);flex-shrink:0"></div>')+
      '<span style="flex:1;font-size:13px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+p.name+'</span>'+
      '<span style="font-size:11px;color:var(--text3)">'+(portLabels[p.cat]||p.cat)+'</span>'+
      '<button class="adel" onclick="delPortItem('+p.id+')">&#10005;</button>';
    el.appendChild(row);
  });
}
function togglePortFeat(id){var p=portfolioItems.find(function(x){return x.id===id;});if(p)p.featured=!p.featured;renderAdminPortfolio();}
function delPortItem(id){if(!confirm('Remove?'))return;portfolioItems=portfolioItems.filter(function(p){return p.id!==id;});renderAdminPortfolio();}
function handlePortPhotos(files){pendingPortPhotos=[];Array.from(files).forEach(function(f){var r=new FileReader();r.onload=function(e){pendingPortPhotos.push({name:f.name,dataUrl:e.target.result});};r.readAsDataURL(f);});}
function addPortItem(){
  var name=document.getElementById('port-name').value.trim();
  var cat=document.getElementById('port-cat').value;
  var desc=document.getElementById('port-desc').value.trim();
  var feat=document.getElementById('port-feat').checked;
  var err=document.getElementById('port-err');err.textContent='';
  if(!name||!desc){err.textContent='Name and description required.';return;}
  portfolioItems.push({id:nextPid++,name:name,cat:cat,desc:desc,featured:feat,photos:[].concat(pendingPortPhotos),ts:Date.now()});
  ['port-name','port-desc'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
  document.getElementById('port-feat').checked=false;pendingPortPhotos=[];
  err.style.color='#6de09a';err.textContent='Added!';setTimeout(function(){err.textContent='';err.style.color='';},2000);
  renderAdminPortfolio();
}

/* -- ADMIN EVENTS -- */
function renderAdminEvents(){
  var el=document.getElementById('admin-events-list');if(!el)return;el.innerHTML='';
  events.forEach(function(ev){
    var row=document.createElement('div');row.className='arow';
    row.innerHTML='<span style="flex:1;font-size:13px;color:var(--text)">'+ev.name+'</span>'+
      '<span style="font-size:11px;color:var(--text3)">'+ev.date+'</span>'+
      '<span style="font-size:11px;color:var(--text2)">'+ev.location+'</span>'+
      (ev.livePrinting?'<span style="font-size:10px;color:var(--gold);border:1px solid var(--border2);padding:2px 7px;border-radius:20px">Live</span>':'')+
      '<button class="adel" onclick="delEvent('+ev.id+')">&#10005;</button>';
    el.appendChild(row);
  });
}
function delEvent(id){if(!confirm('Remove event?'))return;events=events.filter(function(e){return e.id!==id;});renderAdminEvents();if(activeView==='events')renderEvents();}
function addEvent(){
  var name=document.getElementById('ev-name').value.trim();
  var date=document.getElementById('ev-date').value;
  var location=document.getElementById('ev-location').value.trim();
  var address=document.getElementById('ev-address').value.trim();
  var desc=document.getElementById('ev-desc').value.trim();
  var url=document.getElementById('ev-url').value.trim();
  var live=document.getElementById('ev-live').checked;
  var err=document.getElementById('ev-err');err.textContent='';
  if(!name||!date||!location){err.textContent='Name, date and location required.';return;}
  events.push({id:nextEid++,name:name,date:date,location:location,address:address,desc:desc,url:url,livePrinting:live,ts:Date.now()});
  ['ev-name','ev-date','ev-location','ev-address','ev-desc','ev-url'].forEach(function(id){var e=document.getElementById(id);if(e)e.value='';});
  document.getElementById('ev-live').checked=false;
  err.style.color='#6de09a';err.textContent='Added!';setTimeout(function(){err.textContent='';err.style.color='';},2000);
  renderAdminEvents();if(activeView==='events')renderEvents();
}

/* -- ADMIN FAQ -- */
function renderAdminFaq(){
  var el=document.getElementById('admin-faq-list');if(!el)return;el.innerHTML='';
  faqs.forEach(function(faq){
    var row=document.createElement('div');row.className='arow';
    row.innerHTML='<span style="flex:1;font-size:13px;color:var(--text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+faq.q+'</span>'+
      '<button class="adel" onclick="delFaq('+faq.id+')">&#10005;</button>';
    el.appendChild(row);
  });
}
function delFaq(id){if(!confirm('Remove?'))return;faqs=faqs.filter(function(f){return f.id!==id;});renderAdminFaq();if(activeView==='faq')renderFaq();}
function addFaq(){
  var q=document.getElementById('faq-q').value.trim();
  var a=document.getElementById('faq-a').value.trim();
  var err=document.getElementById('faq-err');err.textContent='';
  if(!q||!a){err.textContent='Question and answer required.';return;}
  faqs.push({id:nextFaqId++,q:q,a:a});
  document.getElementById('faq-q').value='';document.getElementById('faq-a').value='';
  err.style.color='#6de09a';err.textContent='Added!';setTimeout(function(){err.textContent='';err.style.color='';},2000);
  renderAdminFaq();if(activeView==='faq')renderFaq();
}

/* -- ADMIN SETTINGS -- */
function saveSettings(){
  shopSettings.paypalEmail=document.getElementById('set-paypal').value.trim();
  shopSettings.location=document.getElementById('set-location').value.trim()||'Wichita, KS';
  var locEl=document.getElementById('location-display');if(locEl)locEl.textContent=shopSettings.location;
  document.getElementById('settings-ok').textContent='Saved!';setTimeout(function(){document.getElementById('settings-ok').textContent='';},2000);
}

/* -- ADMIN TAB SWITCHING -- */
function showAdminTab(tab,btn){
  document.querySelectorAll('.atab').forEach(function(el){el.classList.remove('active');});
  document.querySelectorAll('.atab-btn').forEach(function(b){b.classList.remove('on');});
  document.getElementById('atab-'+tab).classList.add('active');
  btn.classList.add('on');
  if(tab==='instock')renderAdminInstock();
  if(tab==='portfolio')renderAdminPortfolio();
  if(tab==='events')renderAdminEvents();
  if(tab==='faq')renderAdminFaq();
}

/* -- INIT -- */
function init(){
  renderCatalog();
  syncCatSel();
  syncAdminCats();
  updateCartUI();
  updateInstockCartUI();
  checkAdminURL();
  loadInventory();
}
init();


var deferredPrompt;
window.addEventListener('beforeinstallprompt', function(e) {
  e.preventDefault();
  deferredPrompt = e;
  setTimeout(function() {
    if (deferredPrompt && !window.matchMedia('(display-mode:standalone)').matches) {
      showInstallBanner();
    }
  }, 30000);
});
function showInstallBanner() {
  var b = document.createElement('div');
  b.id = 'flm-install-banner';
  b.style.cssText = 'position:fixed;bottom:0;left:0;right:0;background:#161a24;border-top:1px solid #c9952a66;padding:12px 18px;display:flex;align-items:center;gap:12px;z-index:500';
  var inner = document.createElement('div');
  inner.style.flex = '1';
  inner.innerHTML = '<div style="font-family:Cinzel,serif;font-size:13px;color:#f0c040;font-weight:600">Add to Home Screen</div><div style="font-size:11px;color:#a89060">Install the FLM shop</div>';
  var btn1 = document.createElement('button');
  btn1.textContent = 'Install';
  btn1.style.cssText = 'background:#c9952a;color:#0d0f14;border:none;border-radius:6px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer';
  btn1.onclick = function() { triggerPWAInstall(); };
  var btn2 = document.createElement('button');
  btn2.innerHTML = '&times;';
  btn2.style.cssText = 'background:none;border:none;color:#6a5840;font-size:18px;cursor:pointer;padding:0 4px';
  btn2.onclick = function() { var el = document.getElementById('flm-install-banner'); if (el) el.remove(); };
  b.appendChild(inner);
  b.appendChild(btn1);
  b.appendChild(btn2);
  document.body.appendChild(b);
}
function triggerPWAInstall() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function() {
      deferredPrompt = null;
      var el = document.getElementById('flm-install-banner');
      if (el) el.remove();
    });
  }
}
