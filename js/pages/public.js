window.PublicPage = {
  render() {
    const lang = window.AppState.lang;
    const isTa = lang === 'ta';
    const categories = window.DemoSeed.categories;
    const liveTotal = 1280 + Math.max(0, window.AppState.data.complaints.length - window.DemoSeed.complaints.length);

    return `
      <header class="public-header">
        <div class="public-header-inner">
          <div class="brand-lockup" onclick="App.navigate('public', 'home')">
            <div class="brand-logo">${Icons.emblem(26)}</div>
            <div>
              <div class="brand-title">${Helpers.esc(t('appTitle'))}</div>
              <div class="brand-subtitle">${Helpers.esc(t('unionName'))}</div>
            </div>
          </div>
          <div class="public-nav-actions">
            <button class="btn btn-outline btn-sm" onclick="App.navigate('qr', 'demo')">
              ${Icons.qrCode()} <span>${Helpers.esc(t('qrDemo'))}</span>
            </button>
            <button class="btn btn-outline btn-sm" onclick="PublicPage.openDemoLoginModal()">
              ${Icons.user()} <span>${Helpers.esc(t('citizenLogin'))}</span>
            </button>
            <button class="btn btn-secondary btn-sm" onclick="App.navigate('citizen', 'track')">
              ${Icons.search()} <span>${Helpers.esc(t('trackComplaint'))}</span>
            </button>
            <button class="btn btn-primary btn-sm" onclick="App.navigate('citizen', 'register')">
              ${Icons.plusCircle()} <span>${Helpers.esc(t('registerComplaint'))}</span>
            </button>
          </div>
        </div>
      </header>

      <section class="hero-section">
        <div class="hero-inner">
          <div>
            <div class="hero-badge">
              ${Icons.shield()}
              <span>${Helpers.esc(t('heroTag'))}</span>
            </div>
            <h1 class="hero-title">${Helpers.esc(t('heroHeading'))}</h1>
            <p class="hero-subtitle">${Helpers.esc(t('heroSubheading'))}</p>
            <div class="hero-actions">
              <button class="btn btn-secondary btn-lg" onclick="App.navigate('citizen', 'register')">
                ${Icons.plusCircle()} <span>${Helpers.esc(t('registerComplaint'))}</span>
              </button>
              <button class="btn btn-outline btn-lg" style="background:rgba(255,255,255,0.12);color:#FFF;border-color:rgba(255,255,255,0.35);" onclick="App.navigate('citizen', 'track')">
                ${Icons.search()} <span>${Helpers.esc(t('trackComplaint'))}</span>
              </button>
              <button class="btn btn-outline btn-lg" style="background:rgba(255,255,255,0.06);color:#FFF;border-color:rgba(255,255,255,0.25);" onclick="App.navigate('qr', 'demo')">
                ${Icons.qrCode()} <span>${isTa ? 'ஊராட்சி QR குறியீடுகள்' : 'Panchayat QR Codes'}</span>
              </button>
            </div>
          </div>

          <div class="hero-stats-card">
            <div class="flex-between">
              <strong style="font-size:15px;">${isTa ? 'மாதிரி ஒன்றிய புள்ளிவிவரம்' : 'Panchayat Union Snapshot'}</strong>
              <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
            </div>
            <div class="hero-stat-grid">
              <div class="hero-stat-item">
                <div class="hero-stat-num">${window.AppState.data.panchayats.length}</div>
                <div class="hero-stat-lbl">${Helpers.esc(t('gramPanchayats'))}</div>
              </div>
              <div class="hero-stat-item">
                <div class="hero-stat-num">${liveTotal.toLocaleString()}</div>
                <div class="hero-stat-lbl">${Helpers.esc(t('totalComplaints'))}</div>
              </div>
              <div class="hero-stat-item">
                <div class="hero-stat-num">750+</div>
                <div class="hero-stat-lbl">${Helpers.esc(t('resolvedComplaints'))}</div>
              </div>
              <div class="hero-stat-item">
                <div class="hero-stat-num">6</div>
                <div class="hero-stat-lbl">${isTa ? 'சேவைத் துறைகள்' : 'Service Departments'}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Demonstration Portal Access -->
      <section class="landing-section">
        <div class="section-heading">
          <span class="badge badge-demo mb-2">${isTa ? 'மாதிரி அணுகல் — உள்நுழைவு தேவையில்லை' : 'PROTOTYPE ACCESS — NO LOGIN REQUIRED'}</span>
          <h2>${Helpers.esc(t('portalsShowcaseTitle'))}</h2>
          <p>${Helpers.esc(t('portalsShowcaseSub'))}</p>
        </div>
        <div class="grid-3">
          <div class="portal-access-card">
            <div class="flex-between">
              <div class="kpi-icon teal">${Icons.user()}</div>
              <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
            </div>
            <h3 style="margin:0;color:var(--primary);">${Helpers.esc(t('citizenPortal'))}</h3>
            <p class="text-muted text-sm" style="margin:0;flex:1;">
              ${isTa
                ? 'புகார் பதிவு செய்தல், புகைப்படம்/குரல் இணைப்பு, புகார் எண் பெறுதல் மற்றும் 5-படி நிலை கண்காணிப்பு.'
                : 'Explore the dashboard, submit a sample grievance with photo/voice attachments, get a demo ID, and track live timeline progress.'}
            </p>
            <button class="btn btn-secondary" onclick="App.navigate('citizen', 'dashboard')">
              <span>${isTa ? 'குடிமக்கள் போர்டலுக்குச் செல்க' : 'Enter Citizen Portal'}</span> ${Icons.arrowRight()}
            </button>
          </div>

          <div class="portal-access-card">
            <div class="flex-between">
              <div class="kpi-icon navy">${Icons.clipboardCheck()}</div>
              <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
            </div>
            <h3 style="margin:0;color:var(--primary);">${Helpers.esc(t('departmentPortal'))}</h3>
            <p class="text-muted text-sm" style="margin:0;flex:1;">
              ${isTa
                ? 'துறை அலுவலர்கள் ஒதுக்கப்பட்ட புகார்களைப் பார்த்து நிலையை புதுப்பித்தல் மற்றும் தீர்வு விவரங்களைப் பதிவு செய்தல்.'
                : 'Inspect assigned grievances by department/Panchayat, accept or mark in progress, upload resolution notes, and view reports.'}
            </p>
            <button class="btn btn-primary" onclick="App.navigate('department', 'dashboard')">
              <span>${isTa ? 'துறை போர்டலுக்குச் செல்க' : 'Enter Department Portal'}</span> ${Icons.arrowRight()}
            </button>
          </div>

          <div class="portal-access-card">
            <div class="flex-between">
              <div class="kpi-icon amber">${Icons.barChart()}</div>
              <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
            </div>
            <h3 style="margin:0;color:var(--primary);">${Helpers.esc(t('adminPortal'))}</h3>
            <p class="text-muted text-sm" style="margin:0;flex:1;">
              ${isTa
                ? '40 கிராம ஊராட்சிகளின் மைய நிர்வாகம், துறை ஒதுக்கீடு, பயனர் பட்டியல் மற்றும் பகுப்பாய்வு வரைபடங்கள்.'
                : 'Centralized oversight of all 40 Gram Panchayats, 6 departments, complaint routing, user roles, and visual analytics.'}
            </p>
            <button class="btn btn-outline" onclick="App.navigate('admin', 'dashboard')">
              <span>${isTa ? 'நிர்வாக போர்டலுக்குச் செல்க' : 'Enter Main Admin Portal'}</span> ${Icons.arrowRight()}
            </button>
          </div>
        </div>
      </section>

      <!-- Complaint Categories -->
      <section class="landing-section" style="padding-top:12px;">
        <div class="section-heading">
          <h2>${Helpers.esc(t('categoriesTitle'))}</h2>
          <p>${Helpers.esc(t('categoriesSub'))}</p>
        </div>
        <div class="grid-3">
          ${categories.map(cat => `
            <div class="card" style="padding:20px;display:flex;gap:14px;align-items:flex-start;">
              <div class="kpi-icon teal">${Icons[cat.icon]()}</div>
              <div>
                <h4 style="margin:0 0 4px;color:var(--primary);">${Helpers.esc(isTa ? cat.nameTa : cat.nameEn)}</h4>
                <p class="text-muted text-sm" style="margin:0 0 10px;">${Helpers.esc(isTa ? cat.descTa : cat.descEn)}</p>
                <button class="btn btn-ghost btn-sm" style="padding-left:0;color:var(--secondary-hover);" onclick="App.navigate('citizen', 'register', { category: '${Helpers.esc(cat.id)}' })">
                  ${isTa ? 'புகார் பதிவு செய்க →' : 'Report this issue →'}
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- How It Works -->
      <section class="landing-section" style="padding-top:12px;">
        <div class="section-heading">
          <h2>${Helpers.esc(t('howItWorksTitle'))}</h2>
          <p>${Helpers.esc(t('howItWorksSub'))}</p>
        </div>
        <div class="grid-4">
          ${[
            { n: '1', enT: 'Scan QR or Open Portal', taT: 'QR குறியீடு / இணையதளம்', enD: 'Choose your Gram Panchayat (GP 01–40) or scan the village notice-board QR code.', taD: 'உங்கள் கிராம ஊராட்சியைத் தேர்ந்தெடுக்கவும் அல்லது QR குறியீட்டை ஸ்கேன் செய்யவும்.' },
            { n: '2', enT: 'Submit Grievance', taT: 'புகார் பதிவு', enD: 'Enter issue details, attach photo, video, or voice note, and receive a Reference ID.', taD: 'புகைப்படம் அல்லது குரல் பதிவுடன் புகாரைச் சமர்ப்பித்து குறிப்பு எண்ணைப் பெறவும்.' },
            { n: '3', enT: 'Department Action', taT: 'துறை நடவடிக்கை', enD: 'Assigned Union Officer verifies, inspects the site, and updates work progress.', taD: 'துறை அலுவலர் இடத்தை ஆய்வு செய்து பணிகளை மேற்கொண்டு நிலையை புதுப்பிப்பார்.' },
            { n: '4', enT: 'Track Resolution', taT: 'தீர்வு கண்காணிப்பு', enD: 'Monitor every stage from Submitted to Resolved with transparent remarks.', taD: 'சமர்ப்பிப்பு முதல் தீர்வு வரை அனைத்து நிலைகளையும் வெளிப்படையாகப் பார்க்கவும்.' }
          ].map(s => `
            <div class="step-card">
              <div class="step-num">${s.n}</div>
              <h4 style="margin:0 0 6px;color:var(--primary);">${Helpers.esc(isTa ? s.taT : s.enT)}</h4>
              <p class="text-muted text-sm" style="margin:0;">${Helpers.esc(isTa ? s.taD : s.enD)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- Contact Info -->
      <section class="landing-section" style="padding-top:12px;">
        <div class="card" style="padding:26px;">
          <div class="grid-2" style="align-items:center;">
            <div>
              <span class="badge badge-demo mb-2">${Helpers.esc(t('demoBadge'))}</span>
              <h3 style="margin:0 0 8px;color:var(--primary);">${Helpers.esc(t('contactTitle'))}</h3>
              <p class="text-muted text-sm" style="margin:0 0 14px;">
                ${isTa
                  ? 'ஊராட்சி ஒன்றிய அலுவலகம், தலைமை சாலை, மாதிரி நகர் – 627808, தமிழ்நாடு.'
                  : 'Panchayat Union Office Complex, Main Road, Sample Block HQ – 627808, Tamil Nadu.'}
              </p>
              <div class="flex-gap text-sm">
                <span class="flex-gap">${Icons.phone()} <strong>1800-000-2400 (Demo)</strong></span>
                <span class="flex-gap">${Icons.mail()} <strong>grievance-demo@panchayat24.example</strong></span>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;gap:12px;flex-wrap:wrap;">
              <button class="btn btn-outline" onclick="App.navigate('qr', 'demo')">
                ${Icons.qrCode()} <span>${isTa ? 'அனைத்து ஊராட்சி QR குறியீடுகளைப் பார்க்க' : 'View All Panchayat QR Codes'}</span>
              </button>
              <button class="btn btn-primary" onclick="App.navigate('citizen', 'register')">
                ${Icons.plusCircle()} <span>${Helpers.esc(t('registerComplaint'))}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer class="public-footer">
        <div class="public-footer-inner">
          <div>
            <div style="font-weight:700;color:#FFF;font-size:15px;margin-bottom:4px;">${Helpers.esc(t('appTitle'))}</div>
            <div class="text-sm" style="color:#94A3B8;">${Helpers.esc(t('heroTag'))}</div>
            <div class="text-sm mt-1" style="color:#FCD34D;">${Helpers.esc(t('demoBannerText'))}</div>
          </div>
          <div class="flex-gap">
            <button class="btn btn-ghost btn-sm" style="color:#E2E8F0;" onclick="PublicPage.openLegalModal('privacy')">${Helpers.esc(t('privacyPolicy'))}</button>
            <button class="btn btn-ghost btn-sm" style="color:#E2E8F0;" onclick="PublicPage.openLegalModal('terms')">${Helpers.esc(t('termsOfUse'))}</button>
          </div>
        </div>
      </footer>
    `;
  },

  openDemoLoginModal() {
    const isTa = window.AppState.lang === 'ta';
    App.openModal(
      isTa ? 'குடிமக்கள் உள்நுழைவு (மாதிரி)' : 'Citizen Login (Prototype Demo)',
      `<div class="alert alert-warning">${Icons.alertTriangle()} <span>${isTa ? 'இது வாடிக்கையாளர் செயல்விளக்கத்திற்கான மாதிரி உள்நுழைவு. உண்மையான OTP அல்லது கடவுச்சொல் தேவையில்லை.' : 'Prototype Demonstration Only: Real OTP verification is disabled in this demo. Click below to enter as a sample citizen.'}</span></div>
       <div class="form-group mb-3">
         <label class="form-label">${Helpers.esc(t('mobileNumber'))}</label>
         <input type="text" class="form-control" value="+91 9876543210 (Sample Citizen)" readonly />
       </div>
       <div class="form-group">
         <label class="form-label">${Helpers.esc(t('gramPanchayat'))}</label>
         <input type="text" class="form-control" value="${Helpers.esc(Helpers.getGPName('GP01'))}" readonly />
       </div>`,
      `<button class="btn btn-outline" onclick="App.closeModal()">${isTa ? 'ரத்து' : 'Cancel'}</button>
       <button class="btn btn-secondary" onclick="App.closeModal(); App.navigate('citizen', 'dashboard');">${isTa ? 'மாதிரி குடிமகனாக நுழையவும்' : 'Enter Demo Citizen Portal'}</button>`
    );
  },

  openLegalModal(type) {
    const isTa = window.AppState.lang === 'ta';
    const isPrivacy = type === 'privacy';
    App.openModal(
      isPrivacy ? t('privacyPolicy') : t('termsOfUse'),
      `<div class="alert alert-info">${Icons.shield()} <span>${isTa ? 'இது UI/UX முன்மாதிரி பதிப்பு மட்டுமே.' : 'Prototype Notice: This is an interactive UI/UX demonstration website.'}</span></div>
       <p class="text-sm text-muted">
         ${isPrivacy
           ? 'No real citizen personal data, Aadhaar numbers, live OTPs, or production government records are collected or transmitted. Any sample inputs entered during demonstration are stored locally in your browser session only.'
           : 'This prototype demonstrates the proposed unified grievance management architecture for 24 Gram Panchayats. Metrics, officer names, and sample complaint records are illustrative placeholders pending client approval.'}
       </p>`,
      `<button class="btn btn-primary" onclick="App.closeModal()">OK</button>`
    );
  }
};
