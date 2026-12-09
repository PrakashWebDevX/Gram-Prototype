window.AppState = {
  lang: 'en',
  portal: 'public',
  screen: 'home',
  params: {},
  mobileMenuOpen: false,
  data: null
};

window.App = {
  init() {
    window.AppState.data = window.DataStore.load();
    this.parseInitialRoute();
    this.setupChartTooltip();
    this.render();
    window.addEventListener('hashchange', () => {
      this.parseInitialRoute();
      this.render();
    });
  },

  parseInitialRoute() {
    const search = new URLSearchParams(window.location.search);
    const hash = window.location.hash || '';
    const gpParam = search.get('gp') || (hash.match(/gp=(\d{1,2})/i) || [])[1];
    const isRegPath = window.location.pathname.includes('/register') || hash.includes('/register');

    if (gpParam || isRegPath) {
      let gpCode = '';
      if (gpParam) {
        const num = String(parseInt(gpParam, 10)).padStart(2, '0');
        const maxGp = window.AppState.data ? window.AppState.data.panchayats.length : 40;
        if (parseInt(num, 10) >= 1 && parseInt(num, 10) <= maxGp) {
          gpCode = `GP${num}`;
        }
      }
      window.AppState.portal = 'citizen';
      window.AppState.screen = 'register';
      window.AppState.params = gpCode ? { gp: gpCode } : {};
    }
  },

  navigate(portal, screen, params = {}) {
    window.AppState.portal = portal;
    window.AppState.screen = screen;
    window.AppState.params = params;
    window.AppState.mobileMenuOpen = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    this.render();
  },

  setLang(lang) {
    window.AppState.lang = lang;
    document.documentElement.lang = lang === 'ta' ? 'ta' : 'en';
    this.render();
  },

  toggleMobileMenu() {
    window.AppState.mobileMenuOpen = !window.AppState.mobileMenuOpen;
    const sb = document.getElementById('portal-sidebar');
    const bd = document.getElementById('sidebar-backdrop');
    if (sb) sb.classList.toggle('open', window.AppState.mobileMenuOpen);
    if (bd) bd.classList.toggle('open', window.AppState.mobileMenuOpen);
  },

  getNavItems(portal) {
    if (portal === 'citizen') {
      return [
        { screen: 'dashboard', label: t('dashboard'), icon: 'dashboard' },
        { screen: 'register', label: t('registerComplaint'), icon: 'plusCircle' },
        { screen: 'track', label: t('trackComplaint'), icon: 'search' },
        { screen: 'history', label: t('complaintHistory'), icon: 'history', badge: window.AppState.data.complaints.length },
        { screen: 'profile', label: t('citizenProfile'), icon: 'user' },
        { portal: 'qr', screen: 'demo', label: t('qrDemo'), icon: 'qrCode' }
      ];
    }
    if (portal === 'department') {
      return [
        { screen: 'dashboard', label: t('deptDashboard'), icon: 'dashboard' },
        { screen: 'assigned', label: t('assignedComplaints'), icon: 'clipboardCheck', badge: window.AppState.data.complaints.length },
        { screen: 'details', label: t('complaintDetails'), icon: 'fileText' },
        { screen: 'resolution', label: t('resolutionUpdate'), icon: 'checkCircle' },
        { screen: 'reports', label: t('departmentReports'), icon: 'barChart' }
      ];
    }
    if (portal === 'admin') {
      return [
        { screen: 'dashboard', label: t('adminDashboard'), icon: 'dashboard' },
        { screen: 'panchayats', label: t('panchayatMgmt'), icon: 'mapPin', badge: window.AppState.data.panchayats.length },
        { screen: 'departments', label: t('departmentMgmt'), icon: 'building', badge: 6 },
        { screen: 'complaints', label: t('complaintMgmt'), icon: 'fileText', badge: window.AppState.data.complaints.length },
        { screen: 'users', label: t('userMgmt'), icon: 'users' },
        { screen: 'reports', label: t('reportsAnalytics'), icon: 'barChart' },
        { screen: 'settings', label: t('appSettings'), icon: 'settings' },
        { portal: 'qr', screen: 'demo', label: t('qrDemo'), icon: 'qrCode' }
      ];
    }
    return [
      { portal: 'qr', screen: 'demo', label: t('qrDemo'), icon: 'qrCode' },
      { portal: 'citizen', screen: 'register', label: t('registerComplaint'), icon: 'plusCircle' },
      { portal: 'public', screen: 'home', label: t('publicHome'), icon: 'home' }
    ];
  },

  renderDemoBanner() {
    const p = window.AppState.portal;
    const lang = window.AppState.lang;
    return `
      <div class="demo-banner">
        <div class="demo-banner-left">
          <span class="demo-pill">${Icons.shield()} ${Helpers.esc(t('demoBadge'))}</span>
          <span>${Helpers.esc(t('demoBannerText'))}</span>
        </div>
        <div class="demo-banner-right">
          <div class="portal-switcher" role="navigation" aria-label="Portal Switcher">
            <button class="portal-switch-btn ${p === 'public' ? 'active' : ''}" onclick="App.navigate('public', 'home')">
              ${Icons.home()} <span>${Helpers.esc(t('publicHome'))}</span>
            </button>
            <button class="portal-switch-btn ${p === 'citizen' ? 'active' : ''}" onclick="App.navigate('citizen', 'dashboard')">
              ${Icons.user()} <span>${Helpers.esc(t('citizenPortal'))}</span>
            </button>
            <button class="portal-switch-btn ${p === 'department' ? 'active' : ''}" onclick="App.navigate('department', 'dashboard')">
              ${Icons.clipboardCheck()} <span>${Helpers.esc(t('departmentPortal'))}</span>
            </button>
            <button class="portal-switch-btn ${p === 'admin' ? 'active' : ''}" onclick="App.navigate('admin', 'dashboard')">
              ${Icons.barChart()} <span>${Helpers.esc(t('adminPortal'))}</span>
            </button>
            <button class="portal-switch-btn ${p === 'qr' ? 'active' : ''}" onclick="App.navigate('qr', 'demo')">
              ${Icons.qrCode()} <span>QR</span>
            </button>
          </div>
          <div class="lang-toggle" aria-label="Language Switcher">
            <button class="lang-btn ${lang === 'en' ? 'active' : ''}" onclick="App.setLang('en')">EN</button>
            <button class="lang-btn ${lang === 'ta' ? 'active' : ''}" onclick="App.setLang('ta')">தமிழ்</button>
          </div>
        </div>
      </div>
    `;
  },

  renderPortalShell(contentHtml) {
    const portal = window.AppState.portal;
    const screen = window.AppState.screen;
    const navItems = this.getNavItems(portal);
    const activeItem = navItems.find(n => (n.portal || portal) === portal && n.screen === screen) || navItems[0];

    const portalLabels = {
      citizen: { badge: 'Citizen Portal (Demo)', user: 'Ramesh Kumar', initials: 'RK', role: 'Citizen • GP 01' },
      department: { badge: 'Department Portal (Demo)', user: 'Er. S. Malathi', initials: 'SM', role: 'Dept. Officer' },
      admin: { badge: 'Main Admin Portal (Demo)', user: 'Block Dev. Officer', initials: 'BA', role: 'Main Admin' },
      qr: { badge: 'QR Code Demo', user: 'Demo Presenter', initials: 'QR', role: `${window.AppState.data.panchayats.length} Panchayats` }
    };
    const meta = portalLabels[portal] || portalLabels.citizen;

    return `
      <div class="portal-shell">
        <div id="sidebar-backdrop" class="sidebar-backdrop" onclick="App.toggleMobileMenu()"></div>
        <aside id="portal-sidebar" class="sidebar ${window.AppState.mobileMenuOpen ? 'open' : ''}">
          <div class="sidebar-header">
            <div class="sidebar-portal-badge">${Helpers.esc(meta.badge)}</div>
            <div class="sidebar-brand" style="cursor:pointer;" onclick="App.navigate('public', 'home')">
              <div class="brand-logo" style="width:38px;height:38px;">${Icons.emblem(22)}</div>
              <div>
                <div class="sidebar-brand-title">${Helpers.esc(t('appShort'))}</div>
                <div class="sidebar-brand-sub">${Helpers.esc(t('unionName'))}</div>
              </div>
            </div>
          </div>

          <nav class="sidebar-nav">
            <div class="nav-section-label">${Helpers.esc(t(portal === 'qr' ? 'qrDemo' : portal + 'Portal'))}</div>
            ${navItems.map(item => {
              const targetPortal = item.portal || portal;
              const isActive = targetPortal === portal && item.screen === screen;
              return `
                <button class="nav-item ${isActive ? 'active' : ''}" onclick="App.navigate('${targetPortal}', '${item.screen}')">
                  ${Icons[item.icon]()}
                  <span>${Helpers.esc(item.label)}</span>
                  ${item.badge !== undefined ? `<span class="nav-badge">${item.badge}</span>` : ''}
                </button>
              `;
            }).join('')}

            <div class="nav-section-label mt-3">Quick Links</div>
            <button class="nav-item" onclick="App.navigate('public', 'home')">
              ${Icons.home()} <span>${Helpers.esc(t('publicHome'))}</span>
            </button>
          </nav>

          <div class="sidebar-footer">
            <div>Prototype v1.0 • Demo Data</div>
            <button class="btn btn-ghost btn-sm mt-1" style="color:#FCD34D;padding-left:0;" onclick="App.resetAllDemoData()">
              ${Icons.refresh()} <span>${Helpers.esc(t('resetDemoData'))}</span>
            </button>
          </div>
        </aside>

        <div class="portal-main">
          <header class="portal-topbar">
            <div class="topbar-left">
              <button class="mobile-menu-btn" onclick="App.toggleMobileMenu()" aria-label="Toggle Menu">
                ${Icons.menu()}
              </button>
              <div class="topbar-title-group">
                <h1>${Helpers.esc(activeItem ? activeItem.label : t('appTitle'))}</h1>
                <div class="topbar-breadcrumb">${Helpers.esc(meta.badge)} • ${window.AppState.data.panchayats.length} Gram Panchayats</div>
              </div>
            </div>
            <div class="topbar-right">
              <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
              <div class="user-chip">
                <div class="user-avatar">${Helpers.esc(meta.initials)}</div>
                <span class="user-chip-name">${Helpers.esc(meta.user)}</span>
              </div>
            </div>
          </header>

          <main class="portal-content">
            ${contentHtml}
          </main>
        </div>
      </div>
    `;
  },

  render() {
    const root = document.getElementById('app');
    const portal = window.AppState.portal;
    const screen = window.AppState.screen;

    let bodyHtml = '';
    if (portal === 'public') {
      bodyHtml = window.PublicPage.render();
    } else if (portal === 'citizen') {
      bodyHtml = this.renderPortalShell(window.CitizenPage.render(screen));
    } else if (portal === 'department') {
      bodyHtml = this.renderPortalShell(window.DepartmentPage.render(screen));
    } else if (portal === 'admin') {
      bodyHtml = this.renderPortalShell(window.AdminPage.render(screen));
    } else if (portal === 'qr') {
      bodyHtml = this.renderPortalShell(window.QRDemoPage.render());
    }

    root.innerHTML = this.renderDemoBanner() + bodyHtml;
  },

  showComplaintModal(id) {
    const c = window.AppState.data.complaints.find(x => x.id === id);
    if (!c) return;
    this.openModal(
      `Complaint Details — ${c.id}`,
      `<div class="flex-gap mb-3">
         ${Helpers.statusBadge(c.status)}
         ${Helpers.priorityBadge(c.priority)}
         <span class="badge badge-demo">${Helpers.esc(c.submittedDate)}</span>
       </div>
       <h4 style="margin:0 0 8px;color:var(--primary);">${Helpers.esc(c.title)}</h4>
       <p class="text-sm text-muted">${Helpers.esc(c.description)}</p>
       <div class="grid-2 text-sm mb-3" style="background:var(--surface-muted);padding:12px;border-radius:8px;border:1px solid var(--border);gap:8px;">
         <div><strong>Citizen:</strong> ${Helpers.esc(c.citizenName)} (${Helpers.maskPhone(c.mobile)})</div>
         <div><strong>Gram Panchayat:</strong> ${Helpers.esc(Helpers.getGPName(c.gpCode))}</div>
         <div><strong>Category:</strong> ${Helpers.esc(Helpers.getCatName(c.category))}</div>
         <div><strong>Department:</strong> ${Helpers.esc(Helpers.getDeptName(c.departmentId))}</div>
         <div><strong>Village / Ward:</strong> ${Helpers.esc(c.village)} (Ward ${Helpers.esc(c.ward)})</div>
         <div><strong>Location:</strong> ${Helpers.esc(c.location)}</div>
       </div>
       <div class="text-sm"><strong>Remarks:</strong> ${Helpers.esc(c.remarks)}</div>`,
      `<button class="btn btn-outline" onclick="App.closeModal()">Close</button>
       <button class="btn btn-secondary" onclick="App.closeModal(); CitizenPage.trackSpecific('${c.id}');">Track Timeline</button>`
    );
  },

  openModal(title, bodyHtml, footerHtml = '') {
    const modalRoot = document.getElementById('modal-root');
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) App.closeModal()">
        <div class="modal-card" role="dialog" aria-modal="true">
          <div class="modal-header">
            <h3>${Helpers.esc(title)}</h3>
            <button class="btn btn-ghost btn-sm" onclick="App.closeModal()" aria-label="Close">${Icons.x()}</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
        </div>
      </div>
    `;
  },

  closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  },

  toast(message, type = 'info') {
    const root = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    root.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  },

  resetAllDemoData() {
    window.AppState.data = window.DataStore.reset();
    this.toast('Demo data reset to initial seed.', 'success');
    this.render();
  },

  setupChartTooltip() {
    const tip = document.createElement('div');
    tip.className = 'chart-tooltip';
    document.body.appendChild(tip);

    document.addEventListener('mousemove', e => {
      const target = e.target.closest ? e.target.closest('.chart-hover') : null;
      if (target && target.dataset.tip) {
        tip.textContent = target.dataset.tip;
        tip.style.display = 'block';
        tip.style.left = `${e.clientX + 12}px`;
        tip.style.top = `${e.clientY - 28}px`;
      } else {
        tip.style.display = 'none';
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
