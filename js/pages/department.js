window.DepartmentPage = {
  filters: { search: '', category: 'ALL', gpCode: 'ALL', status: 'ALL', date: '' },
  selectedComplaintId: null,
  activeDeptFilter: 'ALL',

  render(screen) {
    switch (screen) {
      case 'assigned': return this.renderAssigned();
      case 'details': return this.renderDetails();
      case 'resolution': return this.renderResolution();
      case 'reports': return this.renderReports();
      case 'dashboard':
      default: return this.renderDashboard();
    }
  },

  getScopedComplaints() {
    const all = window.AppState.data.complaints;
    if (this.activeDeptFilter === 'ALL') return all;
    return all.filter(c => c.departmentId === this.activeDeptFilter);
  },

  deptSelectorBar() {
    const isTa = window.AppState.lang === 'ta';
    const depts = window.AppState.data.departments;
    return `
      <div class="alert alert-info flex-between">
        <div class="flex-gap">
          ${Icons.building()}
          <span><strong>${isTa ? 'துறை பார்வை (மாதிரி):' : 'Department Officer View (Demo):'}</strong></span>
        </div>
        <select class="form-control" style="width:auto;min-width:240px;min-height:36px;padding:5px 10px;" onchange="DepartmentPage.setDeptFilter(this.value)">
          <option value="ALL" ${this.activeDeptFilter === 'ALL' ? 'selected' : ''}>${isTa ? 'அனைத்து துறைகளும் (6 துறைகள்)' : 'All Departments (Union View)'}</option>
          ${depts.map(d => `<option value="${d.id}" ${this.activeDeptFilter === d.id ? 'selected' : ''}>${Helpers.esc(isTa ? d.nameTa : d.nameEn)}</option>`).join('')}
        </select>
      </div>
    `;
  },

  setDeptFilter(val) {
    this.activeDeptFilter = val;
    App.render();
  },

  renderDashboard() {
    const isTa = window.AppState.lang === 'ta';
    const list = this.getScopedComplaints();
    const total = list.length;
    const newCount = list.filter(c => c.status === 'Submitted').length;
    const pending = list.filter(c => c.status === 'Submitted' || c.status === 'Under Verification' || c.status === 'Assigned').length;
    const inProg = list.filter(c => c.status === 'In Progress').length;
    const resolved = list.filter(c => c.status === 'Resolved').length;
    const overdue = list.filter(c => c.overdue && c.status !== 'Resolved').length;

    return `
      ${this.deptSelectorBar()}

      <div class="kpi-grid">
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('totalAssigned'))}</div>
            <div class="kpi-value">${total}</div>
          </div>
          <div class="kpi-icon navy">${Icons.fileText()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('newComplaints'))}</div>
            <div class="kpi-value" style="color:var(--info);">${newCount}</div>
          </div>
          <div class="kpi-icon blue">${Icons.plusCircle()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('pendingComplaints'))}</div>
            <div class="kpi-value" style="color:var(--pending);">${pending}</div>
          </div>
          <div class="kpi-icon amber">${Icons.clock()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('inProgress'))}</div>
            <div class="kpi-value" style="color:var(--secondary);">${inProg}</div>
          </div>
          <div class="kpi-icon teal">${Icons.refresh()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('resolvedComplaints'))}</div>
            <div class="kpi-value" style="color:var(--success);">${resolved}</div>
          </div>
          <div class="kpi-icon green">${Icons.checkCircle()}</div>
        </div>
        <div class="kpi-card">
          <div>
            <div class="kpi-label">${Helpers.esc(t('overdue'))}</div>
            <div class="kpi-value" style="color:var(--error);">${overdue}</div>
          </div>
          <div class="kpi-icon red">${Icons.alertTriangle()}</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${Helpers.esc(t('recentComplaints'))}</h3>
            <div class="card-subtitle">${isTa ? 'உடனடி ஆய்வு மற்றும் நடவடிக்கைக்கான புகார்கள்' : 'Click Inspect to review evidence and update complaint status'}</div>
          </div>
          <button class="btn btn-primary btn-sm" onclick="App.navigate('department', 'assigned')">
            ${Helpers.esc(t('assignedComplaints'))}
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
                <th>Priority</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${list.slice(0, 6).map(c => `
                <tr>
                  <td>
                    <span class="id-code">${Helpers.esc(c.id)}</span>
                    ${c.overdue && c.status !== 'Resolved' ? `<span class="badge badge-overdue" style="margin-left:4px;">${Helpers.esc(t('overdue'))}</span>` : ''}
                  </td>
                  <td>
                    <div style="font-weight:600;">${Helpers.esc(Helpers.getCatName(c.category))}</div>
                    <div class="text-sm text-light">${Helpers.esc(c.title)}</div>
                  </td>
                  <td>${Helpers.esc(Helpers.getGPName(c.gpCode))}</td>
                  <td>${Helpers.esc(c.submittedDate)}</td>
                  <td>${Helpers.priorityBadge(c.priority)}</td>
                  <td>${Helpers.statusBadge(c.status)}</td>
                  <td>
                    <button class="btn btn-secondary btn-sm" onclick="DepartmentPage.inspectComplaint('${Helpers.esc(c.id)}')">
                      ${Icons.eye()} <span>${isTa ? 'ஆய்வு செய்க' : 'Inspect'}</span>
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

  renderAssigned() {
    const isTa = window.AppState.lang === 'ta';
    const f = this.filters;
    let list = this.getScopedComplaints();

    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter(c =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.village.toLowerCase().includes(q)
      );
    }
    if (f.category !== 'ALL') list = list.filter(c => c.category === f.category);
    if (f.gpCode !== 'ALL') list = list.filter(c => c.gpCode === f.gpCode);
    if (f.status !== 'ALL') list = list.filter(c => c.status === f.status);
    if (f.date) list = list.filter(c => c.submittedDate === f.date);

    return `
      ${this.deptSelectorBar()}

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.clipboardCheck()} <span>${Helpers.esc(t('assignedComplaints'))}</span></h2>
            <div class="card-subtitle">${isTa ? 'பிரிவு, ஊராட்சி, நிலை மற்றும் தேதி வாரியாக வடிகட்டவும்' : 'Filter grievances by category, Gram Panchayat, status, or date'}</div>
          </div>
          <span class="badge badge-demo">${list.length} ${isTa ? 'பதிவுகள்' : 'Records'}</span>
        </div>

        <div class="card-body">
          <div class="filter-bar">
            <div class="search-input-wrap">
              ${Icons.search()}
              <input type="text" class="form-control" placeholder="${isTa ? 'புகார் எண் அல்லது தலைப்பு தேடுக...' : 'Search ID, title, village...'}" value="${Helpers.esc(f.search)}" oninput="DepartmentPage.updateFilter('search', this.value)" />
            </div>
            <select class="form-control" onchange="DepartmentPage.updateFilter('category', this.value)">
              <option value="ALL">${isTa ? 'அனைத்து பிரிவுகள்' : 'All Categories'}</option>
              ${window.DemoSeed.categories.map(cat => `<option value="${cat.id}" ${f.category === cat.id ? 'selected' : ''}>${Helpers.esc(isTa ? cat.nameTa : cat.nameEn)}</option>`).join('')}
            </select>
            <select class="form-control" onchange="DepartmentPage.updateFilter('gpCode', this.value)">
              <option value="ALL">${isTa ? 'அனைத்து 40 ஊராட்சிகள்' : 'All 40 Panchayats'}</option>
              ${window.AppState.data.panchayats.map(p => `<option value="${p.code}" ${f.gpCode === p.code ? 'selected' : ''}>${Helpers.esc(p.code)} – ${Helpers.esc(p.nameEn.split('–')[1] || p.nameEn)}</option>`).join('')}
            </select>
            <select class="form-control" onchange="DepartmentPage.updateFilter('status', this.value)">
              <option value="ALL">${isTa ? 'அனைத்து நிலைகள்' : 'All Statuses'}</option>
              ${['Submitted', 'Under Verification', 'Assigned', 'In Progress', 'Resolved', 'Rejected'].map(st => `<option value="${st}" ${f.status === st ? 'selected' : ''}>${Helpers.esc(t('statuses.' + st))}</option>`).join('')}
            </select>
            <input type="date" class="form-control" value="${Helpers.esc(f.date)}" onchange="DepartmentPage.updateFilter('date', this.value)" />
            <button class="btn btn-ghost btn-sm" onclick="DepartmentPage.resetFilters()">${isTa ? 'மீட்டமை' : 'Clear'}</button>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Category</th>
                  <th>Gram Panchayat</th>
                  <th>Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>${Helpers.esc(t('viewDetails'))}</th>
                </tr>
              </thead>
              <tbody>
                ${list.length === 0 ? `<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--text-light);">No matching complaints found.</td></tr>` : list.map(c => `
                  <tr>
                    <td><span class="id-code">${Helpers.esc(c.id)}</span></td>
                    <td>
                      <div style="font-weight:600;">${Helpers.esc(Helpers.getCatName(c.category))}</div>
                      <div class="text-sm text-light">${Helpers.esc(c.title)}</div>
                    </td>
                    <td>${Helpers.esc(Helpers.getGPName(c.gpCode))}</td>
                    <td>${Helpers.esc(c.submittedDate)}</td>
                    <td>${Helpers.priorityBadge(c.priority)}</td>
                    <td>${Helpers.statusBadge(c.status)}</td>
                    <td>
                      <button class="btn btn-primary btn-sm" onclick="DepartmentPage.inspectComplaint('${Helpers.esc(c.id)}')">
                        ${Icons.eye()} <span>${Helpers.esc(t('viewDetails'))}</span>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  },

  updateFilter(key, val) {
    this.filters[key] = val;
    App.render();
  },

  resetFilters() {
    this.filters = { search: '', category: 'ALL', gpCode: 'ALL', status: 'ALL', date: '' };
    App.render();
  },

  inspectComplaint(id) {
    this.selectedComplaintId = id;
    App.navigate('department', 'details');
  },

  getSelectedComplaint() {
    const all = window.AppState.data.complaints;
    return all.find(c => c.id === this.selectedComplaintId) || all[0];
  },

  renderDetails() {
    const isTa = window.AppState.lang === 'ta';
    const c = this.getSelectedComplaint();
    if (!c) return '<div class="card card-body">No complaints available.</div>';
    this.selectedComplaintId = c.id;

    return `
      <div class="flex-between mb-3">
        <div class="flex-gap">
          <button class="btn btn-outline btn-sm" onclick="App.navigate('department', 'assigned')">← ${isTa ? 'பட்டியலுக்குத் திரும்புக' : 'Back to Assigned List'}</button>
          <select class="form-control" style="width:auto;min-height:36px;padding:4px 10px;" onchange="DepartmentPage.inspectComplaint(this.value)">
            ${window.AppState.data.complaints.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${x.id} — ${x.category}</option>`).join('')}
          </select>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="App.navigate('department', 'resolution')">
          ${Icons.checkCircle()} <span>${Helpers.esc(t('resolutionUpdate'))}</span>
        </button>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <div>
              <div class="flex-gap">
                <span class="id-code">${Helpers.esc(c.id)}</span>
                ${Helpers.statusBadge(c.status)}
                ${Helpers.priorityBadge(c.priority)}
              </div>
              <h3 style="margin:8px 0 0;color:var(--primary);">${Helpers.esc(c.title)}</h3>
            </div>
          </div>
          <div class="card-body">
            <p style="margin-top:0;">${Helpers.esc(c.description)}</p>

            <div class="grid-2 text-sm" style="background:var(--surface-muted);padding:14px;border-radius:8px;border:1px solid var(--border);gap:10px;">
              <div><strong>${Helpers.esc(t('gramPanchayat'))}:</strong><br/>${Helpers.esc(Helpers.getGPName(c.gpCode))}</div>
              <div><strong>${Helpers.esc(t('complaintCategory'))}:</strong><br/>${Helpers.esc(Helpers.getCatName(c.category))}</div>
              <div><strong>${isTa ? 'குடிமகன் (அதிகாரிக்கு அனுமதிக்கப்பட்ட விவரம்)' : 'Citizen (Officer Authorized)'}:</strong><br/>${Helpers.esc(c.citizenName)} • ${Helpers.maskPhone(c.mobile)}</div>
              <div><strong>${isTa ? 'இடம் / வார்டு' : 'Location / Ward'}:</strong><br/>${Helpers.esc(c.location)} (Ward ${Helpers.esc(c.ward)})</div>
            </div>

            <h4 class="mt-4 mb-2" style="color:var(--primary);">${isTa ? 'பதிவேற்றப்பட்ட சான்றுகள் (மாதிரி)' : 'Uploaded Evidence Placeholders'}</h4>
            <div class="grid-3 text-sm">
              <div class="media-box">
                <div class="flex-gap font-bold">${Icons.camera()} Photo</div>
                <div class="text-light mt-1">${c.attachments.photo ? Helpers.esc(c.attachments.photo) : 'None attached'}</div>
              </div>
              <div class="media-box">
                <div class="flex-gap font-bold">${Icons.video()} Video</div>
                <div class="text-light mt-1">${c.attachments.video ? Helpers.esc(c.attachments.video) : 'None attached'}</div>
              </div>
              <div class="media-box">
                <div class="flex-gap font-bold">${Icons.mic()} Voice</div>
                <div class="text-light mt-1">${c.attachments.voice ? Helpers.esc(c.attachments.voice) : 'None attached'}</div>
              </div>
            </div>

            <h4 class="mt-4 mb-2" style="color:var(--primary);">${isTa ? 'அலுவலர் செயல்பாடுகள்' : 'Officer Demonstration Actions'}</h4>
            <div class="flex-gap">
              <button class="btn btn-primary btn-sm" onclick="DepartmentPage.applyAction('${c.id}', 'Assigned', 'Complaint accepted & assigned to field unit.')">${Helpers.esc(t('acceptComplaint'))}</button>
              <button class="btn btn-warning btn-sm" onclick="DepartmentPage.applyAction('${c.id}', 'In Progress', 'Field repair team dispatched and work started.')">${Helpers.esc(t('markInProgress'))}</button>
              <button class="btn btn-success btn-sm" onclick="App.navigate('department', 'resolution')">${Helpers.esc(t('markResolved'))}</button>
              <button class="btn btn-danger btn-sm" onclick="DepartmentPage.promptReject('${c.id}')">${Helpers.esc(t('rejectComplaint'))}</button>
            </div>

            <div class="form-group mt-3">
              <label class="form-label">${Helpers.esc(t('addRemarks'))}</label>
              <div style="display:flex;gap:8px;">
                <input id="dept-remark-input" type="text" class="form-control" placeholder="${isTa ? 'கள ஆய்வு குறிப்பை உள்ளிடவும்...' : 'Enter inspection or field note...'}" />
                <button class="btn btn-outline" onclick="DepartmentPage.saveRemark('${c.id}')">${isTa ? 'சேர்க்க' : 'Save'}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${Icons.history()} <span>${isTa ? 'ஒதுக்கீடு & நிலை வரலாறு' : 'Assignment & Status History'}</span></h3>
          </div>
          <div class="card-body">
            <div class="alert alert-teal text-sm">
              ${Icons.building()}
              <span><strong>${isTa ? 'தற்போதைய துறை:' : 'Assigned Department:'}</strong> ${Helpers.esc(Helpers.getDeptName(c.departmentId))}</span>
            </div>
            <div class="audit-log">
              ${c.history.slice().reverse().map(h => `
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
    `;
  },

  applyAction(id, newStatus, note) {
    const c = window.AppState.data.complaints.find(x => x.id === id);
    if (!c) return;
    const prev = c.status;
    c.status = newStatus;
    c.remarks = note;
    c.history.push({
      status: newStatus,
      date: Helpers.nowDisplay(),
      actor: 'Department Officer (Demo)',
      note
    });
    const gp = window.AppState.data.panchayats.find(p => p.code === c.gpCode);
    if (gp && prev !== 'Resolved' && newStatus === 'Resolved') {
      gp.pending = Math.max(0, gp.pending - 1);
      gp.resolved += 1;
    }
    window.DataStore.save(window.AppState.data);
    App.toast(`Updated ${id} → ${newStatus}`, 'success');
    App.render();
  },

  promptReject(id) {
    App.openModal(
      'Reject Complaint (Demo)',
      `<div class="form-group">
         <label class="form-label">Rejection Reason / Remarks</label>
         <textarea id="reject-reason" class="form-control" placeholder="e.g. Duplicate grievance or outside Panchayat jurisdiction"></textarea>
       </div>`,
      `<button class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
       <button class="btn btn-danger" onclick="const r=document.getElementById('reject-reason').value.trim()||'Marked invalid during inspection.'; App.closeModal(); DepartmentPage.applyAction('${id}', 'Rejected', r);">Confirm Reject</button>`
    );
  },

  saveRemark(id) {
    const inp = document.getElementById('dept-remark-input');
    const txt = inp ? inp.value.trim() : '';
    if (!txt) return;
    const c = window.AppState.data.complaints.find(x => x.id === id);
    if (!c) return;
    c.remarks = txt;
    c.history.push({
      status: c.status,
      date: Helpers.nowDisplay(),
      actor: 'Department Officer (Demo)',
      note: txt
    });
    window.DataStore.save(window.AppState.data);
    App.toast('Officer remark saved.', 'success');
    App.render();
  },

  renderResolution() {
    const isTa = window.AppState.lang === 'ta';
    const c = this.getSelectedComplaint();
    if (!c) return '';
    const res = c.resolution || {};

    return `
      <div class="card" style="max-width:780px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.checkCircle()} <span>${Helpers.esc(t('resolutionUpdate'))}</span></h2>
            <div class="card-subtitle">${Helpers.esc(c.id)} — ${Helpers.esc(c.title)}</div>
          </div>
          <select class="form-control" style="width:auto;min-height:36px;padding:4px 10px;" onchange="DepartmentPage.selectedComplaintId=this.value; App.render();">
            ${window.AppState.data.complaints.map(x => `<option value="${x.id}" ${x.id === c.id ? 'selected' : ''}>${x.id} (${x.status})</option>`).join('')}
          </select>
        </div>

        <form class="card-body" onsubmit="DepartmentPage.submitResolution(event, '${Helpers.esc(c.id)}')">
          <div class="form-grid">
            <div class="form-group full">
              <label class="form-label">${Helpers.esc(t('workProgressDesc'))}</label>
              <textarea name="progressDesc" class="form-control" required placeholder="Describe field work completed...">${Helpers.esc(res.progressDesc || 'Inspection completed and repair work executed on site.')}</textarea>
            </div>
            <div class="form-group full">
              <label class="form-label">${Helpers.esc(t('resolutionNotes'))}</label>
              <textarea name="notes" class="form-control" placeholder="Verification remarks or follow-up notes...">${Helpers.esc(res.notes || 'Verified by Panchayat Secretary and local ward representative.')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('beforeWorkPhoto'))}</label>
              <div class="media-box">
                <input type="text" name="beforePhoto" class="form-control" value="${Helpers.esc(res.beforePhoto || c.attachments.photo || 'before_work_site.jpg')}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('afterWorkPhoto'))}</label>
              <div class="media-box">
                <input type="text" name="afterPhoto" class="form-control" value="${Helpers.esc(res.afterPhoto || 'after_work_resolved.jpg')}" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">${Helpers.esc(t('completionDate'))}</label>
              <input type="date" name="completionDate" class="form-control" value="${Helpers.esc(res.completionDate || Helpers.todayISO())}" required />
            </div>
            <div class="form-group">
              <label class="form-label">${isTa ? 'புதிய நிலை' : 'Target Status'}</label>
              <select name="targetStatus" class="form-control">
                <option value="Resolved" selected>${Helpers.esc(t('statuses.Resolved'))}</option>
                <option value="In Progress">${Helpers.esc(t('statuses.In Progress'))}</option>
              </select>
            </div>
          </div>
          <div class="flex-between mt-4">
            <button type="button" class="btn btn-outline" onclick="App.navigate('department', 'details')">← ${isTa ? 'விவரங்களுக்குத் திரும்பு' : 'Back to Details'}</button>
            <button type="submit" class="btn btn-success btn-lg">
              ${Icons.checkCircle()} <span>${Helpers.esc(t('updateStatusBtn'))}</span>
            </button>
          </div>
        </form>
      </div>
    `;
  },

  submitResolution(e, id) {
    e.preventDefault();
    const f = e.target;
    const c = window.AppState.data.complaints.find(x => x.id === id);
    if (!c) return;
    const prev = c.status;
    const nextStatus = f.targetStatus.value;
    c.resolution = {
      progressDesc: f.progressDesc.value.trim(),
      notes: f.notes.value.trim(),
      beforePhoto: f.beforePhoto.value.trim(),
      afterPhoto: f.afterPhoto.value.trim(),
      completionDate: f.completionDate.value
    };
    c.status = nextStatus;
    c.overdue = false;
    c.remarks = c.resolution.progressDesc;
    c.history.push({
      status: nextStatus,
      date: Helpers.nowDisplay(),
      actor: 'Department Officer (Demo)',
      note: `${c.resolution.progressDesc} (Completed: ${c.resolution.completionDate})`
    });

    const gp = window.AppState.data.panchayats.find(p => p.code === c.gpCode);
    if (gp && prev !== 'Resolved' && nextStatus === 'Resolved') {
      gp.pending = Math.max(0, gp.pending - 1);
      gp.resolved += 1;
    }
    window.DataStore.save(window.AppState.data);
    App.toast(`Resolution updated: ${id} is now ${nextStatus}`, 'success');
    App.navigate('department', 'details');
  },

  renderReports() {
    const isTa = window.AppState.lang === 'ta';
    const depts = window.AppState.data.departments;
    const totalHandled = depts.reduce((s, d) => s + d.total, 0);
    const totalPending = depts.reduce((s, d) => s + d.pending, 0);
    const totalResolved = depts.reduce((s, d) => s + d.resolved, 0);

    return `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div><div class="kpi-label">${isTa ? 'கையாளப்பட்ட மொத்த புகார்கள்' : 'Total Complaints Handled'}</div><div class="kpi-value">${totalHandled}</div></div>
          <div class="kpi-icon navy">${Icons.fileText()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('pendingComplaints'))}</div><div class="kpi-value" style="color:var(--pending);">${totalPending}</div></div>
          <div class="kpi-icon amber">${Icons.clock()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('resolvedComplaints'))}</div><div class="kpi-value" style="color:var(--success);">${totalResolved}</div></div>
          <div class="kpi-icon green">${Icons.checkCircle()}</div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'மாதாந்திர துறை செயல்திறன் (மாதிரி)' : 'Sample Monthly Performance'}</h3>
            <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
          </div>
          <div class="card-body">
            ${Charts.bar(
              window.DemoSeed.monthlyTrends.map(m => ({ label: m.month, value: m.registered, value2: m.resolved })),
              { showLegend: true, legendLabels: ['Assigned', 'Resolved'] }
            )}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'துறை வாரியான சுருக்கம்' : 'Department-wise Category Summary'}</h3>
          </div>
          <div class="table-wrap">
            <table class="data-table" style="min-width:440px;">
              <thead>
                <tr><th>Department</th><th>Total</th><th>Pending</th><th>Resolved</th></tr>
              </thead>
              <tbody>
                ${depts.map(d => `
                  <tr>
                    <td style="font-weight:600;">${Helpers.esc(isTa ? d.nameTa : d.nameEn)}</td>
                    <td>${d.total}</td>
                    <td style="color:var(--pending);font-weight:600;">${d.pending}</td>
                    <td style="color:var(--success);font-weight:600;">${d.resolved}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }
};
