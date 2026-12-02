(function () {
  const app = document.getElementById("app");
  const escapeHtml = window.CivicDeskApp.escapeHtml;
  const stateStore = window.CivicDeskStorage;
  const Auth = window.CivicDeskAuth;
  const V = window.CivicDeskValidation;

  const certificateTypes = [
    "Birth Certificate",
    "Death Certificate",
    "Income Certificate",
    "Caste Certificate",
    "Old-age Pension",
    "Widow Pension",
    "Marriage Certificate",
    "Proof of Residency"
  ];

  function statusClass(status) {
    return status.toLowerCase().replaceAll(" ", "-").replaceAll("/", "");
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

  function notification(state, citizenId, type, message, applicationId) {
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

  function email(state, citizen, type, applicationId) {
    state.emails.push({
      id: "EMAIL-" + Date.now(),
      recipient: citizen.email,
      subject: "CivicDesk: " + type,
      message: `This is a simulated email for ${applicationId || "your CivicDesk account"}.`,
      applicationId: applicationId || null,
      createdAt: new Date().toISOString(),
      deliveryStatus: "Demonstration delivered"
    });
  }

  function renderApplications(user) {
    const state = stateStore.getState();
    const applications = state.applications.filter(item => item.citizenId === user.id);
    const content = `
      <div class="page-heading">
        <div><h2>My applications</h2><p>Search, filter, open, and cancel eligible demonstration requests.</p></div>
        <button class="button" id="show-application-form" type="button">Request a certificate</button>
      </div>
      <div class="card" id="application-form-card" style="display:none;margin-bottom:16px">
        <div class="card-body">
          <h3>New certificate application</h3>
          <form id="application-form" novalidate>
            <div class="form-grid">
              <div class="field"><label for="certificate-type">Certificate type</label><select id="certificate-type" name="certificateType" required>${certificateTypes.map(type => `<option>${escapeHtml(type)}</option>`).join("")}</select></div>
              <div class="field"><label for="reason">Reason for request</label><input id="reason" name="reason" required placeholder="Fictional demonstration purpose"></div>
              <div class="field full"><fieldset id="certificate-specific-fields" class="form-grid" style="border:0;padding:0"></fieldset></div>
              <fieldset class="field full" style="border:0;padding:0"><legend><strong>Metadata-only supporting documents</strong></legend>
                <label><input type="checkbox" name="documents" value="Proof of identity"> Proof of identity</label><br>
                <label><input type="checkbox" name="documents" value="Proof of address"> Proof of address</label><br>
                <label><input type="checkbox" name="documents" value="Requested certificate declaration"> Requested certificate declaration</label>
                <small>Files are not uploaded or stored. Only fictional document metadata is retained.</small>
              </fieldset>
              <label class="field full"><input type="checkbox" id="accuracy-confirmation" name="accuracy"> I confirm that all submitted fictional information is accurate.</label>
            </div>
            <div id="application-form-errors" class="notice danger" role="alert" style="display:none;margin-top:14px"></div>
            <button class="button" type="submit" style="margin-top:16px">Submit application</button>
          </form>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <div class="form-grid" style="margin-bottom:14px">
            <div class="field"><label for="application-search">Search</label><input id="application-search" type="search" placeholder="Application ID or certificate type"></div>
            <div class="field"><label for="status-filter">Status</label><select id="status-filter"><option value="">All statuses</option>${["Submitted","In Review","Flagged / Needs Review","Verified","Approved","Rejected","Issued","Cancelled"].map(status => `<option>${escapeHtml(status)}</option>`).join("")}</select></div>
          </div>
          <div class="table-wrap">
            <table id="application-table">
              <thead><tr><th>Application ID</th><th>Certificate</th><th>Submitted</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>${applications.length ? applications.map(item => `
                <tr data-status="${escapeHtml(item.status)}" data-search="${escapeHtml((item.id + " " + item.certificateType).toLowerCase())}">
                  <td>${escapeHtml(item.id)}</td><td>${escapeHtml(item.certificateType)}</td><td>${escapeHtml(item.submittedAt.slice(0,10))}</td>
                  <td><span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></td>
                  <td><a class="button small secondary" href="#application-${encodeURIComponent(item.id)}">View</a></td>
                </tr>`).join("") : `<tr><td colspan="5" class="empty-state">No applications found.</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </div>`;
    showWorkspace(user, "My applications", "#citizen-applications", content);

    document.getElementById("show-application-form").addEventListener("click", () => {
      const card = document.getElementById("application-form-card");
      card.style.display = card.style.display === "none" ? "block" : "none";
    });
    bindApplicationForm(user);

    const search = document.getElementById("application-search");
    const filter = document.getElementById("status-filter");
    function filterRows() {
      const query = search.value.trim().toLowerCase();
      const status = filter.value;
      document.querySelectorAll("#application-table tbody tr[data-status]").forEach(row => {
        row.style.display = (!status || row.dataset.status === status) && row.dataset.search.includes(query) ? "" : "none";
      });
    }
    search.addEventListener("input", filterRows);
    filter.addEventListener("change", filterRows);
  }

  function bindApplicationForm(user) {
    const form = document.getElementById("application-form");
    const typeSelect = document.getElementById("certificate-type");
    const specificFields = document.getElementById("certificate-specific-fields");
    const fieldDefinitions = {
      "Birth Certificate": [
        ["placeOfBirth", "Place of birth", "text", "Fictional town or facility"],
        ["parentNames", "Parent or guardian names", "text", "Fictional names"]
      ],
      "Death Certificate": [
        ["dateOfDeath", "Date of death", "date", ""],
        ["placeOfDeath", "Place of death", "text", "Fictional town or facility"]
      ],
      "Income Certificate": [
        ["incomeRange", "Fictional annual income range", "text", "For example, $25,000-$40,000"],
        ["incomePurpose", "Purpose of income certificate", "text", "Fictional purpose"]
      ],
      "Caste Certificate": [
        ["classification", "Fictional classification category", "text", "Demonstration category only"],
        ["classificationPurpose", "Purpose of caste certificate", "text", "Fictional purpose"]
      ],
      "Old-age Pension": [
        ["beneficiaryDob", "Beneficiary date of birth", "date", ""],
        ["pensionEligibility", "Pension eligibility details", "text", "Fictional eligibility information"]
      ],
      "Widow Pension": [
        ["spouseName", "Spouse name", "text", "Fictional name"],
        ["spouseDateOfDeath", "Spouse date of death", "date", ""]
      ],
      "Marriage Certificate": [
        ["partnerName", "Partner name", "text", "Fictional name"],
        ["ceremonyDate", "Ceremony date", "date", ""]
      ],
      "Proof of Residency": [
        ["residenceAddress", "Fictional residence address", "text", "Fictional address"],
        ["residenceDuration", "Residence duration and intended use", "text", "For example, 2 years; school enrollment"]
      ]
    };
    const renderSpecificFields = () => {
      specificFields.innerHTML = `<legend><strong>${escapeHtml(typeSelect.value)} details</strong></legend>${fieldDefinitions[typeSelect.value].map(([key, label, type, placeholder]) => `
        <div class="field"><label for="specific-${key}">${escapeHtml(label)}</label><input id="specific-${key}" type="${type}" data-service-field="${escapeHtml(key)}" data-service-label="${escapeHtml(label)}" ${placeholder ? `placeholder="${escapeHtml(placeholder)}"` : ""} required></div>
      `).join("")}`;
    };
    typeSelect.addEventListener("change", renderSpecificFields);
    renderSpecificFields();

    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!Auth.requireRole("citizen") || Auth.getCurrentUser()?.id !== user.id) {
        window.location.hash = "#login";
        return;
      }
      const data = new FormData(form);
      const reason = String(data.get("reason") || "").trim();
      const details = Array.from(specificFields.querySelectorAll("[data-service-field]")).map(field => ({
        label: field.dataset.serviceLabel,
        value: field.value.trim()
      }));
      const documents = data.getAll("documents");
      const errors = [];
      if (reason.length < 10) errors.push("Provide a complete reason for request of at least 10 characters.");
      details.filter(detail => !detail.value).forEach(detail => errors.push(`Provide ${detail.label.toLowerCase()}.`));
      if (!documents.length) errors.push("Select at least one supporting-document metadata option.");
      if (!data.get("accuracy")) errors.push("Confirm that the fictional submitted information is accurate.");
      const errorBox = document.getElementById("application-form-errors");
      if (errors.length) {
        errorBox.style.display = "block";
        errorBox.textContent = errors.join(" ");
        return;
      }

      const state = stateStore.getState();
      const sequence = state.applications.length + 1006;
      const applicationId = "APP-2026-" + sequence;
      const assignedEmployeeId = user.district === "Central Province" ? "USR-EMP-002" : "USR-EMP-001";
      const now = new Date().toISOString();
      const application = {
        id: applicationId,
        citizenId: user.id,
        applicantSnapshot: {
          name: user.name,
          dob: user.dob,
          address: user.address,
          district: user.district,
          phone: user.phone,
          email: user.email,
          fictionalId: user.fictionalId
        },
        certificateType: String(data.get("certificateType")),
        details: { reason, specificDetails: details.map(detail => `${detail.label}: ${detail.value}`).join("; ") },
        submittedAt: now,
        status: "Submitted",
        assignedEmployeeId,
        documents: documents.map(name => ({ name: String(name), metadata: "Fictional metadata only; no file contents stored" })),
        timeline: [{ status: "Submitted", date: now, note: "Application submitted." }],
        verification: null
      };
      state.applications.push(application);
      notification(state, user.id, "Application submitted", `${applicationId} for ${application.certificateType} was submitted.`, applicationId);
      email(state, user, "Application submitted", applicationId);
      state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Submitted ${applicationId}`, createdAt: now });
      stateStore.saveState(state);
      window.CivicDeskApp.showToast(`Application submitted: ${applicationId}`);
      window.location.hash = "application-" + applicationId;
    });
  }

  function renderDetail(user, applicationId) {
    const state = stateStore.getState();
    const item = state.applications.find(candidate => candidate.id === applicationId && candidate.citizenId === user.id);
    if (!item) {
      showWorkspace(user, "Application not available", "#citizen-applications", `<div class="notice danger">This application does not belong to your account or could not be found.</div>`);
      return;
    }
    const applicant = item.applicantSnapshot || user;
    const content = `
      <div class="page-heading"><div><h2>${escapeHtml(item.certificateType)}</h2><p>${escapeHtml(item.id)} · <span class="status ${statusClass(item.status)}">${escapeHtml(item.status)}</span></p></div><a class="button secondary" href="#citizen-applications">Back to applications</a></div>
      <div class="grid two">
        <section class="card"><div class="card-body"><h3>Application details</h3>
          <p><strong>Submitted:</strong> ${escapeHtml(item.submittedAt)}</p>
          ${item.decisionAt ? `<p><strong>Decision date:</strong> ${escapeHtml(item.decisionAt)}</p>` : ""}
          ${item.details ? Object.entries(item.details).map(([key, value]) => `<p><strong>${escapeHtml(key.replaceAll(/([A-Z])/g, " $1").replace(/^./, first => first.toUpperCase()))}:</strong> ${escapeHtml(value)}</p>`).join("") : ""}
          <p><strong>Applicant:</strong> ${escapeHtml(applicant.name)} · ${escapeHtml(applicant.district)}</p>
        </div></section>
        <section class="card"><div class="card-body"><h3>Status timeline</h3>
          ${item.timeline.map(entry => `<p><span class="status ${statusClass(entry.status)}">${escapeHtml(entry.status)}</span><br><strong>${escapeHtml(entry.date)}</strong><br>${escapeHtml(entry.note)}</p>`).join("")}
        </div></section>
      </div>
      ${item.rejectionReason ? `<div class="notice danger" style="margin-top:16px"><strong>Rejection reason:</strong> ${escapeHtml(item.rejectionReason)}<br><strong>Next step:</strong> ${escapeHtml(item.nextStep || "Submit a corrected application.")}<br><strong>Administrator contact:</strong> fictional-admin@example.test</div>` : ""}
      ${["Submitted","In Review","Flagged / Needs Review","Verified"].includes(item.status) ? `<button class="button danger" id="cancel-application" type="button" style="margin-top:16px">Cancel eligible application</button>` : ""}
      ${item.status === "Issued" ? `<button class="button secondary" id="cancel-certificate" type="button" style="margin-top:16px">Request certificate cancellation/revocation</button><p class="form-help">Demonstration assumption: issued-certificate cancellation requires authorization and never directly edits the issued certificate.</p>` : ""}
      <section class="card" style="margin-top:16px"><div class="card-body"><h3>Supporting request documents</h3>${item.documents.map(doc => `<p><strong>${escapeHtml(doc.name)}</strong><br>${escapeHtml(doc.metadata)}</p>`).join("")}</div></section>`;
    showWorkspace(user, "Application details", "#citizen-applications", content);

    const cancelApplication = document.getElementById("cancel-application");
    if (cancelApplication) cancelApplication.addEventListener("click", () => {
      if (!Auth.requireRole("citizen") || Auth.getCurrentUser()?.id !== user.id) {
        window.location.hash = "#login";
        return;
      }
      if (!window.confirm(`Cancel ${item.id}? This action cannot be undone.`)) return;
      const current = stateStore.getState();
      const currentItem = current.applications.find(candidate => candidate.id === item.id && candidate.citizenId === user.id);
      if (!window.CivicDeskApp.canTransitionApplication(currentItem, "Cancelled")) {
        window.CivicDeskApp.showToast("This application cannot be cancelled in its current state.");
        return;
      }
      const now = new Date().toISOString();
      currentItem.status = "Cancelled";
      currentItem.timeline.push({ status: "Cancelled", date: now, note: "Citizen cancelled the eligible application." });
      notification(current, user.id, "Application cancelled", `${item.id} was cancelled.`, item.id);
      email(current, user, "Application cancelled", item.id);
      stateStore.saveState(current);
      window.CivicDeskApp.showToast("Application cancelled.");
      window.location.reload();
    });

    const cancelCertificate = document.getElementById("cancel-certificate");
    if (cancelCertificate) cancelCertificate.addEventListener("click", () => {
      if (!window.confirm("Submit a fictional request to cancel or revoke this issued certificate?")) return;
      const current = stateStore.getState();
      current.cancellationRequests = current.cancellationRequests || [];
      current.cancellationRequests.push({
        id: "CXR-" + Date.now(),
        certificateId: state.certificates.find(cert => cert.applicationId === item.id)?.id,
        applicationId: item.id,
        citizenId: user.id,
        status: "Pending authorized review",
        requestedAt: new Date().toISOString()
      });
      state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Requested certificate cancellation for ${item.id}`, createdAt: new Date().toISOString() });
      notification(current, user.id, "Certificate cancellation requested", `A cancellation request was recorded for ${item.id}.`, item.id);
      email(current, user, "Certificate cancellation requested", item.id);
      stateStore.saveState(current);
      window.CivicDeskApp.showToast("Certificate cancellation request submitted.");
    });
  }

  function renderLibrary(user) {
    const state = stateStore.getState();
    const certificates = state.certificates.filter(cert => cert.citizenId === user.id);
    const content = `
      <div class="page-heading"><div><h2>Document library</h2><p>Only administratively issued fictional certificates appear here.</p></div></div>
      <div class="grid three">${certificates.length ? certificates.map(cert => `
        <article class="card"><div class="card-body">
          <h3>${escapeHtml(cert.certificateType)}</h3><p><strong>${escapeHtml(cert.certificateNumber)}</strong></p>
          <p class="status issued">Issued</p>
          <p><small>Issued ${escapeHtml(cert.issuedAt.slice(0,10))}</small></p>
          <a class="button secondary" href="#certificate-${encodeURIComponent(cert.id)}">Preview</a>
        </div></article>`).join("") : `<div class="card"><div class="card-body empty-state">No issued certificates yet.</div></div>`}</div>`;
    showWorkspace(user, "Document library", "#citizen-library", content);
  }

  function renderCertificate(user, certificateId) {
    const state = stateStore.getState();
    const cert = state.certificates.find(candidate => candidate.id === certificateId && candidate.citizenId === user.id);
    if (!cert) {
      showWorkspace(user, "Certificate unavailable", "#citizen-library", `<div class="notice danger">This certificate is not available in your document library.</div>`);
      return;
    }
    const application = state.applications.find(candidate => candidate.id === cert.applicationId);
    const snapshot = application?.applicantSnapshot || user;
    const content = `
      <div class="page-heading"><div><h2>Read-only certificate preview</h2><p>${escapeHtml(cert.certificateNumber)}</p></div><a class="button secondary" href="#citizen-library">Back to library</a></div>
      <article class="card" id="certificate-preview"><div class="card-body" style="min-height:420px;border:8px solid #eef3f7;text-align:center">
        <p class="notice warning"><strong>DEMONSTRATION ONLY — NOT AN OFFICIAL GOVERNMENT DOCUMENT.</strong></p>
        <h1 style="margin:40px 0 10px;color:var(--navy)">E-Province</h1>
        <h2>${escapeHtml(cert.certificateType)}</h2>
        <p>This fictional certificate is presented for ${escapeHtml(snapshot.name)}.</p>
        <p>Fictional ID: ${escapeHtml(snapshot.fictionalId)}</p>
        <p>District: ${escapeHtml(snapshot.district)}</p>
        <p>Certificate number: ${escapeHtml(cert.certificateNumber)}</p>
        <p>Validity status: ${escapeHtml(cert.validityStatus || "Valid")}</p>
        <p>Application: ${escapeHtml(cert.applicationId)}</p>
        <p>Issuing department: ${escapeHtml(cert.issuingDepartment)}</p>
        <p>Issued: ${escapeHtml(cert.issuedAt.slice(0,10))}</p>
      </div></article>
      <div class="header-actions" style="margin-top:16px">
        <button class="button" type="button" id="print-certificate">Print demonstration document</button>
        <button class="button secondary" type="button" id="download-certificate">Download demonstration text</button>
      </div>`;
    showWorkspace(user, "Certificate preview", "#citizen-library", content);
    document.getElementById("print-certificate").addEventListener("click", () => window.print());
    document.getElementById("download-certificate").addEventListener("click", () => {
      const text = `DEMONSTRATION ONLY — NOT AN OFFICIAL GOVERNMENT DOCUMENT.\n${cert.certificateType}\nCitizen: ${snapshot.name}\nFictional ID: ${snapshot.fictionalId}\nCertificate number: ${cert.certificateNumber}\nApplication: ${cert.applicationId}\nDepartment: ${cert.issuingDepartment}`;
      const blob = new Blob([text], { type: "text/plain" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = cert.certificateNumber + ".txt";
      link.click();
      URL.revokeObjectURL(link.href);
    });
  }

  function renderServiceCenter(user) {
    if (!Auth.requireRole("employee")) {
      window.location.hash = "#login";
      return;
    }
    const state = stateStore.getState();
    const citizens = state.users.filter(candidate => candidate.role === "citizen" && candidate.approvalStatus === "Active");
    const content = `
      <div class="notice warning"><strong>Simulated Common Service Center:</strong> This employee may assist an active fictional citizen. Citizen consent and service-center audit controls are simulated.</div>
      <section class="card" style="margin-top:16px"><div class="card-body">
        <h2>Assisted certificate application</h2>
        <form id="service-center-form" novalidate>
          <div class="form-grid">
            <div class="field"><label for="assist-citizen">Citizen</label><select id="assist-citizen" name="citizenId">${citizens.map(citizen => `<option value="${escapeHtml(citizen.id)}">${escapeHtml(citizen.name)} — ${escapeHtml(citizen.accountNumber)}</option>`).join("")}</select></div>
            <div class="field"><label for="assist-type">Certificate type</label><select id="assist-type" name="certificateType">${certificateTypes.map(type => `<option>${escapeHtml(type)}</option>`).join("")}</select></div>
            <div class="field full"><label for="assist-reason">Assisted reason</label><input id="assist-reason" name="reason" required placeholder="Fictional purpose"></div>
            <div class="field full"><label for="assist-details">Certificate-specific details</label><textarea id="assist-details" name="details" required></textarea></div>
            <label class="field full"><input type="checkbox" name="consent" id="assist-consent" required> Fictional citizen has authorized this assisted submission.</label>
          </div>
          <div id="service-center-error" class="notice danger" style="display:none;margin-top:12px"></div>
          <button class="button" type="submit" style="margin-top:12px">Submit assisted application</button>
        </form>
      </div></section>`;
    showWorkspace(user, "Common Service Center", "#service-center", content);
    const form = document.getElementById("service-center-form");
    if (!form) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!Auth.requireRole("employee") || Auth.getCurrentUser()?.id !== user.id) {
        window.location.hash = "#login";
        return;
      }
      const data = new FormData(form);
      const reason = V.text(data.get("reason"));
      const details = V.text(data.get("details"));
      const error = document.getElementById("service-center-error");
      if (reason.length < 10 || details.length < 10 || !data.get("consent")) {
        error.style.display = "block";
        error.textContent = "Provide complete reason/details and fictional citizen consent.";
        return;
      }
      const current = stateStore.getState();
      const citizen = current.users.find(candidate => candidate.id === data.get("citizenId"));
      if (!citizen || citizen.approvalStatus !== "Active") {
        error.style.display = "block";
        error.textContent = "Assistance is limited to active fictional citizens.";
        return;
      }
      const now = new Date().toISOString();
      const applicationId = "APP-2026-" + (current.applications.length + 1006);
      current.applications.push({
        id: applicationId,
        citizenId: citizen.id,
        applicantSnapshot: {
          name: citizen.name,
          dob: citizen.dob,
          address: citizen.address,
          district: citizen.district,
          phone: citizen.phone,
          email: citizen.email,
          fictionalId: citizen.fictionalId
        },
        certificateType: String(data.get("certificateType")),
        details: { reason, specificDetails: details, assistedBy: user.name, serviceCenter: "Simulated Common Service Center" },
        submittedAt: now,
        status: "Submitted",
        assignedEmployeeId: user.id,
        documents: [{ name: "Citizen authorization", metadata: "Simulated service-center consent metadata" }],
        timeline: [{ status: "Submitted", date: now, note: `Submitted with assistance by ${user.name} at a simulated Common Service Center.` }],
        verification: null
      });
      notification(current, citizen.id, "Application submitted", `${applicationId} was submitted with simulated service-center assistance.`, applicationId);
      email(current, citizen, "Application submitted", applicationId);
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Assisted submission ${applicationId} for ${citizen.name}`, createdAt: now });
      stateStore.saveState(current);
      window.CivicDeskApp.showToast(`Assisted application submitted: ${applicationId}`);
    });
  }

  window.CivicDeskApplications = { renderApplications, renderDetail, renderLibrary, renderCertificate, renderServiceCenter };
})();
