window.AdminPage = {
  gpSearch: '',
  gpView: 'cards',
  compFilter: { search: '', gpCode: 'ALL', deptId: 'ALL', status: 'ALL' },
  userTab: 'ALL',

  render(screen) {
    switch (screen) {
      case 'panchayats': return this.renderPanchayats();
      case 'departments': return this.renderDepartments();
      case 'complaints': return this.renderComplaints();
      case 'users': return this.renderUsers();
      case 'reports': return this.renderReports();
      case 'settings': return this.renderSettings();
      case 'dashboard':
      default: return this.renderDashboard();
    }
  },

  getAdminStats() {
    const base = window.DemoSeed.adminSummaryBase;
    const extra = window.AppState.data.complaints.length - window.DemoSeed.complaints.length;
    return {
      gramPanchayats: window.AppState.data.panchayats.length,
      registeredCitizens: base.registeredCitizens + Math.max(0, extra),
      totalComplaints: base.totalComplaints + Math.max(0, extra),
      pendingComplaints: base.pendingComplaints + Math.max(0, extra),
      inProgress: base.inProgress,
      resolvedComplaints: base.resolvedComplaints
    };
  },

  renderDashboard() {
    const isTa = window.AppState.lang === 'ta';
    const st = this.getAdminStats();
    const gps = window.AppState.data.panchayats;
    const depts = window.AppState.data.departments;

    return `
      <div class="alert alert-info flex-between">
        <div class="flex-gap">
          ${Icons.shield()}
          <span>${isTa ? 'கீழே உள்ள புள்ளிவிவரங்கள் வாடிக்கையாளர் செயல்விளக்கத்திற்கான மாதிரி தரவுகள் (40 கிராம ஊராட்சிகள்).' : 'Illustrative prototype union metrics across all Gram Panchayats (replaceable with client-approved production values).'}</span>
        </div>
        <span class="badge badge-demo">${Helpers.esc(t('demoBadge'))}</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('gramPanchayats'))}</div><div class="kpi-value">${st.gramPanchayats}</div></div>
          <div class="kpi-icon navy">${Icons.mapPin()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('registeredCitizens'))}</div><div class="kpi-value">${st.registeredCitizens.toLocaleString()}</div></div>
          <div class="kpi-icon teal">${Icons.users()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('totalComplaints'))}</div><div class="kpi-value">${st.totalComplaints.toLocaleString()}</div></div>
          <div class="kpi-icon blue">${Icons.fileText()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('pendingComplaints'))}</div><div class="kpi-value" style="color:var(--pending);">${st.pendingComplaints.toLocaleString()}</div></div>
          <div class="kpi-icon amber">${Icons.clock()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('inProgress'))}</div><div class="kpi-value" style="color:var(--secondary);">${st.inProgress.toLocaleString()}</div></div>
          <div class="kpi-icon teal">${Icons.refresh()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">${Helpers.esc(t('resolvedComplaints'))}</div><div class="kpi-value" style="color:var(--success);">${st.resolvedComplaints.toLocaleString()}</div></div>
          <div class="kpi-icon green">${Icons.checkCircle()}</div>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'ஊராட்சி வாரியான புகார்கள் (முதல் 12)' : 'Complaints by Panchayat (GP 01–12 Sample)'}</h3>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('admin', 'panchayats')">${isTa ? 'அனைத்து 40 ஊராட்சிகள்' : 'All 40 GPs →'}</button>
          </div>
          <div class="card-body">
            ${Charts.bar(gps.slice(0, 12).map(p => ({ label: p.nameEn, shortLabel: p.code, value: p.total })), { color: '#0F2A4A' })}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'பிரிவு வாரியான புகார்கள்' : 'Complaints by Category'}</h3>
          </div>
          <div class="card-body">
            ${Charts.donut(depts.map(d => ({ label: isTa ? d.nameTa : d.nameEn, value: d.total })))}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'மாதாந்திர புகார் பதிவுகள்' : 'Monthly Complaint Registrations'}</h3>
          </div>
          <div class="card-body">
            ${Charts.lineTrend(window.DemoSeed.monthlyTrends)}
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">${isTa ? 'நிலுவை vs தீர்க்கப்பட்ட புகார்கள்' : 'Pending vs Resolved Complaints'}</h3>
          </div>
          <div class="card-body">
            ${Charts.bar(
              depts.map(d => ({ label: isTa ? d.nameTa : d.nameEn, shortLabel: d.nameEn.split(' ')[0], value: d.pending, value2: d.resolved })),
              { color: '#D97706', secondaryColor: '#16A34A', showLegend: true, legendLabels: ['Pending', 'Resolved'] }
            )}
          </div>
        </div>
      </div>
    `;
  },

  renderPanchayats() {
    const isTa = window.AppState.lang === 'ta';
    const q = this.gpSearch.trim().toLowerCase();
    const list = window.AppState.data.panchayats.filter(p =>
      !q || p.code.toLowerCase().includes(q) || p.nameEn.toLowerCase().includes(q) || p.nameTa.includes(q)
    );

    return `
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.mapPin()} <span>${Helpers.esc(t('panchayatMgmt'))} (${window.AppState.data.panchayats.length} Gram Panchayats)</span></h2>
            <div class="card-subtitle">${isTa ? '40 கிராம ஊராட்சிகளின் விவரம், QR குறியீடு மற்றும் மாதிரி திருத்தம்' : 'Browse, search, inspect, and edit demonstration details for all Gram Panchayats'}</div>
          </div>
          <div class="flex-gap">
            <button class="btn ${this.gpView === 'cards' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="AdminPage.gpView='cards'; App.render();">Cards</button>
            <button class="btn ${this.gpView === 'table' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="AdminPage.gpView='table'; App.render();">Table</button>
          </div>
        </div>
        <div class="card-body">
          <div class="filter-bar">
            <div class="search-input-wrap">
              ${Icons.search()}
              <input type="text" class="form-control" placeholder="${isTa ? 'ஊராட்சி பெயர் அல்லது குறியீடு (GP01..GP40) தேடுக...' : 'Search Panchayat name or code (e.g. GP01, Arasampattu)...'}" value="${Helpers.esc(this.gpSearch)}" oninput="AdminPage.gpSearch=this.value; App.render();" />
            </div>
            <span class="badge badge-demo">${list.length} / ${window.AppState.data.panchayats.length} Panchayats</span>
          </div>

          ${this.gpView === 'table' ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Code</th><th>Panchayat Name</th><th>Wards</th><th>Total</th><th>Pending</th><th>Resolved</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  ${list.map(p => `
                    <tr>
                      <td><span class="id-code">${Helpers.esc(p.code)}</span></td>
                      <td style="font-weight:600;">${Helpers.esc(isTa ? p.nameTa : p.nameEn)}</td>
                      <td>${p.wards}</td>
                      <td>${p.total}</td>
                      <td style="color:var(--pending);font-weight:700;">${p.pending}</td>
                      <td style="color:var(--success);font-weight:700;">${p.resolved}</td>
                      <td>
                        <div class="flex-gap">
                          <button class="btn btn-outline btn-sm" onclick="AdminPage.openGPModal('${p.code}')">${Helpers.esc(t('viewDetails'))}</button>
                          <button class="btn btn-ghost btn-sm" onclick="AdminPage.editGPModal('${p.code}')">Edit</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="grid-3">
              ${list.map(p => `
                <div class="card" style="padding:16px;background:var(--surface-muted);">
                  <div class="flex-between mb-2">
                    <span class="id-code">${Helpers.esc(p.code)}</span>
                    <span class="text-sm text-light">${p.wards} Wards</span>
                  </div>
                  <h4 style="margin:0 0 10px;color:var(--primary);">${Helpers.esc(isTa ? p.nameTa : p.nameEn)}</h4>
                  <div class="grid-3 text-sm mb-3" style="text-align:center;background:#FFF;padding:8px;border-radius:8px;border:1px solid var(--border);">
                    <div><div class="text-light">Total</div><strong>${p.total}</strong></div>
                    <div><div class="text-light">Pending</div><strong style="color:var(--pending);">${p.pending}</strong></div>
                    <div><div class="text-light">Resolved</div><strong style="color:var(--success);">${p.resolved}</strong></div>
                  </div>
                  <div class="flex-between">
                    <button class="btn btn-primary btn-sm" onclick="AdminPage.openGPModal('${p.code}')">${Helpers.esc(t('viewDetails'))}</button>
                    <button class="btn btn-outline btn-sm" onclick="AdminPage.editGPModal('${p.code}')">Edit Demo</button>
                    <button class="btn btn-ghost btn-sm" onclick="App.navigate('qr', 'demo', { gp: '${p.code}' })" title="QR Code">${Icons.qrCode()}</button>
                  </div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;
  },

  openGPModal(code) {
    const isTa = window.AppState.lang === 'ta';
    const p = window.AppState.data.panchayats.find(x => x.code === code);
    if (!p) return;
    const complaints = window.AppState.data.complaints.filter(c => c.gpCode === code);
    App.openModal(
      isTa ? p.nameTa : p.nameEn,
      `<div class="grid-2 text-sm mb-3">
         <div><strong>Code:</strong> ${Helpers.esc(p.code)}</div>
         <div><strong>Secretary (Demo):</strong> ${Helpers.esc(p.secretary)}</div>
         <div><strong>Wards:</strong> ${p.wards}</div>
         <div><strong>Households (Sample):</strong> ${p.households}</div>
       </div>
       <div class="alert alert-teal text-sm">
         ${Icons.qrCode()}
         <span>Sample QR Registration URL: <code>/register?gp=${p.num}</code></span>
       </div>
       <h4 style="margin:12px 0 8px;color:var(--primary);">Sample Complaints in ${p.code} (${complaints.length})</h4>
       ${complaints.length ? complaints.map(c => `
         <div class="audit-item mb-2">
           <div class="flex-between"><span class="id-code">${c.id}</span> ${Helpers.statusBadge(c.status)}</div>
           <div class="text-sm font-bold mt-1">${Helpers.esc(c.title)}</div>
         </div>
       `).join('') : '<p class="text-sm text-light">No individual sample records listed yet for this GP (aggregate stats shown in dashboard).</p>'}`,
      `<button class="btn btn-outline" onclick="App.closeModal()">Close</button>
       <button class="btn btn-secondary" onclick="App.closeModal(); App.navigate('qr', 'demo', { gp: '${p.code}' });">Open QR Demo</button>`
    );
  },

  editGPModal(code) {
    const p = window.AppState.data.panchayats.find(x => x.code === code);
    if (!p) return;
    App.openModal(
      `Edit Demo Details — ${p.code}`,
      `<div class="form-grid">
         <div class="form-group full">
           <label class="form-label">Panchayat Name (English)</label>
           <input id="edit-gp-en" class="form-control" value="${Helpers.esc(p.nameEn)}" />
         </div>
         <div class="form-group full">
           <label class="form-label">Panchayat Name (Tamil)</label>
           <input id="edit-gp-ta" class="form-control" value="${Helpers.esc(p.nameTa)}" />
         </div>
         <div class="form-group">
           <label class="form-label">Demo Secretary Name</label>
           <input id="edit-gp-sec" class="form-control" value="${Helpers.esc(p.secretary)}" />
         </div>
         <div class="form-group">
           <label class="form-label">Wards Count</label>
           <input id="edit-gp-wards" type="number" class="form-control" value="${p.wards}" />
         </div>
       </div>`,
      `<button class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
       <button class="btn btn-primary" onclick="AdminPage.saveGPEdit('${p.code}')">Save Demo Changes</button>`
    );
  },

  saveGPEdit(code) {
    const p = window.AppState.data.panchayats.find(x => x.code === code);
    if (!p) return;
    p.nameEn = document.getElementById('edit-gp-en').value.trim() || p.nameEn;
    p.nameTa = document.getElementById('edit-gp-ta').value.trim() || p.nameTa;
    p.secretary = document.getElementById('edit-gp-sec').value.trim() || p.secretary;
    p.wards = parseInt(document.getElementById('edit-gp-wards').value, 10) || p.wards;
    window.DataStore.save(window.AppState.data);
    App.closeModal();
    App.toast(`Updated ${code} demo details.`, 'success');
    App.render();
  },

  renderDepartments() {
    const isTa = window.AppState.lang === 'ta';
    const depts = window.AppState.data.departments;

    return `
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.building()} <span>${Helpers.esc(t('departmentMgmt'))}</span></h2>
            <div class="card-subtitle">${isTa ? '6 முக்கிய சேவைத் துறைகள் மற்றும் அலுவலர் ஒதுக்கீடு' : 'Six core Panchayat Union service departments handling complaints across all Gram Panchayats'}</div>
          </div>
          <span class="badge badge-demo">6 Departments</span>
        </div>
        <div class="card-body">
          <div class="grid-3">
            ${depts.map(d => {
              const rate = Math.round((d.resolved / Math.max(1, d.total)) * 100);
              return `
                <div class="card" style="padding:18px;">
                  <div class="flex-between mb-2">
                    <div class="kpi-icon navy">${Icons.building()}</div>
                    <span class="badge badge-assigned">${d.officers} Officers</span>
                  </div>
                  <h4 style="margin:0 0 4px;color:var(--primary);">${Helpers.esc(isTa ? d.nameTa : d.nameEn)}</h4>
                  <div class="text-sm text-light mb-3">Lead: ${Helpers.esc(d.leadOfficer)} • SLA: ${d.slaDays}d</div>
                  <div class="grid-3 text-sm mb-3" style="text-align:center;background:var(--surface-muted);padding:10px;border-radius:8px;border:1px solid var(--border);">
                    <div><div class="text-light">Total</div><strong>${d.total}</strong></div>
                    <div><div class="text-light">Pending</div><strong style="color:var(--pending);">${d.pending}</strong></div>
                    <div><div class="text-light">Resolved</div><strong style="color:var(--success);">${d.resolved}</strong></div>
                  </div>
                  <div class="flex-between text-sm">
                    <span class="text-muted">Resolution Rate: <strong>${rate}%</strong></span>
                    <button class="btn btn-outline btn-sm" onclick="DepartmentPage.activeDeptFilter='${d.id}'; App.navigate('department', 'assigned');">View Queue</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderComplaints() {
    const isTa = window.AppState.lang === 'ta';
    const f = this.compFilter;
    let list = window.AppState.data.complaints;

    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter(c => c.id.toLowerCase().includes(q) || c.citizenName.toLowerCase().includes(q) || c.title.toLowerCase().includes(q));
    }
    if (f.gpCode !== 'ALL') list = list.filter(c => c.gpCode === f.gpCode);
    if (f.deptId !== 'ALL') list = list.filter(c => c.departmentId === f.deptId);
    if (f.status !== 'ALL') list = list.filter(c => c.status === f.status);

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.fileText()} <span>${Helpers.esc(t('complaintMgmt'))}</span></h2>
            <div class="card-subtitle">${isTa ? 'அனைத்து ஊராட்சிகளின் மைய புகார் கட்டுப்பாட்டுப் பட்டியல்' : 'Centralized complaint registry with assignment, priority & status management'}</div>
          </div>
          <span class="badge badge-demo">${list.length} Complaints</span>
        </div>
        <div class="card-body">
          <div class="filter-bar">
            <div class="search-input-wrap">
              ${Icons.search()}
              <input type="text" class="form-control" placeholder="Search ID, Citizen, Title..." value="${Helpers.esc(f.search)}" oninput="AdminPage.compFilter.search=this.value; App.render();" />
            </div>
            <select class="form-control" onchange="AdminPage.compFilter.gpCode=this.value; App.render();">
              <option value="ALL">All ${window.AppState.data.panchayats.length} Panchayats</option>
              ${window.AppState.data.panchayats.map(p => `<option value="${p.code}" ${f.gpCode === p.code ? 'selected' : ''}>${p.code}</option>`).join('')}
            </select>
            <select class="form-control" onchange="AdminPage.compFilter.deptId=this.value; App.render();">
              <option value="ALL">All Departments</option>
              ${window.AppState.data.departments.map(d => `<option value="${d.id}" ${f.deptId === d.id ? 'selected' : ''}>${Helpers.esc(d.nameEn)}</option>`).join('')}
            </select>
            <select class="form-control" onchange="AdminPage.compFilter.status=this.value; App.render();">
              <option value="ALL">All Statuses</option>
              ${['Submitted', 'Under Verification', 'Assigned', 'In Progress', 'Resolved', 'Rejected'].map(st => `<option value="${st}" ${f.status === st ? 'selected' : ''}>${st}</option>`).join('')}
            </select>
          </div>

          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Complaint ID</th>
                  <th>Citizen</th>
                  <th>Category</th>
                  <th>Gram Panchayat</th>
                  <th>Department</th>
                  <th>Submission Date</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${list.map(c => `
                  <tr>
                    <td><span class="id-code">${Helpers.esc(c.id)}</span></td>
                    <td>${Helpers.esc(c.citizenName)}</td>
                    <td>${Helpers.esc(Helpers.getCatName(c.category))}</td>
                    <td>${Helpers.esc(c.gpCode)}</td>
                    <td>${Helpers.esc(Helpers.getDeptName(c.departmentId))}</td>
                    <td>${Helpers.esc(c.submittedDate)}</td>
                    <td>${Helpers.priorityBadge(c.priority)}</td>
                    <td>${Helpers.statusBadge(c.status)}</td>
                    <td>
                      <div class="flex-gap">
                        <button class="btn btn-outline btn-sm" onclick="App.showComplaintModal('${c.id}')">View</button>
                        <button class="btn btn-primary btn-sm" onclick="AdminPage.manageComplaintModal('${c.id}')">Manage</button>
                      </div>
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

  manageComplaintModal(id) {
    const c = window.AppState.data.complaints.find(x => x.id === id);
    if (!c) return;
    App.openModal(
      `Manage Complaint — ${c.id}`,
      `<div class="form-grid">
         <div class="form-group full">
           <label class="form-label">${Helpers.esc(t('assignDepartment'))} / ${Helpers.esc(t('reassignComplaint'))}</label>
           <select id="adm-dept" class="form-control">
             ${window.AppState.data.departments.map(d => `<option value="${d.id}" ${c.departmentId === d.id ? 'selected' : ''}>${Helpers.esc(d.nameEn)}</option>`).join('')}
           </select>
         </div>
         <div class="form-group">
           <label class="form-label">${Helpers.esc(t('changePriority'))}</label>
           <select id="adm-prio" class="form-control">
             ${['High', 'Medium', 'Low'].map(p => `<option value="${p}" ${c.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
           </select>
         </div>
         <div class="form-group">
           <label class="form-label">${Helpers.esc(t('updateStatus'))}</label>
           <select id="adm-stat" class="form-control">
             ${['Submitted', 'Under Verification', 'Assigned', 'In Progress', 'Resolved', 'Rejected'].map(s => `<option value="${s}" ${c.status === s ? 'selected' : ''}>${s}</option>`).join('')}
           </select>
         </div>
         <div class="form-group full">
           <label class="form-label">Admin Assignment / Status Remarks</label>
           <input id="adm-note" class="form-control" value="Updated by Main Administrator (Demo)" />
         </div>
       </div>`,
      `<button class="btn btn-outline" onclick="App.closeModal()">Cancel</button>
       <button class="btn btn-primary" onclick="AdminPage.saveManagedComplaint('${c.id}')">Save Updates</button>`
    );
  },

  saveManagedComplaint(id) {
    const c = window.AppState.data.complaints.find(x => x.id === id);
    if (!c) return;
    const prevStatus = c.status;
    c.departmentId = document.getElementById('adm-dept').value;
    c.priority = document.getElementById('adm-prio').value;
    c.status = document.getElementById('adm-stat').value;
    const note = document.getElementById('adm-note').value.trim() || 'Updated by Main Admin';
    c.remarks = note;
    c.history.push({
      status: c.status,
      date: Helpers.nowDisplay(),
      actor: 'Main Administrator (Demo)',
      note: `${note} [${Helpers.getDeptName(c.departmentId)}, Priority: ${c.priority}]`
    });
    const gp = window.AppState.data.panchayats.find(p => p.code === c.gpCode);
    if (gp && prevStatus !== 'Resolved' && c.status === 'Resolved') {
      gp.pending = Math.max(0, gp.pending - 1);
      gp.resolved += 1;
    }
    window.DataStore.save(window.AppState.data);
    App.closeModal();
    App.toast(`Complaint ${id} updated.`, 'success');
    App.render();
  },

  renderUsers() {
    const users = window.AppState.data.users.filter(u => this.userTab === 'ALL' || u.role === this.userTab);
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">${Icons.users()} <span>${Helpers.esc(t('userMgmt'))}</span></h2>
            <div class="card-subtitle">Sample Citizen, Department Officer, and Main Administrator accounts (Demo Directory)</div>
          </div>
          <div class="flex-gap">
            ${['ALL', 'Citizen', 'Department Officer', 'Main Administrator'].map(r => `
              <button class="btn ${this.userTab === r ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="AdminPage.userTab='${r}'; App.render();">${r === 'ALL' ? 'All Roles' : r}</button>
            `).join('')}
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>User ID</th><th>Name</th><th>Role</th><th>Panchayat / Department</th><th>Contact (Masked)</th><th>Account Status</th><th>Demo Action</th></tr>
            </thead>
            <tbody>
              ${users.map(u => `
                <tr>
                  <td><span class="id-code">${Helpers.esc(u.id)}</span></td>
                  <td style="font-weight:600;">${Helpers.esc(u.name)}</td>
                  <td><span class="badge badge-assigned">${Helpers.esc(u.role)}</span></td>
                  <td>${Helpers.esc(u.assoc)}</td>
                  <td>${Helpers.esc(u.contact)}</td>
                  <td><span class="badge ${u.status === 'Active' ? 'badge-resolved' : 'badge-rejected'}">${Helpers.esc(u.status)}</span></td>
                  <td>
                    <button class="btn btn-outline btn-sm" onclick="AdminPage.toggleUserStatus('${u.id}')">
                      ${u.status === 'Active' ? 'Deactivate' : 'Activate'}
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

  toggleUserStatus(uid) {
    const u = window.AppState.data.users.find(x => x.id === uid);
    if (!u) return;
    u.status = u.status === 'Active' ? 'Inactive' : 'Active';
    window.DataStore.save(window.AppState.data);
    App.toast(`${u.name} marked ${u.status} (Demo).`, 'success');
    App.render();
  },

  renderReports() {
    const isTa = window.AppState.lang === 'ta';
    const st = this.getAdminStats();
    const resPct = ((st.resolvedComplaints / Math.max(1, st.totalComplaints)) * 100).toFixed(1);
    const gps = window.AppState.data.panchayats;
    const depts = window.AppState.data.departments;

    return `
      <div class="flex-between mb-3">
        <div>
          <h2 style="margin:0;color:var(--primary);">${Helpers.esc(t('reportsAnalytics'))}</h2>
          <div class="text-sm text-muted">Illustrative analytics across ${window.AppState.data.panchayats.length} Gram Panchayats and 6 Departments</div>
        </div>
        <div class="flex-gap">
          <button class="btn btn-outline" onclick="AdminPage.demoExport('PDF')">${Icons.download()} <span>${Helpers.esc(t('exportPdf'))}</span></button>
          <button class="btn btn-secondary" onclick="AdminPage.demoExport('Excel')">${Icons.download()} <span>${Helpers.esc(t('exportExcel'))}</span></button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div><div class="kpi-label">Overall Resolution %</div><div class="kpi-value" style="color:var(--success);">${resPct}%</div></div>
          <div class="kpi-icon green">${Icons.checkCircle()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Pending Complaints</div><div class="kpi-value" style="color:var(--pending);">${st.pendingComplaints}</div></div>
          <div class="kpi-icon amber">${Icons.clock()}</div>
        </div>
        <div class="kpi-card">
          <div><div class="kpi-label">Total Union Complaints</div><div class="kpi-value">${st.totalComplaints}</div></div>
          <div class="kpi-icon navy">${Icons.barChart()}</div>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <div class="card">
          <div class="card-header"><h3 class="card-title">Department-wise Complaints</h3></div>
          <div class="card-body">
            ${Charts.horizontalBars(depts.map(d => ({ label: isTa ? d.nameTa : d.nameEn, value: d.total, color: '#0F2A4A' })))}
          </div>
        </div>
        <div class="card">
          <div class="card-header"><h3 class="card-title">Monthly Complaint Trends</h3></div>
          <div class="card-body">
            ${Charts.lineTrend(window.DemoSeed.monthlyTrends)}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3 class="card-title">All ${window.AppState.data.panchayats.length} Gram Panchayats — Complaint Breakdown</h3></div>
        <div class="card-body">
          ${Charts.bar(gps.slice(0, 20).map(p => ({ label: p.nameEn, shortLabel: p.num, value: p.total, value2: p.resolved })), { showLegend: true, legendLabels: ['Total (GP 01–20)', 'Resolved'] })}
          <div class="mt-3">
            ${Charts.bar(gps.slice(20).map(p => ({ label: p.nameEn, shortLabel: p.num, value: p.total, value2: p.resolved })), { showLegend: true, legendLabels: ['Total (GP 21–40)', 'Resolved'] })}
          </div>
        </div>
      </div>
    `;
  },

  demoExport(type) {
    if (type === 'Excel') {
      const rows = [['Complaint ID', 'Citizen', 'Category', 'Panchayat', 'Department', 'Date', 'Priority', 'Status']];
      window.AppState.data.complaints.forEach(c => {
        rows.push([c.id, c.citizenName, c.category, c.gpCode, Helpers.getDeptName(c.departmentId), c.submittedDate, c.priority, c.status]);
      });
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'gp24_demo_complaints_report.csv';
      a.click();
      URL.revokeObjectURL(url);
      App.toast('Downloaded sample CSV report (Demo Excel export).', 'success');
    } else {
      App.openModal(
        'PDF Report Export (Prototype Demonstration)',
        `<div class="alert alert-info">${Icons.fileText()} <span>Full PDF generation will be connected in the production backend.</span></div>
         <p class="text-sm text-muted">In production, this button generates a formatted Tamil/English Panchayat Union grievance summary PDF signed with timestamp and officer metrics.</p>`,
        `<button class="btn btn-primary" onclick="App.closeModal()">OK</button>`
      );
    }
  },

  renderSettings() {
    const s = window.AppState.data.settings;
    return `
      <div class="grid-2">
        <div class="card">
          <div class="card-header"><h3 class="card-title">${Icons.settings()} <span>Language & Notification Settings (Demo)</span></h3></div>
          <div class="card-body" style="display:grid;gap:14px;">
            <div class="flex-between">
              <div><strong>Interface Language</strong><div class="text-sm text-light">Switch between English and Tamil UI</div></div>
              <div class="flex-gap">
                <button class="btn ${window.AppState.lang === 'en' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.setLang('en')">English</button>
                <button class="btn ${window.AppState.lang === 'ta' ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="App.setLang('ta')">தமிழ்</button>
              </div>
            </div>
            <hr style="border:none;border-top:1px solid var(--border);margin:2px 0;"/>
            <label class="flex-between" style="cursor:pointer;">
              <div><strong>SMS Status Alerts (Prototype Toggle)</strong><div class="text-sm text-light">Disabled for live SMS in prototype</div></div>
              <input type="checkbox" ${s.smsAlerts ? 'checked' : ''} onchange="AdminPage.toggleSetting('smsAlerts', this.checked)" />
            </label>
            <label class="flex-between" style="cursor:pointer;">
              <div><strong>Auto-assign Department by Category</strong><div class="text-sm text-light">Route submitted complaints automatically</div></div>
              <input type="checkbox" ${s.autoAssignDept ? 'checked' : ''} onchange="AdminPage.toggleSetting('autoAssignDept', this.checked)" />
            </label>
            <label class="flex-between" style="cursor:pointer;">
              <div><strong>SLA Overdue Escalation Flag</strong><div class="text-sm text-light">Highlight overdue grievances in Department Portal</div></div>
              <input type="checkbox" ${s.emailEscalation ? 'checked' : ''} onchange="AdminPage.toggleSetting('emailEscalation', this.checked)" />
            </label>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h3 class="card-title">Priority SLA & Categories</h3></div>
          <div class="card-body">
            <div class="grid-3 mb-3">
              <div class="media-box"><strong>High</strong><div class="text-sm text-muted">${s.slaHighHours} hrs SLA</div></div>
              <div class="media-box"><strong>Medium</strong><div class="text-sm text-muted">${s.slaMediumHours} hrs SLA</div></div>
              <div class="media-box"><strong>Low</strong><div class="text-sm text-muted">${s.slaLowHours} hrs SLA</div></div>
            </div>
            <h4 style="margin:12px 0 8px;color:var(--primary);">Configured Categories (6)</h4>
            <div class="flex-gap">
              ${window.DemoSeed.categories.map(c => `<span class="badge badge-assigned">${Helpers.esc(c.nameEn)}</span>`).join('')}
            </div>
          </div>
        </div>

        <div class="card" style="grid-column:1 / -1;">
          <div class="card-header"><h3 class="card-title">Application Information & Prototype Controls</h3></div>
          <div class="card-body flex-between">
            <div class="text-sm text-muted">
              <strong>Gram Panchayat – Unified Citizen Grievance Management Web Application</strong><br/>
              Prototype Version 1.0 • Roles: Citizen, Department Officer, Main Administrator • Local Browser State Only
            </div>
            <button class="btn btn-danger" onclick="App.resetAllDemoData()">
              ${Icons.refresh()} <span>${Helpers.esc(t('resetDemoData'))}</span>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  toggleSetting(key, val) {
    window.AppState.data.settings[key] = val;
    window.DataStore.save(window.AppState.data);
    App.toast('Demo setting updated.', 'success');
  }
};
