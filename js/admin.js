(function () {
  const app = document.getElementById("app");
  const escapeHtml = window.CivicDeskApp.escapeHtml;
  const store = window.CivicDeskStorage;
  const Auth = window.CivicDeskAuth;
  const TERMINAL_STATUSES = ["Rejected", "Issued", "Cancelled"];
  const APPLICATION_TRANSITIONS = Object.freeze({
    "Submitted": ["In Review", "Rejected", "Cancelled"],
    "In Review": ["Flagged / Needs Review", "Verified", "Rejected", "Cancelled"],
    "Flagged / Needs Review": ["In Review", "Verified", "Rejected", "Cancelled"],
    "Verified": ["Approved", "Rejected", "Cancelled"],
    "Approved": ["Issued", "Rejected", "Cancelled"],
    "Rejected": [],
    "Issued": [],
    "Cancelled": []
  });

  function hasAdminPermission(user) {
    return Boolean(user && Auth.requireRole("administrator") && Auth.getCurrentUser()?.id === user.id);
  }

  function hasEmployeePermission(user, application) {
    return Boolean(user && Auth.requireRole("employee") && Auth.getCurrentUser()?.id === user.id && application?.assignedEmployeeId === user.id);
  }

  function canTransitionApplication(application, nextStatus) {
    if (!application || TERMINAL_STATUSES.includes(application.status)) return false;
    return (APPLICATION_TRANSITIONS[application.status] || []).includes(nextStatus);
  }

  function statusClass(status) {
    return status.toLowerCase().replaceAll(" ", "-").replaceAll("/", "");
  }

  function addNotification(state, citizenId, type, message, applicationId) {
    state.notifications.push({
      id: "NOT-" + Date.now(),
      citizenId,
      type,
      message,
      relatedApplicationId: applicationId,
      createdAt: new Date().toISOString(),
      read: false
    });
  }

  function addEmail(state, citizen, subject, applicationId) {
    const application = state.applications.find(candidate => candidate.id === applicationId);
    const rejectionDetail = subject === "Application rejected" && application?.rejectionReason
      ? ` Reason: ${application.rejectionReason} Administrator contact: fictional-admin@example.test`
      : "";
    state.emails.push({
      id: "EMAIL-" + Date.now(),
      recipient: citizen.email,
      subject: "CivicDesk: " + subject,
      message: `Fictional status update for ${applicationId}.${rejectionDetail}`,
      applicationId,
      createdAt: new Date().toISOString(),
      deliveryStatus: "Demonstration delivered"
    });
  }

  function showWorkspace(user, title, active, content) {
    app.innerHTML = window.CivicDeskApp.workspaceLayout(title, active, user, content);
    const signOut = document.getElementById("sign-out");
    if (signOut) signOut.addEventListener("click", () => {
      Auth.signOut();
      window.location.hash = "#login";
      window.CivicDeskApp.showToast("You have been signed out.");
    });
  }

  function employeeCanAccess(user, application) {
    return Auth.requireRole("employee") && application.assignedEmployeeId === user.id;
  }

  function renderEmployeeQueue(user) {
    const state = store.getState();
    const assigned = state.applications.filter(application => employeeCanAccess(user, application));
    const content = `
      <div class="grid four">
        ${[
          ["Assigned", assigned.length],
          ["Submitted", assigned.filter(item => item.status === "Submitted").length],
          ["In Review", assigned.filter(item => item.status === "In Review").length],
          ["Needs Review", assigned.filter(item => item.status.includes("Flagged")).length]
        ].map(([label, value]) => `<article class="card stat-card"><span class="stat-value">${value}</span><span class="stat-label">${escapeHtml(label)}</span></article>`).join("")}
      </div>
      <div class="card" style="margin-top:16px"><div class="card-body">
        <div class="form-grid">
          <div class="field"><label for="employee-search">Search</label><input id="employee-search" type="search" placeholder="Application or citizen"></div>
          <div class="field"><label for="employee-filter">Status</label><select id="employee-filter"><option value="">All statuses</option>${["Submitted","In Review","Flagged / Needs Review","Verified","Approved","Rejected","Issued","Cancelled"].map(status => `<option>${escapeHtml(status)}</option>`).join("")}</select></div>
        </div>
        <div class="table-wrap" style="margin-top:14px"><table id="employee-table"><thead><tr><th>ID</th><th>Citizen</th><th>Certificate</th><th>Status</th><th>Action</th></tr></thead><tbody>
          ${assigned.length ? assigned.map(application => {
            const citizen = state.users.find(userItem => userItem.id === application.citizenId);
            return `<tr data-status="${escapeHtml(application.status)}" data-search="${escapeHtml((application.id + " " + (citizen?.name || "")).toLowerCase())}"><td>${escapeHtml(application.id)}</td><td>${escapeHtml(citizen?.name || "Unknown citizen")}</td><td>${escapeHtml(application.certificateType)}</td><td><span class="status ${statusClass(application.status)}">${escapeHtml(application.status)}</span></td><td><a class="button small secondary" href="#employee-application-${encodeURIComponent(application.id)}">Review</a></td></tr>`;
          }).join("") : `<tr><td colspan="5" class="empty-state">No assigned applications.</td></tr>`}
        </tbody></table></div>
      </div></div>`;
    showWorkspace(user, "Employee assigned queue", "#employee-workspace", content);
    const search = document.getElementById("employee-search");
    const filter = document.getElementById("employee-filter");
    function filterRows() {
      const query = search.value.trim().toLowerCase();
      const status = filter.value;
      document.querySelectorAll("#employee-table tbody tr[data-status]").forEach(row => {
        row.style.display = (!status || row.dataset.status === status) && row.dataset.search.includes(query) ? "" : "none";
      });
    }
    search.addEventListener("input", filterRows);
    filter.addEventListener("change", filterRows);
  }

  function renderEmployeeDetail(user, applicationId) {
    const state = store.getState();
    const application = state.applications.find(candidate => candidate.id === applicationId);
    if (!application || !employeeCanAccess(user, application)) {
      showWorkspace(user, "Application access restricted", "#employee-workspace", `<div class="notice danger">This application is not assigned to you. Employee record access is restricted.</div>`);
      return;
    }
    const citizen = state.users.find(candidate => candidate.id === application.citizenId);
    const applicant = application.applicantSnapshot || citizen;
    const record = state.governmentRecords.find(candidate => candidate.fictionalId === applicant.fictionalId);
    const content = `
      <div class="page-heading"><div><h2>${escapeHtml(application.certificateType)}</h2><p>${escapeHtml(application.id)} · <span class="status ${statusClass(application.status)}">${escapeHtml(application.status)}</span></p></div><a class="button secondary" href="#employee-workspace">Back to assigned queue</a></div>
      <div class="grid two">
        <section class="card"><div class="card-body"><h3>Applicant information</h3>
          ${["name","dob","address","district","phone","email","fictionalId"].map(field => `<p><strong>${escapeHtml(field === "fictionalId" ? "Fictional ID" : field.charAt(0).toUpperCase() + field.slice(1))}:</strong> ${escapeHtml(applicant[field] || "Not provided")}</p>`).join("")}
        </div></section>
        <section class="card"><div class="card-body"><h3>Fictional government record</h3>
          ${record ? ["name","dob","address","district","fictionalId"].map(field => `<p><strong>${escapeHtml(field === "fictionalId" ? "Fictional ID" : field.charAt(0).toUpperCase() + field.slice(1))}:</strong> ${escapeHtml(record[field])}</p>`).join("") : `<div class="notice danger">No fictional government record found.</div>`}
        </div></section>
      </div>
      <section class="card" style="margin-top:16px"><div class="card-body"><h3>Supporting request documents</h3>${application.documents.map(document => `<p><strong>${escapeHtml(document.name)}</strong><br>${escapeHtml(document.metadata)}</p>`).join("")}<p class="form-help">Employee access includes supporting request metadata only, not issued certificate editing.</p></div></section>
      <section class="card" style="margin-top:16px"><div class="card-body">
        <h3>Verification and review</h3>
        ${application.verification ? `<div class="notice ${application.verification.result === "Matched" ? "success" : "warning"}"><strong>${escapeHtml(application.verification.result)}</strong>${application.verification.mismatches?.length ? "<br>Mismatched fields: " + application.verification.mismatches.map(escapeHtml).join(", ") : ""}</div>` : ""}
        ${application.status === "Flagged / Needs Review" ? `
          <div class="notice warning"><strong>Flag resolution:</strong> Document corrections, then reverify against the fictional government record.</div>
          <div class="form-grid" style="margin-top:12px">
            <div class="field"><label for="correction-name">Corrected name</label><input id="correction-name" value="${escapeHtml(applicant.name || "")}"></div>
            <div class="field"><label for="correction-dob">Corrected date of birth</label><input id="correction-dob" type="date" value="${escapeHtml(applicant.dob || "")}"></div>
            <div class="field"><label for="correction-address">Corrected address</label><input id="correction-address" value="${escapeHtml(applicant.address || "")}"></div>
            <div class="field"><label for="correction-district">Corrected district</label><input id="correction-district" value="${escapeHtml(applicant.district || "")}"></div>
            <div class="field full"><label for="correction-notes">Resolution findings</label><textarea id="correction-notes" placeholder="Document how the mismatch was reviewed or corrected">${escapeHtml(application.resolutionNotes || "")}</textarea></div>
          </div>
          <button class="button" type="button" id="resolve-and-reverify" style="margin-top:12px">Document resolution and reverify</button>
        ` : ""}
        <div class="form-grid" style="margin-top:14px">
          <div class="field full"><label for="review-notes">Review notes</label><textarea id="review-notes" placeholder="Demonstration review note"></textarea></div>
        </div>
        <div class="header-actions" style="margin-top:14px">
          <button class="button" type="button" id="mark-review">Mark in review</button>
          <button class="button secondary" type="button" id="verify-record">Verify fictional record</button>
          <button class="button danger" type="button" id="report-conflict">Report conflict of interest</button>
          ${application.status === "Approved" ? `<button class="button" type="button" id="issue-approved">Authorized provider: issue certificate</button>` : ""}
        </div>
      </div></section>`;
    showWorkspace(user, "Employee application review", "#employee-workspace", content);

    document.getElementById("mark-review").addEventListener("click", () => {
      const notes = document.getElementById("review-notes").value.trim();
      const current = store.getState();
      const currentApplication = current.applications.find(candidate => candidate.id === applicationId);
      currentApplication.reviewNotes = notes;
      store.saveState(current);
      transitionApplication(applicationId, "In Review", notes ? `Employee review notes: ${notes}` : "Employee marked the application under review.", user);
    });
    const resolveButton = document.getElementById("resolve-and-reverify");
    if (resolveButton) resolveButton.addEventListener("click", () => {
      if (!hasEmployeePermission(user, application)) {
        window.CivicDeskApp.showToast("Employee permission or assignment is no longer valid.");
        return;
      }
      const current = store.getState();
      const currentApplication = current.applications.find(candidate => candidate.id === applicationId);
      if (!currentApplication) return;
      currentApplication.applicantSnapshot = {
        ...(currentApplication.applicantSnapshot || {}),
        name: currentApplication.applicantSnapshot?.name || citizen?.name || "",
        dob: currentApplication.applicantSnapshot?.dob || citizen?.dob || "",
        address: currentApplication.applicantSnapshot?.address || citizen?.address || "",
        district: currentApplication.applicantSnapshot?.district || citizen?.district || "",
        phone: currentApplication.applicantSnapshot?.phone || citizen?.phone || "",
        email: currentApplication.applicantSnapshot?.email || citizen?.email || "",
        fictionalId: currentApplication.applicantSnapshot?.fictionalId || citizen?.fictionalId || ""
      };
      currentApplication.applicantSnapshot.name = document.getElementById("correction-name").value.trim();
      currentApplication.applicantSnapshot.dob = document.getElementById("correction-dob").value;
      currentApplication.applicantSnapshot.address = document.getElementById("correction-address").value.trim();
      currentApplication.applicantSnapshot.district = document.getElementById("correction-district").value.trim();
      currentApplication.resolutionNotes = document.getElementById("correction-notes").value.trim();
      currentApplication.timeline.push({
        status: "In Review",
        date: new Date().toISOString(),
        note: currentApplication.resolutionNotes ? `Mismatch resolution documented: ${currentApplication.resolutionNotes}` : "Mismatch resolution documented."
      });
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Documented mismatch resolution for ${applicationId}`, createdAt: new Date().toISOString() });
      store.saveState(current);
      verifyApplication(applicationId, user, citizen);
    });
    document.getElementById("verify-record").addEventListener("click", () => {
      verifyApplication(applicationId, user, citizen);
    });
    const issueApproved = document.getElementById("issue-approved");
    if (issueApproved) issueApproved.addEventListener("click", () => {
      if (!window.confirm("Issue this administratively approved fictional certificate?")) return;
      issueCertificate(applicationId, user, "provider");
    });
    document.getElementById("report-conflict").addEventListener("click", () => {
      if (!hasEmployeePermission(user, application)) {
        window.CivicDeskApp.showToast("Employee permission or assignment is no longer valid.");
        return;
      }
      if (!window.confirm("Report a fictional conflict of interest and request reassignment?")) return;
      const current = store.getState();
      current.conflictReports.push({
        id: "COI-" + Date.now(),
        applicationId,
        employeeId: user.id,
        status: "Pending administrator resolution",
        reportedAt: new Date().toISOString()
      });
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Reported conflict for ${applicationId}`, createdAt: new Date().toISOString() });
      store.saveState(current);
      window.CivicDeskApp.showToast("Conflict reported. Administrator reassignment is available.");
    });
  }

  function transitionApplication(applicationId, status, note, actingUser) {
    const current = store.getState();
    const application = current.applications.find(candidate => candidate.id === applicationId);
    if (!application) return;
    if (actingUser && !hasEmployeePermission(actingUser, application)) {
      window.CivicDeskApp.showToast("Employee permission or assignment is no longer valid.");
      return;
    }
    if (TERMINAL_STATUSES.includes(application.status)) {
      window.CivicDeskApp.showToast("This application is in a terminal state and cannot be modified.");
      return;
    }
    if (!canTransitionApplication(application, status)) {
      window.CivicDeskApp.showToast(`Invalid status transition: ${application.status} to ${status}.`);
      return;
    }
    const now = new Date().toISOString();
    application.status = status;
    application.timeline.push({ status, date: now, note });
    const citizen = current.users.find(candidate => candidate.id === application.citizenId);
    if (citizen) {
      addNotification(current, citizen.id, "Application status updated", `${applicationId} status changed to ${status}.`, applicationId);
      addEmail(current, citizen, "Application status updated", applicationId);
    }
    if (status === "Verified") application.decisionAt = now;
    store.saveState(current);
    window.location.reload();
  }

  function verifyApplication(applicationId, user, citizen) {
    const current = store.getState();
    const application = current.applications.find(candidate => candidate.id === applicationId);
    if (!hasEmployeePermission(user, application)) {
      window.CivicDeskApp.showToast("Employee permission or assignment is no longer valid.");
      return;
    }
    if (!application || application.assignedEmployeeId !== user.id) return;
    if (TERMINAL_STATUSES.includes(application.status) || ["Approved", "Verified"].includes(application.status)) {
      window.CivicDeskApp.showToast("This application cannot be verified in its current state.");
      return;
    }
    const applicant = application.applicantSnapshot || citizen;
    let mismatches = [];
    let result = "Matched";
    const record = current.governmentRecords.find(candidate => candidate.fictionalId === applicant?.fictionalId);
    if (!record) {
      mismatches = ["Fictional identification reference"];
    } else {
      const comparableFields = [
        ["name", "Name"],
        ["dob", "Date of birth"],
        ["address", "Address"],
        ["district", "District or province"]
      ];
      comparableFields.forEach(([field, label]) => {
        if (applicant?.[field] && String(applicant[field]).trim().toLowerCase() !== String(record[field] || "").trim().toLowerCase()) {
          mismatches.push(label);
        }
      });
    }
    if (mismatches.length) result = "Mismatch";
    const now = new Date().toISOString();
    application.verification = { result, mismatches, reviewedAt: now, reviewerId: user.id };
    const nextStatus = mismatches.length ? "Flagged / Needs Review" : "Verified";
    if (!canTransitionApplication(application, nextStatus)) {
      window.CivicDeskApp.showToast(`Invalid status transition: ${application.status} to ${nextStatus}.`);
      return;
    }
    application.status = nextStatus;
    application.timeline.push({ status: nextStatus, date: now, note: mismatches.length ? `Fictional record mismatch: ${mismatches.join(", ")}` : "Fictional government records matched." });
    if (mismatches.length) {
      addNotification(current, citizen.id, "Identity verification flag", `${applicationId} was flagged. Further review is required.`, applicationId);
      addEmail(current, citizen, "Identity verification flag", applicationId);
    } else {
      addNotification(current, citizen.id, "Identity verified", `${applicationId} matched the fictional government record and is ready for further administrative review.`, applicationId);
      addEmail(current, citizen, "Identity verified", applicationId);
    }
    current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Verified ${applicationId}: ${result}`, createdAt: now });
    store.saveState(current);
    window.location.reload();
  }

  function renderAdminApplications(user) {
    const state = store.getState();
    const content = `
      <div class="page-heading"><div><h2>Application management</h2><p>Approve only verified requests, reject with reasons, reassign reviewers, and authorize issuance.</p></div></div>
      <div class="form-grid" style="margin-bottom:14px">
        <div class="field"><label for="admin-app-search">Search</label><input id="admin-app-search" type="search" placeholder="Application, citizen, or certificate"></div>
        <div class="field"><label for="admin-app-filter">Status</label><select id="admin-app-filter"><option value="">All statuses</option>${["Submitted","In Review","Flagged / Needs Review","Verified","Approved","Rejected","Issued","Cancelled"].map(status => `<option>${escapeHtml(status)}</option>`).join("")}</select></div>
      </div>
      <div class="card"><div class="card-body table-wrap"><table id="admin-app-table"><thead><tr><th>ID</th><th>Citizen</th><th>Certificate</th><th>Reviewer</th><th>Status</th><th>Action</th></tr></thead><tbody>
        ${state.applications.map(application => {
          const citizen = state.users.find(candidate => candidate.id === application.citizenId);
          const reviewer = state.users.find(candidate => candidate.id === application.assignedEmployeeId);
          return `<tr data-status="${escapeHtml(application.status)}" data-search="${escapeHtml((application.id + " " + (citizen?.name || "") + " " + application.certificateType).toLowerCase())}"><td>${escapeHtml(application.id)}</td><td>${escapeHtml(citizen?.name || "Unknown")}</td><td>${escapeHtml(application.certificateType)}</td><td>${escapeHtml(reviewer?.name || "Unassigned")}</td><td><span class="status ${statusClass(application.status)}">${escapeHtml(application.status)}</span></td><td><a class="button small secondary" href="#admin-application-${encodeURIComponent(application.id)}">Review</a></td></tr>`;
        }).join("")}
      </tbody></table></div></div>`;
    showWorkspace(user, "Application management", "#admin-applications", content);
    const search = document.getElementById("admin-app-search");
    const filter = document.getElementById("admin-app-filter");
    function filterRows() {
      const query = search.value.toLowerCase();
      const status = filter.value;
      document.querySelectorAll("#admin-app-table tbody tr[data-status]").forEach(row => {
        row.style.display = (!status || row.dataset.status === status) && row.dataset.search.includes(query) ? "" : "none";
      });
    }
    search.addEventListener("input", filterRows);
    filter.addEventListener("change", filterRows);
  }

  function renderAdminDetail(user, applicationId) {
    if (!Auth.requireRole("administrator")) {
      window.location.hash = "#login";
      return;
    }
    const state = store.getState();
    const application = state.applications.find(candidate => candidate.id === applicationId);
    if (!application) {
      showWorkspace(user, "Application not found", "#admin-applications", `<div class="notice danger">Application not found.</div>`);
      return;
    }
    const citizen = state.users.find(candidate => candidate.id === application.citizenId);
    const applicant = application.applicantSnapshot || citizen;
    const reviewers = state.users.filter(candidate => candidate.role === "employee" && candidate.approvalStatus === "Active");
    const conflicts = (state.conflictReports || []).filter(report => report.applicationId === applicationId);
    const content = `
      <div class="page-heading"><div><h2>${escapeHtml(application.certificateType)}</h2><p>${escapeHtml(application.id)} · <span class="status ${statusClass(application.status)}">${escapeHtml(application.status)}</span></p></div><a class="button secondary" href="#admin-applications">Back to applications</a></div>
      <div class="grid two">
        <section class="card"><div class="card-body"><h3>Citizen and application</h3><p><strong>Citizen:</strong> ${escapeHtml(citizen?.name)}</p><p><strong>Fictional ID:</strong> ${escapeHtml(applicant.fictionalId)}</p><p><strong>Submitted:</strong> ${escapeHtml(application.submittedAt)}</p>${Object.entries(application.details || {}).map(([key, value]) => `<p><strong>${escapeHtml(key)}:</strong> ${escapeHtml(value)}</p>`).join("")}</div></section>
        <section class="card"><div class="card-body">
          <h3>Verification result</h3>${application.verification ? `<div class="notice ${application.verification.result === "Matched" ? "success" : "warning"}"><strong>${escapeHtml(application.verification.result)}</strong>${application.verification.mismatches?.length ? "<br>Mismatches: " + application.verification.mismatches.map(escapeHtml).join(", ") : ""}</div>` : `<div class="notice warning">No verification result recorded.</div>`}
          <p><strong>Supporting documents:</strong></p>${application.documents.map(document => `<p>${escapeHtml(document.name)} — ${escapeHtml(document.metadata)}</p>`).join("")}
          ${application.status !== "Issued" && application.status !== "Cancelled" ? `
            <div class="form-grid" style="margin-top:12px">
              <div class="field"><label for="document-name">Document name</label><input id="document-name" value="Supporting declaration"></div>
              <div class="field"><label for="document-metadata">Fictional metadata</label><input id="document-metadata" value="Metadata reviewed by administrator"></div>
            </div>
            <button class="button small secondary" type="button" id="update-document" style="margin-top:10px">Add/update document metadata</button>
          ` : `<p class="form-help">Official issued certificate contents are read-only. Supporting metadata can be managed only before issuance/cancellation resolution.</p>`}
        </div></section>
      </div>
      <section class="card" style="margin-top:16px"><div class="card-body">
        <h3>Administrative decision</h3>
        <div class="form-grid">
          <div class="field"><label for="reviewer-select">Assigned reviewer</label><select id="reviewer-select">${reviewers.map(reviewer => `<option value="${reviewer.id}" ${reviewer.id === application.assignedEmployeeId ? "selected" : ""}>${escapeHtml(reviewer.name)} — ${escapeHtml(reviewer.assignedDistrict || "Demonstration reviewer")}</option>`).join("")}</select></div>
          <div class="field"><label for="reject-reason">Rejection reason</label><textarea id="reject-reason" placeholder="Required for rejection"></textarea></div>
        </div>
        ${conflicts.length ? `<div class="notice warning" style="margin-top:12px">${conflicts.length} conflict-of-interest report(s) pending reassignment resolution.</div>` : ""}
        <div class="header-actions" style="margin-top:14px">
          <button class="button secondary" type="button" id="reassign-reviewer">Reassign reviewer</button>
          <button class="button" type="button" id="approve-app" ${application.status !== "Verified" ? "disabled" : ""}>Approve verified application</button>
          <button class="button danger" type="button" id="reject-app">Reject with reason</button>
          <button class="button secondary" type="button" id="issue-app" disabled>Issuance performed by assigned provider</button>
        </div>
      </div></section>
      <section class="card" style="margin-top:16px"><div class="card-body"><h3>Application history</h3>${application.timeline.map(entry => `<p><span class="status ${statusClass(entry.status)}">${escapeHtml(entry.status)}</span> · ${escapeHtml(entry.date)}<br>${escapeHtml(entry.note)}</p>`).join("")}</div></section>`;
    showWorkspace(user, "Administrative application review", "#admin-applications", content);

    document.getElementById("reassign-reviewer").addEventListener("click", () => {
      if (!hasAdminPermission(user)) {
        window.CivicDeskApp.showToast("Administrator authentication or approved-device permission is no longer valid.");
        return;
      }
      const reviewerId = document.getElementById("reviewer-select").value;
      const current = store.getState();
      const currentApplication = current.applications.find(candidate => candidate.id === applicationId);
      if (!currentApplication || TERMINAL_STATUSES.includes(currentApplication.status)) {
        window.CivicDeskApp.showToast("Terminal applications cannot be reassigned.");
        return;
      }
      currentApplication.assignedEmployeeId = reviewerId;
      current.conflictReports = (current.conflictReports || []).map(report => report.applicationId === applicationId ? { ...report, status: "Resolved by reassignment", resolvedBy: user.id, resolvedAt: new Date().toISOString() } : report);
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Reassigned ${applicationId}`, createdAt: new Date().toISOString() });
      store.saveState(current);
      window.CivicDeskApp.showToast("Reviewer reassigned and conflict resolved.");
      window.location.reload();
    });
    const updateDocument = document.getElementById("update-document");
    if (updateDocument) updateDocument.addEventListener("click", () => {
      if (!hasAdminPermission(user)) {
        window.CivicDeskApp.showToast("Administrator authentication or approved-device permission is no longer valid.");
        return;
      }
      const name = document.getElementById("document-name").value.trim();
      const metadata = document.getElementById("document-metadata").value.trim();
      if (!name || !metadata) {
        window.CivicDeskApp.showToast("Document name and metadata are required.");
        return;
      }
      const current = store.getState();
      const currentApplication = current.applications.find(candidate => candidate.id === applicationId);
      if (!currentApplication || TERMINAL_STATUSES.includes(currentApplication.status)) {
        window.CivicDeskApp.showToast("Supporting documents cannot be modified after issuance or terminal status.");
        return;
      }
      const existing = currentApplication.documents.find(document => document.name === name);
      if (existing) existing.metadata = metadata;
      else currentApplication.documents.push({ name, metadata });
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Updated supporting document metadata for ${applicationId}`, createdAt: new Date().toISOString() });
      store.saveState(current);
      window.CivicDeskApp.showToast("Supporting document metadata updated.");
      window.location.reload();
    });
    document.getElementById("approve-app").addEventListener("click", () => {
      approveApplication(applicationId, user);
    });
    document.getElementById("reject-app").addEventListener("click", () => {
      const reason = document.getElementById("reject-reason").value.trim();
      if (!reason) {
        window.CivicDeskApp.showToast("A rejection reason is required.");
        document.getElementById("reject-reason").focus();
        return;
      }
      rejectApplication(applicationId, user, reason);
    });
    document.getElementById("issue-app").addEventListener("click", () => {
      issueCertificate(applicationId, user);
    });
  }

  function approveApplication(applicationId, user) {
    if (!hasAdminPermission(user)) {
      window.CivicDeskApp.showToast("Administrator authentication or approved-device permission is no longer valid.");
      return;
    }
    const current = store.getState();
    const application = current.applications.find(candidate => candidate.id === applicationId);
    if (!application || ["Issued","Cancelled","Rejected","Approved"].includes(application.status)) {
      window.CivicDeskApp.showToast("This application cannot be approved in its current state.");
      return;
    }
    if (application.status !== "Verified" || application.verification?.result !== "Matched") {
      window.CivicDeskApp.showToast("Only a matched, verified application can be approved.");
      return;
    }
    const now = new Date().toISOString();
    if (!canTransitionApplication(application, "Approved")) {
      window.CivicDeskApp.showToast(`Invalid status transition: ${application.status} to Approved.`);
      return;
    }
    application.status = "Approved";
    application.decisionAt = now;
    application.timeline.push({ status: "Approved", date: now, note: "Administrative approval recorded." });
    const citizen = current.users.find(candidate => candidate.id === application.citizenId);
    addNotification(current, citizen.id, "Application approved", `${applicationId} was approved and is awaiting issuance.`, applicationId);
    addEmail(current, citizen, "Application approved", applicationId);
    current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Approved ${applicationId}`, createdAt: now });
    store.saveState(current);
    window.location.reload();
  }

  function rejectApplication(applicationId, user, reason) {
    if (!hasAdminPermission(user)) {
      window.CivicDeskApp.showToast("Administrator authentication or approved-device permission is no longer valid.");
      return;
    }
    const current = store.getState();
    const application = current.applications.find(candidate => candidate.id === applicationId);
    if (!application || ["Issued","Cancelled","Rejected"].includes(application.status)) {
      window.CivicDeskApp.showToast("This application is terminal and cannot be rejected.");
      return;
    }
    const now = new Date().toISOString();
    if (!canTransitionApplication(application, "Rejected")) {
      window.CivicDeskApp.showToast(`Invalid status transition: ${application.status} to Rejected.`);
      return;
    }
    application.status = "Rejected";
    application.rejectionReason = reason;
    application.nextStep = "Submit a new corrected application. Previous history remains available.";
    application.decisionAt = now;
    application.timeline.push({ status: "Rejected", date: now, note: reason });
    const citizen = current.users.find(candidate => candidate.id === application.citizenId);
    addNotification(current, citizen.id, "Application rejected", `${applicationId} was rejected: ${reason} Next step: submit a corrected application. Fictional administrator contact: fictional-admin@example.test`, applicationId);
    addEmail(current, citizen, "Application rejected", applicationId);
    current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Rejected ${applicationId}`, createdAt: now });
    store.saveState(current);
    window.location.reload();
  }

  function issueCertificate(applicationId, user, actorMode) {
    if (actorMode !== "provider" && !hasAdminPermission(user)) {
      window.CivicDeskApp.showToast("Administrator authentication or approved-device permission is no longer valid.");
      return;
    }
    const current = store.getState();
    const application = current.applications.find(candidate => candidate.id === applicationId);
    if (!application || ["Issued","Cancelled","Rejected"].includes(application.status)) {
      window.CivicDeskApp.showToast("This application is terminal and cannot be issued.");
      return;
    }
    if (application.status !== "Approved") {
      window.CivicDeskApp.showToast("Administrative approval is required before issuance.");
      return;
    }
    if (actorMode === "provider" && application.assignedEmployeeId !== user.id) {
      window.CivicDeskApp.showToast("Only the assigned service provider can issue this certificate.");
      return;
    }
    if (actorMode === "provider" && !hasEmployeePermission(user, application)) {
      window.CivicDeskApp.showToast("Employee authentication or assignment permission is no longer valid.");
      return;
    }
    const citizen = current.users.find(candidate => candidate.id === application.citizenId);
    const employee = current.users.find(candidate => candidate.id === application.assignedEmployeeId);
    const now = new Date().toISOString();
    if (!canTransitionApplication(application, "Issued")) {
      window.CivicDeskApp.showToast(`Invalid status transition: ${application.status} to Issued.`);
      return;
    }
    const sequence = current.certificates.length + 1;
    const certificate = {
      id: "CERT-2026-" + String(sequence).padStart(4, "0"),
      certificateNumber: "DEMO-CERT-" + (1000 + sequence),
      applicationId,
      citizenId: citizen.id,
      certificateType: application.certificateType,
      issuingDepartment: "E-Province Civic Records Demonstration",
      issuingServiceProvider: employee?.name || "Demonstration service provider",
      validityStatus: "Valid",
      issuedAt: now
    };
    current.certificates.push(certificate);
    application.status = "Issued";
    application.decisionAt = now;
    application.timeline.push({ status: "Issued", date: now, note: `Certificate ${certificate.certificateNumber} issued by assigned service provider ${employee?.name || "Demonstration service provider"} after administrator approval.` });
    addNotification(current, citizen.id, "Certificate issued", `${certificate.certificateNumber} is available in the read-only document library.`, applicationId);
    addEmail(current, citizen, "Certificate issued", applicationId);
    current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Issued ${certificate.certificateNumber}`, createdAt: now });
    store.saveState(current);
    window.location.reload();
  }

  function renderCancellationQueue(user) {
    if (!Auth.requireRole("administrator")) {
      window.location.hash = "#login";
      return;
    }
    const state = store.getState();
    const requests = state.cancellationRequests || [];
    const content = `
      <div class="page-heading"><div><h2>Certificate cancellation requests</h2><p>Review revocation requests without editing original issued certificate contents.</p></div></div>
      <div class="card"><div class="card-body table-wrap">
        <table><thead><tr><th>Request</th><th>Citizen</th><th>Certificate</th><th>Status</th><th>Decision</th></tr></thead><tbody>
          ${requests.length ? requests.map(request => {
            const citizen = state.users.find(candidate => candidate.id === request.citizenId);
            const certificate = state.certificates.find(candidate => candidate.id === request.certificateId);
            return `<tr><td>${escapeHtml(request.id)}</td><td>${escapeHtml(citizen?.name || "Unknown")}</td><td>${escapeHtml(certificate?.certificateNumber || "Unknown")}</td><td><span class="status ${statusClass(request.status)}">${escapeHtml(request.status)}</span></td>
            <td>${request.status === "Pending authorized review" ? `<button class="button small" type="button" data-request="${escapeHtml(request.id)}" data-decision="approve">Approve revocation</button> <button class="button small danger" type="button" data-request="${escapeHtml(request.id)}" data-decision="reject">Reject request</button>` : escapeHtml(request.status)}</td></tr>`;
          }).join("") : `<tr><td colspan="5" class="empty-state">No cancellation requests.</td></tr>`}
        </tbody></table>
      </div></div>`;
    showWorkspace(user, "Cancellation management", "#admin-cancellations", content);
    document.querySelectorAll("[data-request][data-decision]").forEach(button => button.addEventListener("click", () => {
      if (!hasAdminPermission(user)) {
        window.CivicDeskApp.showToast("Administrator authentication or approved-device permission is no longer valid.");
        return;
      }
      if (!window.confirm(`This will ${button.dataset.decision === "approve" ? "approve revocation" : "reject the cancellation request"}. Continue?`)) return;
      const current = store.getState();
      const request = (current.cancellationRequests || []).find(candidate => candidate.id === button.dataset.request);
      if (!request) return;
      const citizen = current.users.find(candidate => candidate.id === request.citizenId);
      const certificate = current.certificates.find(candidate => candidate.id === request.certificateId);
      const application = current.applications.find(candidate => candidate.id === request.applicationId);
      const now = new Date().toISOString();
      if (button.dataset.decision === "approve") {
        request.status = "Approved - Revoked";
        if (certificate) certificate.validityStatus = "Revoked";
      } else {
        request.status = "Rejected";
      }
      request.decidedAt = now;
      request.decidedBy = user.id;
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `${button.dataset.decision === "approve" ? "Approved revocation" : "Rejected cancellation"} ${request.id}`, createdAt: now });
      if (citizen) {
        addNotification(current, citizen.id, "Certificate cancellation decision", `${request.id} was ${request.status.toLowerCase()}.`, request.applicationId);
        addEmail(current, citizen, "Certificate cancellation decision", request.applicationId);
      }
      store.saveState(current);
      window.location.reload();
    }));
  }

  window.CivicDeskAdmin = { renderEmployeeQueue, renderEmployeeDetail, renderAdminApplications, renderAdminDetail, renderCancellationQueue };
})();
