window.CitizenPage = {
  voiceTimer: null,
  voiceSeconds: 0,
  isRecording: false,
  draftMedia: { photo: null, photoUrl: null, video: null, voice: null, location: '' },

  render(screen) {
    switch (screen) {
      case 'register': return this.renderRegister();
      case 'submitted': return this.renderSubmitted();
      case 'track': return this.renderTrack();
      case 'history': return this.renderHistory();
      case 'profile': return this.renderProfile();
      case 'dashboard':
      default: return this.renderDashboard();
    }
  },

  renderDashboard() {
    const isTa = window.AppState.lang === 'ta';
    const all = window.AppState.data.complaints;
    const total = all.length;
    const resolved = all.filter(c => c.status === 'Resolved').length;
    const pending = all.filter(c => c.status !== 'Resolved' && c.status !== 'Rejected').length;
    const recent = all.slice(0, 5);

    return `
      <div class="card mb-4" style="background:linear-gradient(120deg, #0F2A4A 0%, #16486B 100%);color:#FFF;border:none;">
        <div class="card-body flex-between">
          <div>
            <span class="badge badge-demo mb-2">${Helpers.esc(t('demoBadge'))} — ${isTa ? 'குடிமக்கள் போர்டல்' : 'Citizen Portal'}</span>
            <h2 style="margin:0 0 6px;font-size:22px;">${Helpers.esc(t('welcomeCitizen'))}</h2>
            <p style="margin:0;color:#CBD5E1;font-size:14px;">${Helpers.esc(t('welcomeCitizenSub'))}</p>
          </div>
          <div class="flex-gap">
            <button class="btn btn-secondary" onclick="App.navigate('citizen', 'register')">
              ${Icons.plusCircle()} <span>${Helpers.esc(t('registerComplaint'))}</span>
            </button>
            <button class="btn btn-outline" style="background:rgba(255,255,255,0.12);color:#FFF;border-color:rgba(255,255,255,0.35);" onclick="App.navigate('citizen', 'track')">
              ${Icons.search()} <span>${Helpers.esc(t('trackComplaint'))}</span>
            </button>
          </div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('totalComplaints'))}</div>
            <div class="kpi-value">${total}</div>
            <div class="kpi-meta">${isTa ? 'மாதிரி பதிவுகள்' : 'Sample + submitted records'}</div>
          </div>
          <div class="kpi-icon navy">${Icons.fileText()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('pendingComplaints'))}</div>
            <div class="kpi-value" style="color:var(--pending);">${pending}</div>
            <div class="kpi-meta">${isTa ? 'நடவடிக்கையில் உள்ளவை' : 'Submitted / Assigned / In Progress'}</div>
          </div>
          <div class="kpi-icon amber">${Icons.clock()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('resolvedComplaints'))}</div>
            <div class="kpi-value" style="color:var(--success);">${resolved}</div>
            <div class="kpi-meta">${isTa ? 'வெற்றிகரமாக தீர்க்கப்பட்டது' : 'Completed & closed'}</div>
          </div>
          <div class="kpi-icon green">${Icons.checkCircle()}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${Helpers.esc(t('recentComplaints'))}</h3>
            <div class="card-subtitle">${isTa ? 'சமீபத்திய மாதிரி புகார் பட்டியல்' : 'Latest demonstration grievance records'}</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="App.navigate('citizen', 'history')">
            ${isTa ? 'அனைத்தையும் பார்க்க' : 'View Full History'}
          </button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>${Helpers.esc(t('complaintCategory'))}</th>
                <th>${Helpers.esc(t('gramPanchayat'))}</th>
                <th>${Helpers.esc(t('submissionDate'))}</th>
                <th>${Helpers.esc(t('currentStatus'))}</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${recent.map(c => `
                <tr>
                  <td><span class="id-code">${Helpers.esc(c.id)}</span></td>
                  <td>
                    <div style="font-weight:600;">${Helpers.esc(Helpers.getCatName(c.category))}</div>
                    <div class="text-sm text-light">${Helpers.esc(c.title)}</div>
                  </td>
                  <td>${Helpers.esc(Helpers.getGPName(c.gpCode))}</td>
                  <td>${Helpers.esc(c.submittedDate)}</td>
                  <td>${Helpers.statusBadge(c.status)}</td>
                  <td>
                    <button class="btn btn-outline btn-sm" onclick="CitizenPage.trackSpecific('${Helpers.esc(c.id)}')">
                      ${Icons.search()} <span>${isTa ? 'கண்காணிக்க' : 'Track'}</span>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderRegister() {
    const isTa = window.AppState.lang === 'ta';
    const preGP = window.AppState.params.gp || '';
    const preCat = window.AppState.params.category || '';
    const panchayats = window.AppState.data.panchayats;
    const categories = window.DemoSeed.categories;

    return `
      ${preGP ? `
        <div class="alert alert-teal">
          ${Icons.qrCode()}
          <div>
            <strong>${isTa ? 'QR குறியீடு மூலம் தேர்ந்தெடுக்கப்பட்ட ஊராட்சி:' : 'Preselected via Panchayat QR Code:'} ${Helpers.esc(Helpers.getGPName(preGP))}</strong><br/>
            <span class="text-sm">${isTa ? 'கீழே உள்ள பட்டியலில் ஊராட்சியை சரிபார்க்கலாம் அல்லது மாற்றலாம்.' : `Loaded from URL (/register?gp=${preGP.replace('GP', '')}). You can verify or change the Gram Panchayat below.`}</span>
          </div>
        </div>` : ''}

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.plusCircle()} <span>${Helpers.esc(t('regFormTitle'))}</span></h2>
            <div class="card-subtitle">${Helpers.esc(t('regFormSub'))}</div>
          </div>
          <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
        </div>

        <form id="complaint-form" class="card-body" onsubmit="CitizenPage.handleSubmit(event)" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label" for="f-name">${Helpers.esc(t('citizenName'))} <span class="required-star">*</span></label>
              <input id="f-name" name="citizenName" type="text" class="form-control" placeholder="${isTa ? 'எ.கா: ரமேஷ் குமார்' : 'e.g. Ramesh Kumar'}" />
              <div class="field-error" id="err-citizenName"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-mobile">${Helpers.esc(t('mobileNumber'))} <span class="required-star">*</span></label>
              <input id="f-mobile" name="mobile" type="tel" inputmode="numeric" maxlength="10" class="form-control" placeholder="9876543210" />
              <div class="field-error" id="err-mobile"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-gp">${Helpers.esc(t('gramPanchayat'))} <span class="required-star">*</span></label>
              <select id="f-gp" name="gpCode" class="form-control">
                <option value="">${Helpers.esc(t('selectGP'))}</option>
                ${panchayats.map(p => `<option value="${p.code}" ${preGP === p.code ? 'selected' : ''}>${Helpers.esc(isTa ? p.nameTa : p.nameEn)}</option>`).join('')}
              </select>
              <div class="field-error" id="err-gpCode"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-village">${Helpers.esc(t('villageLocality'))} <span class="required-star">*</span></label>
              <input id="f-village" name="village" type="text" class="form-control" placeholder="${isTa ? 'எ.கா: வடக்கு ரத வீதி' : 'e.g. North Car Street'}" />
              <div class="field-error" id="err-village"></div>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-ward">${Helpers.esc(t('wardNumber'))}</label>
              <select id="f-ward" name="ward" class="form-control">
                <option value="">${isTa ? '-- விருப்பம் --' : '-- Optional --'}</option>
                ${Array.from({ length: 15 }, (_, i) => {
                  const w = String(i + 1).padStart(2, '0');
                  return `<option value="${w}">${isTa ? 'வார்டு' : 'Ward'} ${w}</option>`;
                }).join('')}
              </select>
            </div>

            <div class="form-group">
              <label class="form-label" for="f-cat">${Helpers.esc(t('complaintCategory'))} <span class="required-star">*</span></label>
              <select id="f-cat" name="category" class="form-control">
                <option value="">${Helpers.esc(t('selectCategory'))}</option>
                ${categories.map(c => `<option value="${c.id}" ${preCat === c.id ? 'selected' : ''}>${Helpers.esc(isTa ? c.nameTa : c.nameEn)}</option>`).join('')}
              </select>
              <div class="field-error" id="err-category"></div>
            </div>

            <div class="form-group full">
              <label class="form-label" for="f-title">${Helpers.esc(t('complaintTitle'))} <span class="required-star">*</span></label>
              <input id="f-title" name="title" type="text" class="form-control" placeholder="${isTa ? 'எ.கா: வார்டு 4 குடிநீர் குழாய் உடைப்பு' : 'e.g. Drinking water pipeline leakage near Ward 4 junction'}" />
              <div class="field-error" id="err-title"></div>
            </div>

            <div class="form-group full">
              <label class="form-label" for="f-desc">${Helpers.esc(t('complaintDescription'))} <span class="required-star">*</span></label>
              <textarea id="f-desc" name="description" class="form-control" placeholder="${isTa ? 'பிரச்சனையை விரிவாகக் குறிப்பிடவும்...' : 'Describe the exact issue, duration, and nearby landmark...'}"></textarea>
              <div class="field-error" id="err-description"></div>
            </div>

            <!-- Upload Photo -->
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('uploadPhoto'))}</label>
              <div class="media-box">
                <div class="flex-between">
                  <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                    ${Icons.camera()} <span>${isTa ? 'புகைப்படம் தேர்வு' : 'Choose Photo'}</span>
                    <input type="file" accept="image/*" style="display:none;" onchange="CitizenPage.onPhotoSelect(event)" />
                  </label>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="CitizenPage.attachSamplePhoto()">
                    ${isTa ? 'மாதிரி புகைப்படம்' : 'Use Sample Photo'}
                  </button>
                </div>
                <div id="photo-preview" class="text-sm text-light mt-2">
                  ${this.draftMedia.photo ? `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.photo)}</span>` : (isTa ? 'புகைப்படம் இணைக்கப்படவில்லை (மாதிரி)' : 'No photo selected (optional demo upload)')}
                </div>
              </div>
            </div>

            <!-- Upload Video -->
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('uploadVideo'))}</label>
              <div class="media-box">
                <div class="flex-between">
                  <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                    ${Icons.video()} <span>${isTa ? 'வீடியோ தேர்வு' : 'Choose Video'}</span>
                    <input type="file" accept="video/*" style="display:none;" onchange="CitizenPage.onVideoSelect(event)" />
                  </label>
                  <button type="button" class="btn btn-ghost btn-sm" onclick="CitizenPage.attachSampleVideo()">
                    ${isTa ? 'மாதிரி வீடியோ' : 'Use Sample Clip'}
                  </button>
                </div>
                <div id="video-preview" class="text-sm text-light mt-2">
                  ${this.draftMedia.video ? `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.video)}</span>` : (isTa ? 'வீடியோ இணைக்கப்படவில்லை (மாதிரி)' : 'No video selected (optional demo upload)')}
                </div>
              </div>
            </div>

            <!-- Voice Recording Demo -->
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('voiceRecording'))}</label>
              <div class="media-box voice-recorder">
                <div class="flex-gap">
                  <button type="button" id="voice-rec-btn" class="btn btn-outline btn-sm" onclick="CitizenPage.toggleVoiceRecording()">
                    ${Icons.mic()} <span id="voice-btn-lbl">${this.isRecording ? (isTa ? 'நிறுத்து' : 'Stop') : (isTa ? 'குரல் பதிவு' : 'Record Voice')}</span>
                  </button>
                  <div id="voice-waves" class="wave-bars ${this.isRecording ? 'recording' : ''}">
                    <span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span><span class="wave-bar"></span>
                  </div>
                </div>
                <span id="voice-status" class="text-sm text-muted">
                  ${this.draftMedia.voice ? `✓ ${Helpers.esc(this.draftMedia.voice)}` : (isTa ? '00:00 (மாதிரி)' : '00:00 (Demo Audio)')}
                </span>
              </div>
            </div>

            <!-- Location Selector -->
            <div class="form-group">
              <label class="form-label" for="f-loc">${Helpers.esc(t('locationSelector'))}</label>
              <div style="display:flex;gap:8px;">
                <input id="f-loc" name="location" type="text" class="form-control" value="${Helpers.esc(this.draftMedia.location)}" placeholder="${isTa ? 'அடையாளம் அல்லது GPS தேர்வு' : 'Landmark or pick demo GPS pin'}" />
                <button type="button" class="btn btn-outline btn-sm" onclick="CitizenPage.pickDemoLocation()" title="Set demo location">
                  ${Icons.mapPin()} <span>${isTa ? 'இடம்' : 'Pin'}</span>
                </button>
              </div>
            </div>
          </div>

          <div class="flex-between mt-4 pt-3" style="border-top:1px solid var(--border);padding-top:16px;">
            <button type="button" class="btn btn-ghost" onclick="CitizenPage.fillSampleComplaint()">
              ${isTa ? 'மாதிரி விவரம் நிரப்புக' : 'Auto-fill Sample Grievance'}
            </button>
            <div class="flex-gap">
              <button type="reset" class="btn btn-outline" onclick="CitizenPage.clearDraftMedia()">${Helpers.esc(t('resetForm'))}</button>
              <button type="submit" class="btn btn-primary btn-lg">
                ${Icons.checkCircle()} <span>${Helpers.esc(t('submitComplaint'))}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    `;
  },

  onPhotoSelect(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    this.draftMedia.photo = `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`;
    const el = document.getElementById('photo-preview');
    if (el) el.innerHTML = `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.photo)}</span>`;
  },

  attachSamplePhoto() {
    this.draftMedia.photo = 'sample_field_issue_photo.jpg (Demo)';
    const el = document.getElementById('photo-preview');
    if (el) el.innerHTML = `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.photo)}</span>`;
  },

  onVideoSelect(e) {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    this.draftMedia.video = `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`;
    const el = document.getElementById('video-preview');
    if (el) el.innerHTML = `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.video)}</span>`;
  },

  attachSampleVideo() {
    this.draftMedia.video = 'sample_site_walkthrough.mp4 (Demo)';
    const el = document.getElementById('video-preview');
    if (el) el.innerHTML = `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.video)}</span>`;
  },

  toggleVoiceRecording() {
    const isTa = window.AppState.lang === 'ta';
    if (this.isRecording) {
      clearInterval(this.voiceTimer);
      this.isRecording = false;
      this.draftMedia.voice = `demo_voice_note_${this.voiceSeconds || 5}s.webm`;
      const waves = document.getElementById('voice-waves');
      const lbl = document.getElementById('voice-btn-lbl');
      const st = document.getElementById('voice-status');
      if (waves) waves.classList.remove('recording');
      if (lbl) lbl.textContent = isTa ? 'மீண்டும் பதிவு' : 'Re-record';
      if (st) st.innerHTML = `<span style="color:var(--success-text);font-weight:600;">✓ ${Helpers.esc(this.draftMedia.voice)}</span>`;
    } else {
      this.isRecording = true;
      this.voiceSeconds = 0;
      const waves = document.getElementById('voice-waves');
      const lbl = document.getElementById('voice-btn-lbl');
      const st = document.getElementById('voice-status');
      if (waves) waves.classList.add('recording');
      if (lbl) lbl.textContent = isTa ? 'நிறுத்து' : 'Stop';
      this.voiceTimer = setInterval(() => {
        this.voiceSeconds++;
        const s = String(this.voiceSeconds).padStart(2, '0');
        if (st) st.textContent = `00:${s} (Recording...)`;
        if (this.voiceSeconds >= 15) this.toggleVoiceRecording();
      }, 1000);
    }
  },

  pickDemoLocation() {
    const gpSelect = document.getElementById('f-gp');
    const gp = gpSelect && gpSelect.value ? gpSelect.value : 'GP01';
    const locInput = document.getElementById('f-loc');
    const val = `Near Panchayat Office, ${gp} (Demo Pin: 8.86°N, 77.50°E)`;
    this.draftMedia.location = val;
    if (locInput) locInput.value = val;
    App.toast('Demo location pin selected.', 'success');
  },

  fillSampleComplaint() {
    const form = document.getElementById('complaint-form');
    if (!form) return;
    form.citizenName.value = 'Selvi M.';
    form.mobile.value = '9876501234';
    if (!form.gpCode.value) form.gpCode.value = 'GP02';
    form.village.value = 'South Street, Arulampadi';
    form.ward.value = '06';
    if (!form.category.value) form.category.value = 'Drinking Water';
    form.title.value = 'Overhead tank supply valve jammed since morning';
    form.description.value = 'Morning drinking water supply did not reach South Street Ward 6 due to a jammed distribution gate valve near the overhead tank.';
    this.attachSamplePhoto();
    this.pickDemoLocation();
  },

  clearDraftMedia() {
    if (this.isRecording) {
      clearInterval(this.voiceTimer);
      this.isRecording = false;
    }
    this.draftMedia = { photo: null, photoUrl: null, video: null, voice: null, location: '' };
  },

  handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      citizenName: form.citizenName.value.trim(),
      mobile: form.mobile.value.replace(/\s+/g, ''),
      gpCode: form.gpCode.value,
      village: form.village.value.trim(),
      ward: form.ward.value,
      category: form.category.value,
      title: form.title.value.trim(),
      description: form.description.value.trim(),
      location: form.location.value.trim()
    };

    const errors = {};
    if (!data.citizenName) errors.citizenName = t('validation.nameReq');
    if (!/^\d{10}$/.test(data.mobile)) errors.mobile = t('validation.mobileReq');
    if (!data.gpCode) errors.gpCode = t('validation.gpReq');
    if (!data.village) errors.village = t('validation.villageReq');
    if (!data.category) errors.category = t('validation.catReq');
    if (!data.title) errors.title = t('validation.titleReq');
    if (data.description.length < 10) errors.description = t('validation.descReq');

    ['citizenName', 'mobile', 'gpCode', 'village', 'category', 'title', 'description'].forEach(k => {
      const errEl = document.getElementById(`err-${k}`);
      const inp = form[k];
      if (errEl) errEl.textContent = errors[k] || '';
      if (inp) inp.classList.toggle('error', Boolean(errors[k]));
    });

    if (Object.keys(errors).length > 0) {
      App.toast(window.AppState.lang === 'ta' ? 'படிவத்தில் உள்ள பிழைகளை சரிசெய்யவும்.' : 'Please fix the highlighted validation errors.', 'warning');
      return;
    }

    const catObj = window.DemoSeed.categories.find(c => c.id === data.category);
    const newId = Helpers.generateComplaintId(data.gpCode);
    const today = Helpers.todayISO();
    const newComplaint = {
      id: newId,
      citizenName: data.citizenName,
      mobile: data.mobile,
      gpCode: data.gpCode,
      village: data.village,
      ward: data.ward || '01',
      category: data.category,
      departmentId: catObj ? catObj.deptId : 'dept-water',
      title: data.title,
      description: data.description,
      status: 'Submitted',
      priority: 'Medium',
      submittedDate: today,
      dueDate: today,
      overdue: false,
      location: data.location || data.village,
      attachments: {
        photo: this.draftMedia.photo,
        video: this.draftMedia.video,
        voice: this.draftMedia.voice
      },
      remarks: 'Complaint registered via prototype Citizen Portal.',
      resolution: null,
      history: [
        { status: 'Submitted', date: Helpers.nowDisplay(), actor: 'Citizen Portal (Demo)', note: 'Grievance registered successfully.' }
      ]
    };

    window.AppState.data.complaints.unshift(newComplaint);
    const gp = window.AppState.data.panchayats.find(p => p.code === data.gpCode);
    if (gp) { gp.total += 1; gp.pending += 1; }
    window.DataStore.save(window.AppState.data);
    this.clearDraftMedia();

    App.toast(`Complaint ${newId} registered (Demo)!`, 'success');
    App.navigate('citizen', 'submitted', { lastId: newId });
  },

  renderSubmitted() {
    const isTa = window.AppState.lang === 'ta';
    const id = window.AppState.params.lastId || window.AppState.data.complaints[0].id;
    const c = window.AppState.data.complaints.find(x => x.id === id) || window.AppState.data.complaints[0];

    return `
      <div class="card" style="max-width:680px;margin:0 auto;">
        <div class="card-body" style="text-align:center;padding:34px 24px;">
          <div style="width:64px;height:64px;border-radius:999px;background:var(--success-bg);color:var(--success);display:inline-flex;align-items:center;justify-content:center;margin-bottom:14px;">
            ${Icons.svg('<polyline points="20 6 9 17 4 12"/>', 34)}
          </div>
          <h2 style="margin:0 0 8px;color:var(--primary);">${Helpers.esc(t('submittedSuccessTitle'))}</h2>
          <p class="text-muted" style="margin:0 0 22px;">${Helpers.esc(t('submittedSuccessMsg'))}</p>

          <div style="background:var(--primary-light);border:1px solid #BFDBFE;border-radius:12px;padding:18px;margin-bottom:22px;">
            <div class="text-sm text-muted">${Helpers.esc(t('complaintRefNo'))}</div>
            <div style="font-size:28px;font-weight:800;color:var(--primary);letter-spacing:0.03em;margin:4px 0;font-family:monospace;">${Helpers.esc(c.id)}</div>
            <button class="btn btn-outline btn-sm mt-1" onclick="CitizenPage.copyId('${Helpers.esc(c.id)}')">
              ${Icons.copy()} <span>${isTa ? 'எண்ணை நகலெடு' : 'Copy Reference ID'}</span>
            </button>
          </div>

          <div class="grid-3 text-sm" style="text-align:left;background:var(--surface-muted);padding:16px;border-radius:10px;border:1px solid var(--border);margin-bottom:24px;">
            <div>
              <div class="text-light">${Helpers.esc(t('gramPanchayat'))}</div>
              <div class="font-bold">${Helpers.esc(Helpers.getGPName(c.gpCode))}</div>
            </div>
            <div>
              <div class="text-light">${Helpers.esc(t('complaintCategory'))}</div>
              <div class="font-bold">${Helpers.esc(Helpers.getCatName(c.category))}</div>
            </div>
            <div>
              <div class="text-light">${Helpers.esc(t('submissionDate'))}</div>
              <div class="font-bold">${Helpers.esc(c.submittedDate)}</div>
            </div>
          </div>

          <div class="flex-gap" style="justify-content:center;">
            <button class="btn btn-primary btn-lg" onclick="CitizenPage.trackSpecific('${Helpers.esc(c.id)}')">
              ${Icons.search()} <span>${Helpers.esc(t('trackComplaint'))}</span>
            </button>
            <button class="btn btn-outline btn-lg" onclick="App.navigate('citizen', 'register')">
              ${Icons.plusCircle()} <span>${Helpers.esc(t('registerAnother'))}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  copyId(id) {
    if (navigator.clipboard) navigator.clipboard.writeText(id).catch(() => {});
    App.toast(`Copied ${id}`, 'success');
  },

  trackSpecific(id) {
    App.navigate('citizen', 'track', { trackId: id });
  },

  renderTrack() {
    const isTa = window.AppState.lang === 'ta';
    const all = window.AppState.data.complaints;
    const query = (window.AppState.params.trackId !== undefined ? window.AppState.params.trackId : 'GP01-2026-1001').trim();
    const found = query ? all.find(c => c.id.toUpperCase() === query.toUpperCase()) : null;
    const sampleIds = all.slice(0, 6).map(c => c.id);

    const stages = ['Submitted', 'Under Verification', 'Assigned', 'In Progress', 'Resolved'];
    const stageIdx = found ? stages.indexOf(found.status) : -1;

    return `
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.search()} <span>${Helpers.esc(t('trackTitle'))}</span></h2>
            <div class="card-subtitle">${Helpers.esc(t('trackSub'))}</div>
          </div>
        </div>
        <div class="card-body">
          <form onsubmit="CitizenPage.handleTrackSearch(event)" style="display:flex;gap:10px;flex-wrap:wrap;">
            <input id="track-input" type="text" class="form-control" style="flex:1;min-width:220px;" value="${Helpers.esc(query)}" placeholder="GP01-2026-1001" />
            <button type="submit" class="btn btn-primary">${Icons.search()} <span>${Helpers.esc(t('searchBtn'))}</span></button>
          </form>
          <div class="flex-gap mt-3 text-sm">
            <span class="text-muted">${isTa ? 'மாதிரி எண்கள்:' : 'Quick sample IDs:'}</span>
            ${sampleIds.map(sid => `
              <button type="button" class="btn btn-outline btn-sm" onclick="CitizenPage.trackSpecific('${Helpers.esc(sid)}')">${Helpers.esc(sid)}</button>
            `).join('')}
          </div>
        </div>
      </div>

      ${query && !found ? `<div class="alert alert-warning">${Icons.alertTriangle()} <span>${Helpers.esc(t('notFoundMsg'))}</span></div>` : ''}

      ${found ? `
        <div class="card">
          <div class="card-header">
            <div>
              <div class="flex-gap">
                <span class="id-code">${Helpers.esc(found.id)}</span>
                ${Helpers.statusBadge(found.status)}
                ${Helpers.priorityBadge(found.priority)}
              </div>
              <h3 style="margin:8px 0 2px;color:var(--primary);">${Helpers.esc(found.title)}</h3>
              <div class="text-sm text-muted">${Helpers.esc(Helpers.getGPName(found.gpCode))} • ${Helpers.esc(found.village)}</div>
            </div>
            <div class="text-sm" style="text-align:right;">
              <div class="text-light">${Helpers.esc(t('submissionDate'))}</div>
              <strong>${Helpers.esc(found.submittedDate)}</strong>
            </div>
          </div>

          <div class="card-body">
            <h4 style="margin:0 0 6px;color:var(--primary);">${Helpers.esc(t('progressTimeline'))}</h4>
            ${found.status === 'Rejected' ? `
              <div class="alert alert-warning mt-2">${Icons.alertTriangle()} <span>${isTa ? 'இந்த புகார் துறை அலுவலரால் நிராகரிக்கப்பட்டது.' : 'This complaint was marked Rejected by the department officer. See remarks below.'}</span></div>
            ` : `
              <div class="timeline-steps">
                ${stages.map((st, idx) => {
                  let cls = '';
                  if (stageIdx > idx || (stageIdx === 4 && idx === 4)) cls = 'done';
                  else if (stageIdx === idx) cls = 'current';
                  const histMatch = found.history.find(h => h.status === st);
                  return `
                    <div class="timeline-step ${cls}">
                      <div class="timeline-dot">${cls === 'done' ? '✓' : idx + 1}</div>
                      <div class="timeline-step-label">${Helpers.esc(t('statuses.' + st))}</div>
                      <div class="timeline-step-sub">${histMatch ? Helpers.esc(histMatch.date.split(' ')[0]) : (isTa ? 'காத்திருப்பு' : 'Pending')}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            `}

            <div class="grid-2 mt-3">
              <div style="background:var(--surface-muted);padding:16px;border-radius:10px;border:1px solid var(--border);">
                <h4 style="margin:0 0 10px;color:var(--primary);">${isTa ? 'புகார் விவரம்' : 'Complaint Information'}</h4>
                <div class="text-sm" style="display:grid;gap:8px;">
                  <div><strong>${Helpers.esc(t('complaintCategory'))}:</strong> ${Helpers.esc(Helpers.getCatName(found.category))}</div>
                  <div><strong>${isTa ? 'துறை' : 'Assigned Department'}:</strong> ${Helpers.esc(Helpers.getDeptName(found.departmentId))}</div>
                  <div><strong>${isTa ? 'விவரம்' : 'Description'}:</strong> ${Helpers.esc(found.description)}</div>
                  <div><strong>${isTa ? 'இடம்' : 'Location'}:</strong> ${Helpers.esc(found.location)}</div>
                  <div><strong>${isTa ? 'அதிகாரி குறிப்பு' : 'Latest Remarks'}:</strong> ${Helpers.esc(found.remarks)}</div>
                </div>
              </div>

              <div>
                <h4 style="margin:0 0 10px;color:var(--primary);">${isTa ? 'நிலை வரலாறு' : 'Activity & Status Log'}</h4>
                <div class="audit-log">
                  ${found.history.slice().reverse().map(h => `
                    <div class="audit-item">
                      <div class="flex-between text-sm">
                        <strong>${Helpers.esc(t('statuses.' + h.status) || h.status)}</strong>
                        <span class="text-light">${Helpers.esc(h.date)}</span>
                      </div>
                      <div class="text-sm text-muted">${Helpers.esc(h.note)}</div>
                      <div class="text-sm text-light">${Helpers.esc(h.actor)}</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  },

  handleTrackSearch(e) {
    e.preventDefault();
    const val = document.getElementById('track-input').value.trim();
    App.navigate('citizen', 'track', { trackId: val });
  },

  renderHistory() {
    const isTa = window.AppState.lang === 'ta';
    const list = window.AppState.data.complaints;

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.history()} <span>${Helpers.esc(t('complaintHistory'))}</span></h2>
            <div class="card-subtitle">${isTa ? 'முன்பு பதிவு செய்யப்பட்ட மாதிரி புகார்கள்' : 'All previously submitted demonstration grievances'}</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.navigate('citizen', 'register')">
            ${Icons.plusCircle()} <span>${Helpers.esc(t('registerComplaint'))}</span>
          </button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>${Helpers.esc(t('complaintRefNo'))}</th>
                <th>${Helpers.esc(t('complaintCategory'))}</th>
                <th>${Helpers.esc(t('gramPanchayat'))}</th>
                <th>${Helpers.esc(t('submissionDate'))}</th>
                <th>${Helpers.esc(t('currentStatus'))}</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${list.map(c => `
                <tr>
                  <td><span class="id-code">${Helpers.esc(c.id)}</span></td>
                  <td>
                    <div style="font-weight:600;">${Helpers.esc(Helpers.getCatName(c.category))}</div>
                    <div class="text-sm text-light">${Helpers.esc(c.title)}</div>
                  </td>
                  <td>${Helpers.esc(Helpers.getGPName(c.gpCode))}</td>
                  <td>${Helpers.esc(c.submittedDate)}</td>
                  <td>${Helpers.statusBadge(c.status)}</td>
                  <td>
                    <div class="flex-gap">
                      <button class="btn btn-outline btn-sm" onclick="App.showComplaintModal('${Helpers.esc(c.id)}')">
                        ${Icons.eye()} <span>${Helpers.esc(t('viewDetails'))}</span>
                      </button>
                      <button class="btn btn-ghost btn-sm" onclick="CitizenPage.trackSpecific('${Helpers.esc(c.id)}')">
                        ${Icons.search()}
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  renderProfile() {
    const isTa = window.AppState.lang === 'ta';
    return `
      <div class="card" style="max-width:720px;">
        <div class="card-header">
          <h2 class="card-title">${Icons.user()} <span>${Helpers.esc(t('citizenProfile'))}</span></h2>
          <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
        </div>
        <div class="card-body">
          <div class="flex-gap mb-4">
            <div class="user-avatar" style="width:56px;height:56px;font-size:20px;">RK</div>
            <div>
              <h3 style="margin:0;color:var(--primary);">Ramesh Kumar (Sample Citizen)</h3>
              <div class="text-sm text-muted">${Helpers.esc(Helpers.getGPName('GP01'))}</div>
            </div>
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('citizenName'))}</label>
              <input type="text" class="form-control" value="Ramesh Kumar" readonly />
            </div>
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('mobileNumber'))} (${isTa ? 'மறைக்கப்பட்டது' : 'Masked'})</label>
              <input type="text" class="form-control" value="${Helpers.maskPhone('9876543210')}" readonly />
            </div>
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('gramPanchayat'))}</label>
              <input type="text" class="form-control" value="${Helpers.esc(Helpers.getGPName('GP01'))}" readonly />
            </div>
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('villageLocality'))}</label>
              <input type="text" class="form-control" value="North Street, Arasampattu (Ward 04)" readonly />
            </div>
            <div class="form-group full">
              <label class="form-label">${isTa ? 'விருப்ப மொழி (Language Preference)' : 'Language Preference'}</label>
              <div class="flex-gap">
                <button class="btn ${!isTa ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.setLang('en')">English</button>
                <button class="btn ${isTa ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.setLang('ta')">தமிழ் (Tamil)</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
};
