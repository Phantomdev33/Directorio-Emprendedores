/* =========================================
   THEME TOGGLE
   ========================================= */
const THEME_KEY = 'emprendeDir_theme';

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  document.querySelectorAll('.theme-toggle').forEach(btn => {
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    btn.setAttribute('aria-label', theme === 'dark' ? 'Modo claro' : 'Modo oscuro');
  });
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const preferred = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved || preferred);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* =========================================
   MOBILE MENU
   ========================================= */
function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const menu = document.querySelector('.mobile-menu');
  if (!hamburger || !menu) return;
  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    menu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    hamburger.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    menu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Abrir menú');
  }));
}

/* =========================================
   TOAST NOTIFICATIONS
   ========================================= */
function showToast(message, type = 'info', duration = 3500) {
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

/* =========================================
   MODAL HELPERS
   ========================================= */
function openModal(id) {
  const overlay = document.getElementById(id);
  if (overlay) { overlay.classList.add('open'); document.body.style.overflow = 'hidden'; }
}
function closeModal(id) {
  const overlay = document.getElementById(id);
  if (overlay) { overlay.classList.remove('open'); document.body.style.overflow = ''; }
}
function initModals() {
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(overlay.id); });
  });
  document.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.closest('.modal-overlay').id));
  });
  document.querySelectorAll('[data-modal-open]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.modalOpen));
  });
}

/* =========================================
   DATA STORE (localStorage)
   ========================================= */
