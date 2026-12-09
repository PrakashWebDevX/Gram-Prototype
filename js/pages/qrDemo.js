window.QRDemoPage = {
  selectedGP: 'GP01',

  render() {
    const isTa = window.AppState.lang === 'ta';
    if (window.AppState.params.gp) {
      this.selectedGP = window.AppState.params.gp;
    }
    const gp = window.AppState.data.panchayats.find(p => p.code === this.selectedGP) || window.AppState.data.panchayats[0];
    const samplePath = `/register?gp=${gp.num}`;
    const fullDemoUrl = (window.location.protocol.startsWith('http') ? window.location.origin : 'https://panchayat24.demo') + samplePath;
    const qrSvg = window.QRGen.renderSVG(fullDemoUrl, 196);

    return `
      <div class="alert alert-teal">
        ${Icons.qrCode()}
        <div>
          <strong>${isTa ? 'கிராம ஊராட்சி QR குறியீடு செயல்விளக்கம்' : 'Panchayat-Specific QR Code Access Demonstration'}</strong><br/>
          <span class="text-sm">${isTa ? 'ஒவ்வொரு கிராம ஊராட்சிக்கும் தனித்துவமான புகார் பதிவு URL (/register?gp=01 முதல் /register?gp=40 வரை) உள்ளது.' : 'Each of the 40 Gram Panchayats has a dedicated sample QR URL (/register?gp=01 to /register?gp=40) that preselects the Panchayat in the complaint form.'}</span>
        </div>
      </div>

      <div class="grid-2" style="align-items:start;">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'ஊராட்சியைத் தேர்ந்தெடுக்கவும் (1–40)' : 'Select Gram Panchayat (GP 01 – GP 40)'}</h3>
          </div>
          <div class="card-body">
            <div class="form-group mb-3">
              <label class="form-label">${Helpers.esc(t('gramPanchayat'))}</label>
              <select class="form-control" onchange="QRDemoPage.selectGP(this.value)">
                ${window.AppState.data.panchayats.map(p => `<option value="${p.code}" ${p.code === gp.code ? 'selected' : ''}>${Helpers.esc(isTa ? p.nameTa : p.nameEn)} — /register?gp=${p.num}</option>`).join('')}
              </select>
            </div>

            <div class="text-sm font-bold mb-2" style="color:var(--primary);">${isTa ? 'விரைவுத் தேர்வு (அனைத்து 40 ஊராட்சிகள்):' : 'Quick Select All 40 Panchayats:'}</div>
            <div style="display:grid;grid-template-columns:repeat(6, minmax(0, 1fr));gap:6px;">
              ${window.AppState.data.panchayats.map(p => `
                <button class="btn ${p.code === gp.code ? 'btn-primary' : 'btn-outline'} btn-sm" style="padding:6px 4px;" onclick="QRDemoPage.selectGP('${p.code}')">
                  ${p.code}
                </button>
              `).join('')}
            </div>

            <div class="mt-4" style="background:var(--surface-muted);padding:14px;border-radius:10px;border:1px solid var(--border);">
              <div class="text-sm text-light">${isTa ? 'மாதிரி பதிவு URL:' : 'Sample Panchayat URL:'}</div>
              <div class="id-code mt-1" style="display:inline-block;font-size:14px;">${Helpers.esc(samplePath)}</div>
              <div class="mt-3 flex-gap">
                <button class="btn btn-secondary" onclick="QRDemoPage.openRegistration('${gp.code}', '${gp.num}')">
                  ${Icons.plusCircle()} <span>${isTa ? 'புகார் பதிவு பக்கத்தைத் திறக்க' : 'Open Registration Page'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="qr-poster">
          <div class="qr-poster-head">
            <div class="badge badge-demo mb-1">${Helpers.esc(t('demoBadge'))} POSTER</div>
            <div style="font-size:17px;font-weight:800;">${Helpers.esc(isTa ? gp.nameTa : gp.nameEn)}</div>
            <div style="font-size:12px;color:#CBD5E1;">${Helpers.esc(t('unionName'))}</div>
          </div>
          <div class="qr-poster-body">
            <div class="qr-svg-wrap">${qrSvg}</div>
            <div class="mt-3" style="font-weight:700;color:var(--primary);font-size:15px;">
              ${isTa ? 'புகார் பதிவு செய்ய QR குறியீட்டை ஸ்கேன் செய்யவும்' : 'Scan to Register Village Grievance'}
            </div>
            <div class="text-sm text-muted mt-1">
              ${isTa ? 'குடிநீர் • சாலை • தெருவிளக்கு • தூய்மை • வடிகால்' : 'Drinking Water • Roads • Street Lights • Sanitation • Drainage'}
            </div>
            <div class="id-code mt-3">${Helpers.esc(samplePath)}</div>
            <div class="mt-3">
              <button class="btn btn-primary btn-sm" onclick="QRDemoPage.openRegistration('${gp.code}', '${gp.num}')">
                ${isTa ? 'மாதிரி ஸ்கேன் → படிவத்தைத் திறக்க' : 'Simulate Scan → Open Form'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  selectGP(code) {
    this.selectedGP = code;
    window.AppState.params.gp = code;
    App.render();
  },

  openRegistration(gpCode, gpNum) {
    if (window.location.protocol.startsWith('http')) {
      try {
        window.history.replaceState({}, '', `/register?gp=${gpNum}`);
      } catch (e) {}
    } else {
      window.location.hash = `#/register?gp=${gpNum}`;
    }
    App.navigate('citizen', 'register', { gp: gpCode });
  }
};