const DB = {
  KEY_ENTREPRENEURS: 'ed_entrepreneurs',
  KEY_CURRENT_USER: 'ed_current_user',

  getEntrepreneurs() {
    return JSON.parse(localStorage.getItem(this.KEY_ENTREPRENEURS) || '[]');
  },
  saveEntrepreneurs(list) {
    localStorage.setItem(this.KEY_ENTREPRENEURS, JSON.stringify(list));
  },
  getEntrepreneurById(id) {
    return this.getEntrepreneurs().find(e => e.id === id) || null;
  },
  getCurrentUser() {
    const id = localStorage.getItem(this.KEY_CURRENT_USER);
    return id ? this.getEntrepreneurById(id) : null;
  },
  setCurrentUser(id) {
    localStorage.setItem(this.KEY_CURRENT_USER, id);
  },
  logout() {
    localStorage.removeItem(this.KEY_CURRENT_USER);
  },
  saveEntrepreneur(entrepreneur) {
    const list = this.getEntrepreneurs();
    const idx = list.findIndex(e => e.id === entrepreneur.id);
    if (idx >= 0) list[idx] = entrepreneur;
    else list.push(entrepreneur);
    this.saveEntrepreneurs(list);
  },
  deleteEntrepreneur(id) {
    const list = this.getEntrepreneurs().filter(e => e.id !== id);
    this.saveEntrepreneurs(list);
  },
  addProduct(entrepreneurId, product) {
    const list = this.getEntrepreneurs();
    const ent = list.find(e => e.id === entrepreneurId);
    if (!ent) return false;
    const limit = ent.plan === 'premium' ? Infinity : 5;
    if (ent.products.length >= limit) return false;
    ent.products.push({ ...product, id: crypto.randomUUID(), createdAt: Date.now() });
    this.saveEntrepreneurs(list);
    return true;
  },
  updateProduct(entrepreneurId, product) {
    const list = this.getEntrepreneurs();
    const ent = list.find(e => e.id === entrepreneurId);
    if (!ent) return;
    const idx = ent.products.findIndex(p => p.id === product.id);
    if (idx >= 0) ent.products[idx] = product;
    this.saveEntrepreneurs(list);
  },
  deleteProduct(entrepreneurId, productId) {
    const list = this.getEntrepreneurs();
    const ent = list.find(e => e.id === entrepreneurId);
    if (!ent) return;
    ent.products = ent.products.filter(p => p.id !== productId);
    this.saveEntrepreneurs(list);
  },
  seedDemoData() {
    if (this.getEntrepreneurs().length > 0) return;
    const demos = [
      {
        id: 'demo-1', name: 'Luna Accesorios', description: 'Bisutería artesanal hecha a mano con materiales naturales y de alta calidad. Cada pieza es única y está diseñada con amor.',
        category: 'Moda y Accesorios', coverPhoto: '', avatarPhoto: '', whatsapp: '5491100000001', instagram: 'luna.accesorios',
        plan: 'premium', featured: true, createdAt: Date.now(),
        products: [
          { id: 'p1', name: 'Collar de Cuarzo Rosa', price: 2500, description: 'Collar artesanal con piedra de cuarzo rosa natural. Ideal para regalar.', photo: '', createdAt: Date.now() },
          { id: 'p2', name: 'Aretes Dorados', price: 1800, description: 'Aretes chapados en oro de 18k, hipoalergénicos.', photo: '', createdAt: Date.now() },
          { id: 'p3', name: 'Pulsera Tejida', price: 1200, description: 'Pulsera tejida a mano con hilo encerado y dijes de plata.', photo: '', createdAt: Date.now() }
        ]
      },
      {
        id: 'demo-2', name: 'Sabores de Casa', description: 'Comida casera y repostería artesanal. Tortas, alfajores, masas y mucho más. Pedidos con anticipación.',
        category: 'Gastronomía', coverPhoto: '', avatarPhoto: '', whatsapp: '5491100000002', instagram: 'sabores.de.casa',
        plan: 'free', featured: false, createdAt: Date.now(),
        products: [
          { id: 'p4', name: 'Torta de Chocolate', price: 4500, description: 'Torta húmeda de chocolate con ganache. Para 10 porciones.', photo: '', createdAt: Date.now() },
          { id: 'p5', name: 'Docena de Alfajores', price: 2200, description: 'Alfajores de maicena con dulce de leche y coco.', photo: '', createdAt: Date.now() }
        ]
      },
      {
        id: 'demo-3', name: 'TechFix Soluciones', description: 'Reparación y mantenimiento de computadoras, celulares y electrodomésticos. Presupuesto sin cargo.',
        category: 'Tecnología y Servicios', coverPhoto: '', avatarPhoto: '', whatsapp: '5491100000003', instagram: 'techfix.ar',
        plan: 'premium', featured: true, createdAt: Date.now(),
        products: [
          { id: 'p6', name: 'Reparación de Pantalla', price: 8000, description: 'Cambio de pantalla para iPhone y Samsung. Garantía 3 meses.', photo: '', createdAt: Date.now() },
          { id: 'p7', name: 'Formateo y Optimización PC', price: 3500, description: 'Formateo completo, instalación de Windows y programas.', photo: '', createdAt: Date.now() },
          { id: 'p8', name: 'Recuperación de Datos', price: 5000, description: 'Recuperación de archivos de discos duros y pendrives.', photo: '', createdAt: Date.now() }
        ]
      },
      {
        id: 'demo-4', name: 'Verde Vivo Plantas', description: 'Vivero online de plantas de interior, exterior y suculentas. Envíos a domicilio y retiro en local.',
        category: 'Hogar y Jardín', coverPhoto: '', avatarPhoto: '', whatsapp: '5491100000004', instagram: 'verdevivo.plantas',
        plan: 'free', featured: false, createdAt: Date.now(),
        products: [
          { id: 'p9', name: 'Pothos Colgante', price: 900, description: 'Pothos en maceta colgante de cerámica. Ideal para interiores.', photo: '', createdAt: Date.now() },
          { id: 'p10', name: 'Set de Suculentas x5', price: 1500, description: 'Cinco suculentas variadas en macetas de barro.', photo: '', createdAt: Date.now() }
        ]
      },
      {
        id: 'demo-5', name: 'Estudio K Diseño', description: 'Diseño gráfico, branding e identidad visual para emprendimientos. Logos, packaging, redes sociales.',
        category: 'Arte y Diseño', coverPhoto: '', avatarPhoto: '', whatsapp: '5491100000005', instagram: 'estudiok.diseno',
        plan: 'premium', featured: false, createdAt: Date.now(),
        products: [
          { id: 'p11', name: 'Pack Logo Completo', price: 15000, description: 'Logo en vectores + manual de identidad visual básico.', photo: '', createdAt: Date.now() },
          { id: 'p12', name: 'Pack Redes Sociales', price: 8000, description: '10 diseños para Instagram + portada y avatar optimizados.', photo: '', createdAt: Date.now() },
          { id: 'p13', name: 'Diseño de Packaging', price: 12000, description: 'Diseño de packaging para producto físico, listo para imprimir.', photo: '', createdAt: Date.now() }
        ]
      },
      {
        id: 'demo-6', name: 'FitLife Entrenamiento', description: 'Entrenamiento personal online y presencial. Rutinas personalizadas, nutrición y seguimiento semanal.',
        category: 'Salud y Bienestar', coverPhoto: '', avatarPhoto: '', whatsapp: '5491100000006', instagram: 'fitlife.coaching',
        plan: 'free', featured: false, createdAt: Date.now(),
        products: [
          { id: 'p14', name: 'Plan Mensual Online', price: 6000, description: 'Rutina mensual personalizada + seguimiento por WhatsApp.', photo: '', createdAt: Date.now() },
          { id: 'p15', name: 'Sesión Presencial 1hs', price: 3000, description: 'Entrenamiento personalizado presencial en zona norte GBA.', photo: '', createdAt: Date.now() }
        ]
      }
    ];
    this.saveEntrepreneurs(demos);
  }
};

/* =========================================
   HELPERS
   ========================================= */
const CATEGORIES = [
  'Moda y Accesorios', 'Gastronomía', 'Tecnología y Servicios',
  'Hogar y Jardín', 'Arte y Diseño', 'Salud y Bienestar',
  'Educación y Cursos', 'Belleza y Cuidado Personal', 'Ropa y Textiles',
  'Mascotas', 'Deportes', 'Otros'
];

function categoryIcon(cat) {
  const icons = {
    'Moda y Accesorios': '💍', 'Gastronomía': '🍰', 'Tecnología y Servicios': '💻',
    'Hogar y Jardín': '🌿', 'Arte y Diseño': '🎨', 'Salud y Bienestar': '💪',
    'Educación y Cursos': '📚', 'Belleza y Cuidado Personal': '✨', 'Ropa y Textiles': '👕',
    'Mascotas': '🐾', 'Deportes': '⚽', 'Otros': '📦'
  };
  return icons[cat] || '📦';
}

function avatarInitials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

function formatPrice(price) {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(price);
}

function slugify(text) {
  return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
}

function renderEntrepreneurCard(ent) {
  const initials = avatarInitials(ent.name);
  const icon = categoryIcon(ent.category);
  const isFeatured = ent.plan === 'premium' && ent.featured;
  return `
    <article class="card entrepreneur-card" onclick="location.href='perfil.html?id=${ent.id}'" style="cursor:pointer">
      ${isFeatured ? '<div class="featured-ribbon">⭐ Destacado</div>' : ''}
      <div class="cover">
        ${ent.coverPhoto ? `<img src="${ent.coverPhoto}" alt="Portada de ${ent.name}" loading="lazy">` : ''}
        <div class="cover-overlay"></div>
        <div class="card-badges">
          <span class="badge ${ent.plan === 'premium' ? 'badge-premium' : 'badge-free'}">
            ${ent.plan === 'premium' ? '⭐ Premium' : 'Gratis'}
          </span>
        </div>
      </div>
      <div class="avatar">
        ${ent.avatarPhoto ? `<img src="${ent.avatarPhoto}" alt="${ent.name}">` : `<span>${initials}</span>`}
      </div>
      <div class="card-body">
        <h3>${ent.name}</h3>
        <p class="category">${icon} ${ent.category}</p>
        <p class="description">${ent.description}</p>
        <div class="card-footer">
          <span class="product-count">📦 ${ent.products.length} producto${ent.products.length !== 1 ? 's' : ''}</span>
          <span class="btn btn-sm btn-primary">Ver perfil →</span>
        </div>
      </div>
    </article>`;
}

function renderProductCard(product) {
  return `
    <article class="card product-card">
      <div class="product-img">
        ${product.photo ? `<img src="${product.photo}" alt="${product.name}" loading="lazy">` : '📦'}
      </div>
      <div class="product-body">
        <p class="product-name">${product.name}</p>
        <p class="product-price">${formatPrice(product.price)}</p>
        <p class="product-desc">${product.description}</p>
      </div>
    </article>`;
}

function populateCategorySelects(selector = 'select[data-categories]', addAll = false) {
  document.querySelectorAll(selector).forEach(sel => {
    const current = sel.value;
    sel.innerHTML = addAll ? '<option value="">Todas las categorías</option>' : '<option value="">Seleccioná una categoría</option>';
    CATEGORIES.forEach(cat => {
      sel.innerHTML += `<option value="${cat}" ${cat === current ? 'selected' : ''}>${categoryIcon(cat)} ${cat}</option>`;
    });
  });
}

function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

/* =========================================
   NAVBAR AUTH STATE
   ========================================= */
function updateNavAuth() {
  const user = DB.getCurrentUser();
  const authArea = document.getElementById('nav-auth');
  if (!authArea) return;
  if (user) {
    authArea.innerHTML = `
      <a href="admin.html" class="btn btn-outline btn-sm">⚙️ Mi panel</a>
      <button class="btn btn-ghost btn-sm" onclick="logoutUser()">Salir</button>`;
  } else {
    authArea.innerHTML = `
      <a href="registro.html" class="btn btn-outline btn-sm">Registrarme</a>
      <a href="registro.html#login" class="btn btn-primary btn-sm">Ingresar</a>`;
  }
}

function logoutUser() {
  DB.logout();
  showToast('Sesión cerrada', 'info');
  setTimeout(() => location.href = 'index.html', 800);
}

/* =========================================
   INIT
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
  DB.seedDemoData();
  initTheme();
  initMobileMenu();
  initModals();
  updateNavAuth();
  document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', toggleTheme));
});
