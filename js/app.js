(function () {
  const app = document.getElementById("app");
  const V = window.CivicDeskValidation;
  const Auth = window.CivicDeskAuth;
  let loginStep = "credentials";

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function roleLabel(role) {
    return { citizen: "Citizen", employee: "Government employee", administrator: "Administrator", requester: "Authorized requester" }[role] || "Guest";
  }

  function showToast(message) {
    const region = document.getElementById("toast-region");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 4000);
  }

  function publicHeader() {
    return `
      <header class="public-header">
        <a class="brand" href="#home" aria-label="CivicDesk home">
          <span class="brand-mark" aria-hidden="true">CD</span>
          <span>CivicDesk</span>
        </a>
        <nav class="public-nav" aria-label="Primary navigation">
          <a class="nav-link" href="#home">Home</a>
          <a class="nav-link" href="#services">Services</a>
          <a class="nav-link" href="#help">Help</a>
          <a class="nav-link" href="#requester">Authorized requester</a>
          <a class="nav-link" href="#login">Demo login</a>
        </nav>
      </header>`;
  }

  function homeView() {
    return `
      ${publicHeader()}
      <main id="main-content">
        <section class="hero" aria-labelledby="hero-heading">
          <div>
            <p><strong>E-Province public services demonstration</strong></p>
            <h1 id="hero-heading">Apply for civic certificates with clarity.</h1>
            <p>Register as a fictional citizen, submit metadata-only demonstration documents, and follow a complete application lifecycle through employee review and administrator issuance.</p>
            <div class="hero-actions">
              <a class="button" href="#register">Register demonstration account</a>
              <a class="button secondary" href="#login">Sign in</a>
              <button class="button secondary" type="button" id="reset-demo">Reset demonstration data</button>
            </div>
          </div>
          <aside class="hero-panel" aria-label="Available certificate services">
            <h2>Available certificate services</h2>
            <div class="service-list">
              ${["Birth certificate", "Death certificate", "Income certificate", "Caste certificate", "Old-age pension", "Widow pension", "Marriage certificate", "Proof of residency", "All services"].map(name =>
                `<a href="#login">${escapeHtml(name)} <span aria-hidden="true">→</span></a>`).join("")}
            </div>
          </aside>
        </section>
        <section class="page-wrap" aria-labelledby="role-heading">
          <div class="page-heading"><div><h1 id="role-heading">Explore every role</h1><p>One fictional portal demonstrates each Stage 1–6 workflow.</p></div></div>
          <div class="grid three">
            ${["citizen", "employee", "administrator"].map(role => `
              <article class="card"><div class="card-body">
                <h2>${escapeHtml(roleLabel(role))}</h2>
                <p>${role === "citizen" ? "Apply, track, cancel, and view fictional certificates." : role === "employee" ? "Review assigned applications and fictional records." : "Manage users, decisions, security, and issuance."}</p>
                <a class="button secondary" href="#login">View demo access</a>
              </div></article>`).join("")}
          </div>
        </section>
      </main>`;
  }

  function loginView() {
    const accountRows = [
      ["Citizen — Avery", "CD-104582", "DemoCitizen1!", "Citizen"],
      ["Citizen — Jordan", "CD-104583", "DemoCitizen2!", "Citizen"],
      ["Citizen — pending", "CD-104584", "DemoCitizen3!", "Pending account"],
      ["Citizen — deactivated", "CD-104585", "DemoCitizen4!", "Deactivated account"],
      ["Employee — Morgan", "EMP-2001", "DemoEmployee1!", "Employee"],
      ["Employee — Samira", "EMP-2002", "DemoEmployee2!", "Employee"],
      ["Administrator", "ADM-1001", "DemoAdmin1!", "Administrator"]
    ];
    return `
      ${publicHeader()}
      <main id="main-content" class="auth-layout">
        <section class="auth-main" aria-labelledby="login-heading">
          <h1 id="login-heading">${loginStep === "two-factor" ? "Verify demonstration sign-in" : "Sign in to CivicDesk"}</h1>
          ${loginStep === "two-factor" ? `
            <p>Enter the explicitly displayed demonstration code. This is not an SMS or authenticator service.</p>
            <form id="two-factor-form" novalidate>
              <div class="field">
                <label for="verification-code">Verification code</label>
                <span class="notice warning">Demonstration code: <strong class="two-factor-code">246810</strong></span>
                <input id="verification-code" name="code" inputmode="numeric" autocomplete="one-time-code" required>
                <span id="verification-error" class="field-error"></span>
              </div>
              <button class="button" type="submit" style="margin-top:16px">Verify and continue</button>
            </form>
          ` : `
            <form id="login-form" novalidate>
              <div class="form-grid">
                <div class="field full"><label for="account-number">Account or application number</label><input id="account-number" name="accountNumber" autocomplete="username" required></div>
                <div class="field full"><label for="password">Demonstration password</label><input id="password" name="password" type="password" autocomplete="current-password" required></div>
                <label class="field full"><input id="approved-device" name="approvedDevice" type="checkbox"> This administrator sign-in is from an approved monitored government device.</label>
              </div>
              <div id="login-error" class="notice danger" role="alert" style="display:none;margin-top:14px"></div>
              <button class="button" type="submit" style="margin-top:16px">Continue to verification</button>
            </form>
          `}
          <details style="margin-top:24px">
            <summary>Fictional demo accounts</summary>
            <div class="table-wrap" style="margin-top:10px">
              <table>
                <thead><tr><th>Account</th><th>Number</th><th>Password</th><th>Result</th></tr></thead>
                <tbody>${accountRows.map(row => `<tr>${row.map(cell => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
              </table>
            </div>
          </details>
          <p><a href="#register">Create a pending citizen account</a></p>
        </section>
        <aside class="auth-aside">
          <p class="account-chip">Client-side simulation</p>
          <h2>Role-specific access, with visible restrictions.</h2>
          <p>Citizens must be active. Employees see assigned work. Administrators must use the approved monitored-device demonstration.</p>
        </aside>
      </main>`;
  }

  function bindLogin() {
    const loginForm = document.getElementById("login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", event => {
        event.preventDefault();
        const data = new FormData(loginForm);
        const approvedDevice = data.get("approvedDevice") === "on";
        const result = Auth.authenticate(String(data.get("accountNumber")), String(data.get("password")), approvedDevice);
        const error = document.getElementById("login-error");
        if (!result.ok) {
          error.textContent = result.message;
          error.style.display = "block";
          return;
        }
        loginStep = "two-factor";
        route();
      });
    }
    const twoFactorForm = document.getElementById("two-factor-form");
    if (twoFactorForm) {
      twoFactorForm.addEventListener("submit", event => {
        event.preventDefault();
        const code = document.getElementById("verification-code").value.trim();
        const result = Auth.completeTwoFactor(code);
        if (!result.ok) {
          document.getElementById("verification-error").textContent = result.message;
          return;
        }
        const user = Auth.getCurrentUser();
        loginStep = "credentials";
        if (user.role === "citizen") window.location.hash = "#citizen-dashboard";
        if (user.role === "employee") window.location.hash = "#employee-workspace";
        if (user.role === "administrator") window.location.hash = "#admin-dashboard";
      });
    }
  }

  function registerView() {
    return `
      ${publicHeader()}
      <main id="main-content" class="page-wrap">
        <div class="page-heading"><div><h1>Citizen registration</h1><p>Fictional details only. Passwords are validated but not saved.</p></div></div>
        <div class="card"><div class="card-body">
          <form id="register-form" novalidate>
            <div class="form-grid">
              ${[
                ["name", "Full name", "text", "Avery Example"],
                ["dob", "Date of birth", "date", ""],
                ["address", "Address", "text", "100 Fiction Lane"],
                ["district", "District or province", "text", "North Province"],
                ["phone", "Phone number", "tel", "(555) 010-9999"],
                ["email", "Fictional email address", "email", "person@example.test"],
                ["fictionalId", "Fictional identification reference", "text", "DEMO-0005"],
                ["password", "Demonstration password", "password", ""],
                ["confirmPassword", "Confirm demonstration password", "password", ""]
              ].map(([name, label, type, placeholder]) => `
                <div class="field ${name === "address" ? "full" : ""}">
                  <label for="${name}">${escapeHtml(label)}</label>
                  <input id="${name}" name="${name}" type="${type}" placeholder="${escapeHtml(placeholder)}" required>
                  <span id="${name}-error" class="field-error"></span>
                </div>`).join("")}
            </div>
            <p class="form-help">Password policy: at least eight characters, uppercase and lowercase letters, one number, and one special character.</p>
            <div id="register-success" class="notice success" role="status" style="display:none"></div>
            <button class="button" type="submit" style="margin-top:16px">Submit registration</button>
          </form>
        </div></div>
      </main>`;
  }

  function bindRegistration() {
    const form = document.getElementById("register-form");
    if (!form) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      const result = Auth.registerCitizen(values);
      form.querySelectorAll(".field-error").forEach(node => { node.textContent = ""; });
      if (!result.ok) {
        Object.entries(result.errors).forEach(([field, message]) => {
          const node = document.getElementById(field + "-error");
          if (node) node.textContent = message;
        });
        return;
      }
      form.reset();
      const success = document.getElementById("register-success");
      success.style.display = "block";
      success.textContent = `Registration received. Account ${result.user.accountNumber} is Pending Approval. Fictional demo password: ${result.fictionalPassword}. The entered password was not persisted. Do not attempt sign-in until approval.`;
    });
  }

  function workspaceLayout(title, active, user, content) {
    const items = user.role === "citizen"
      ? [["#citizen-dashboard", "Dashboard"], ["#citizen-applications", "Applications"], ["#citizen-library", "Document library"], ["#citizen-notifications", "Notifications"], ["#profile", "Profile"], ["#help", "Help"]]
      : user.role === "employee"
        ? [["#employee-workspace", "Assigned queue"], ["#service-center", "Simulated service center"], ["#help", "Help"]]
        : [["#admin-dashboard", "Dashboard"], ["#admin-users", "User management"], ["#admin-applications", "Applications"], ["#admin-cancellations", "Cancellation requests"], ["#admin-email", "Email outbox"], ["#admin-security", "Security"], ["#help", "Help"]];
    return `
      <div class="workspace-layout">
        <aside class="sidebar">
          <a class="brand" href="#home"><span class="brand-mark" aria-hidden="true">CD</span><span>CivicDesk</span></a>
          <nav class="sidebar-nav" aria-label="${escapeHtml(roleLabel(user.role))} navigation">
            ${items.map(([href, label]) => `<a class="${active === href ? "active" : ""}" href="${href}">${escapeHtml(label)}</a>`).join("")}
            <button type="button" id="sign-out">Sign out</button>
          </nav>
          <div class="sidebar-footer">${escapeHtml(user.name)}<br>${escapeHtml(user.accountNumber)} · ${escapeHtml(roleLabel(user.role))}</div>
        </aside>
        <section class="workspace-main">
          <header class="workspace-header"><h1>${escapeHtml(title)}</h1><span class="account-chip">${escapeHtml(roleLabel(user.role))}</span></header>
          <main id="main-content" class="workspace-content">${content}</main>
        </section>
      </div>`;
  }

  function citizenDashboardView(user) {
    const state = window.CivicDeskStorage.getState();
    const apps = state.applications.filter(app => app.citizenId === user.id);
    const certificates = state.certificates.filter(cert => cert.citizenId === user.id);
    const countStatus = status => apps.filter(app => app.status === status).length;
    const notifications = state.notifications.filter(note => note.citizenId === user.id).sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0,4);
    const content = `
      <div class="page-heading"><div><h2>Welcome, ${escapeHtml(user.name)}</h2><p>Account verification: <span class="status active">${escapeHtml(user.approvalStatus)}</span></p></div><a class="button" href="#citizen-applications">Request a certificate</a></div>
      <div class="grid four">
        ${[
          ["Total applications", apps.length], ["Submitted", countStatus("Submitted")], ["Under review", apps.filter(app => app.status.includes("Review") || app.status === "Verified").length],
          ["Approved", countStatus("Approved")], ["Rejected", countStatus("Rejected")], ["Issued certificates", certificates.length]
        ].map(([label, value]) => `<article class="card stat-card"><span class="stat-value">${value}</span><span class="stat-label">${escapeHtml(label)}</span></article>`).join("")}
      </div>
      <div class="grid two" style="margin-top:16px">
        <section class="card"><div class="card-body"><h3>Recent applications</h3>${apps.length ? `<div class="table-wrap"><table><thead><tr><th>ID</th><th>Service</th><th>Status</th></tr></thead><tbody>${apps.slice(-4).reverse().map(app => `<tr><td>${escapeHtml(app.id)}</td><td>${escapeHtml(app.certificateType)}</td><td><span class="status ${app.status.toLowerCase().replaceAll(" ", "-").replaceAll("/", "")}">${escapeHtml(app.status)}</span></td></tr>`).join("")}</tbody></table></div>` : `<p class="empty-state">No applications yet.</p>`}</div></section>
        <section class="card"><div class="card-body"><h3>Recent notifications</h3>${notifications.length ? notifications.map(note => `<p><strong>${escapeHtml(note.type)}</strong><br>${escapeHtml(note.message)}</p>`).join("") : `<p class="empty-state">No notifications.</p>`}</div></section>
      </div>
      <section class="notice warning" style="margin-top:16px"><strong>How it works:</strong> Submit an application, employee verification is simulated against fictional records, an administrator approves or rejects it, and only an issued certificate enters the read-only library.</section>`;
    return workspaceLayout("Citizen dashboard", "#citizen-dashboard", user, content);
  }

  function profileView(user) {
    const state = window.CivicDeskStorage.getState();
    const apps = state.applications.filter(app => app.citizenId === user.id);
    const certificates = state.certificates.filter(cert => cert.citizenId === user.id);
    const content = `
      <div class="grid two">
        <section class="card"><div class="card-body">
          <h2>Permitted profile information</h2>
          <form id="profile-form" novalidate>
            <div class="form-grid">
              ${[
                ["name", "Full name", user.name],
                ["dob", "Date of birth", user.dob || ""],
                ["address", "Address", user.address || ""],
                ["district", "District or province", user.district || ""],
                ["phone", "Phone number", user.phone || ""],
                ["email", "Email address", user.email || ""]
              ].map(([name, label, value]) => `
                <div class="field ${name === "address" ? "full" : ""}">
                  <label for="profile-${name}">${escapeHtml(label)}</label>
                  <input id="profile-${name}" name="${name}" type="${name === "dob" ? "date" : name === "email" ? "email" : "text"}" value="${escapeHtml(value)}" required>
                  <span id="profile-${name}-error" class="field-error"></span>
                </div>`).join("")}
              <div class="field full"><span class="form-help">Read-only fields</span><p>Account: ${escapeHtml(user.accountNumber)} · ID: ${escapeHtml(user.fictionalId)} · Status: ${escapeHtml(user.approvalStatus)} · Role: ${escapeHtml(roleLabel(user.role))}</p></div>
            </div>
            <div id="profile-success" class="notice success" style="display:none"></div>
            <button class="button" type="submit" style="margin-top:16px">Save permitted changes</button>
          </form>
        </div></section>
        <section class="card"><div class="card-body"><h2>History</h2><p>${apps.length} applications · ${certificates.length} issued certificates</p><p class="form-help">Account role, approval status, identification reference, certificates, and other citizens' profiles cannot be edited here.</p></div></section>
      </div>`;
    return workspaceLayout("Citizen profile", "#profile", user, content);
  }

  function bindProfile(user) {
    const form = document.getElementById("profile-form");
    if (!form) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(form));
      const result = Auth.updateProfile(user.id, values);
      form.querySelectorAll(".field-error").forEach(node => { node.textContent = ""; });
      if (!result.ok) {
        if (result.errors) Object.entries(result.errors).forEach(([field, message]) => {
          const node = document.getElementById("profile-" + field + "-error");
          if (node) node.textContent = message;
        });
        else showToast(result.message);
        return;
      }
      const success = document.getElementById("profile-success");
      success.style.display = "block";
      success.textContent = "Profile changes saved successfully.";
      showToast("Profile changes saved.");
    });
  }

  function adminDashboardView(user) {
    const state = window.CivicDeskStorage.getState();
    const users = state.users;
    const apps = state.applications;
    const content = `
      <div class="grid four">
        ${[
          ["Total users", users.length], ["Pending registrations", users.filter(user => user.approvalStatus === "Pending Approval").length],
          ["Active accounts", users.filter(user => user.approvalStatus === "Active").length], ["Deactivated", users.filter(user => user.approvalStatus === "Deactivated").length],
          ["Pending applications", apps.filter(app => ["Submitted","In Review","Verified"].includes(app.status)).length],
          ["Flagged applications", apps.filter(app => app.status.includes("Flagged")).length],
          ["Issued certificates", state.certificates.length], ["Security alerts", state.securityEvents.filter(event => !event.resolved).length]
        ].map(([label, value]) => `<article class="card stat-card"><span class="stat-value">${value}</span><span class="stat-label">${escapeHtml(label)}</span></article>`).join("")}
      </div>
      <div class="grid two" style="margin-top:16px">
        <section class="card"><div class="card-body"><h3>Recent administrative activity</h3>${state.auditLog.slice(-5).reverse().map(entry => `<p><strong>${escapeHtml(entry.action)}</strong><br><small>${escapeHtml(entry.actor)} · ${escapeHtml(entry.createdAt)}</small></p>`).join("")}</div></section>
        <section class="card"><div class="card-body"><h3>Security events</h3>${state.securityEvents.slice(-5).reverse().map(event => `<p><strong>${escapeHtml(event.type)}</strong> · ${escapeHtml(event.severity)}<br><small>${escapeHtml(event.resolved ? "Resolved" : "Unresolved")}</small></p>`).join("")}</div></section>
      </div>`;
    return workspaceLayout("Administrator dashboard", "#admin-dashboard", user, content);
  }

  function adminUsersView(user) {
    const state = window.CivicDeskStorage.getState();
    const content = `
      <div class="page-heading"><div><h2>Account management</h2><p>Create, approve, update, deactivate, reactivate, search, and filter fictional accounts.</p></div></div>
      <section class="card"><div class="card-body">
        <h3>Create demonstration account</h3>
        <form id="create-user-form" novalidate>
          <div class="form-grid">
            <div class="field"><label for="new-user-name">Full name</label><input id="new-user-name" name="name" required></div>
            <div class="field"><label for="new-user-email">Fictional email</label><input id="new-user-email" name="email" type="email" required></div>
            <div class="field"><label for="new-user-role">Role</label><select id="new-user-role" name="role"><option value="citizen">Citizen</option><option value="employee">Government employee</option><option value="administrator">Administrator</option></select></div>
            <div class="field"><label for="new-user-status">Initial status</label><select id="new-user-status" name="status"><option>Active</option><option>Pending Approval</option><option>Deactivated</option></select></div>
            <div class="field"><label for="new-user-id">Fictional identification reference</label><input id="new-user-id" name="fictionalId" value="DEMO-NEW-001" required></div>
            <div class="field"><label for="new-user-district">District or province</label><input id="new-user-district" name="district" value="North Province"></div>
          </div>
          <div id="create-user-error" class="notice danger" role="alert" style="display:none;margin-top:12px"></div>
          <button class="button" type="submit" style="margin-top:12px">Create demonstration account</button>
        </form>
      </section>
      <section class="card" style="margin-top:16px"><div class="card-body">
        <div class="form-grid">
          <div class="field"><label for="account-search">Search accounts</label><input id="account-search" type="search" placeholder="Name, account number, email, or role"></div>
          <div class="field"><label for="role-filter">Role</label><select id="role-filter"><option value="">All roles</option><option value="citizen">Citizen</option><option value="employee">Government employee</option><option value="administrator">Administrator</option></select></div>
          <div class="field"><label for="status-filter">Status</label><select id="status-filter"><option value="">All statuses</option><option>Active</option><option>Pending Approval</option><option>Deactivated</option></select></div>
        </div>
        <div class="table-wrap" style="margin-top:14px">
        <table id="account-table"><thead><tr><th>Account</th><th>Name</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>${state.users.map(account => `
          <tr data-role="${escapeHtml(account.role)}" data-status="${escapeHtml(account.approvalStatus)}" data-search="${escapeHtml((account.accountNumber + " " + account.name + " " + account.email + " " + roleLabel(account.role)).toLowerCase())}">
          <td>${escapeHtml(account.accountNumber)}</td><td>${escapeHtml(account.name)}</td><td>${escapeHtml(roleLabel(account.role))}</td><td><span class="status ${account.approvalStatus.toLowerCase().replaceAll(" ","-")}">${escapeHtml(account.approvalStatus)}</span></td>
          <td>${account.id !== user.id ? `<button class="button small secondary user-action" data-id="${escapeHtml(account.id)}" data-action="${account.approvalStatus === "Active" ? "deactivate" : "approve"}">${account.approvalStatus === "Active" ? "Deactivate" : "Approve / reactivate"}</button> <button class="button small secondary edit-user" data-id="${escapeHtml(account.id)}">Update</button>` : "<span>Current administrator</span>"}</td></tr>`).join("")}</tbody></table>
        </div>
      </div></section>
      <section class="card" id="edit-user-card" style="display:none;margin-top:16px"><div class="card-body">
        <h3>Update permitted account information</h3>
        <form id="edit-user-form" novalidate>
          <input type="hidden" id="edit-user-id">
          <div class="form-grid">
            <div class="field"><label for="edit-user-name">Full name</label><input id="edit-user-name" required></div>
            <div class="field"><label for="edit-user-email">Fictional email</label><input id="edit-user-email" type="email" required></div>
            <div class="field"><label for="edit-user-role">Role</label><select id="edit-user-role"><option value="citizen">Citizen</option><option value="employee">Government employee</option><option value="administrator">Administrator</option></select></div>
            <div class="field"><label for="edit-user-status">Status</label><select id="edit-user-status"><option>Active</option><option>Pending Approval</option><option>Deactivated</option></select></div>
          </div>
          <div id="edit-user-error" class="notice danger" style="display:none;margin-top:12px"></div>
          <button class="button" type="submit" style="margin-top:12px">Save account changes</button>
        </form>
      </div></section>
      <div id="admin-user-message" class="notice" style="display:none;margin-top:16px"></div>`;
    return workspaceLayout("User management", "#admin-users", user, content);
  }

  function bindAdminUsers(user) {
    if (!Auth.requireRole("administrator") || Auth.getCurrentUser()?.id !== user.id) {
      window.location.hash = "#login";
      return;
    }
    const authorized = () => Auth.requireRole("administrator") && Auth.getCurrentUser()?.id === user.id;
    const createForm = document.getElementById("create-user-form");
    if (createForm) createForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!authorized()) { window.location.hash = "#login"; return; }
      const data = new FormData(createForm);
      const name = V.text(data.get("name"));
      const email = V.text(data.get("email"));
      const fictionalId = V.text(data.get("fictionalId")).toUpperCase();
      const role = String(data.get("role"));
      const status = String(data.get("status"));
      const error = document.getElementById("create-user-error");
      const state = window.CivicDeskStorage.getState();
      if (name.length < 2 || !V.isEmail(email) || !/^DEMO-[A-Z0-9-]+$/i.test(fictionalId)) {
        error.style.display = "block";
        error.textContent = "Enter a valid fictional name, email, and DEMO- identification reference.";
        return;
      }
      if (state.users.some(account => account.email.toLowerCase() === email.toLowerCase() || account.fictionalId?.toLowerCase() === fictionalId.toLowerCase())) {
        error.style.display = "block";
        error.textContent = "Duplicate email or fictional identification reference.";
        return;
      }
      const prefix = role === "administrator" ? "ADM" : role === "employee" ? "EMP" : "CD";
      const sequence = state.users.filter(account => account.role === role).length + 1;
      const accountNumber = `${prefix}-${String(role === "citizen" ? 104586 + sequence : 2000 + sequence).padStart(role === "citizen" ? 6 : 4, "0")}`;
      const accountId = "USR-" + role.toUpperCase().slice(0,3) + "-" + String(Date.now()).slice(-6);
      const account = {
        id: accountId,
        accountNumber,
        role,
        name,
        dob: role === "citizen" ? "1990-01-01" : "",
        address: role === "citizen" ? "1 Fiction Lane" : "",
        district: V.text(data.get("district")) || "North Province",
        phone: "(555) 010-9999",
        email,
        fictionalId,
        approvalStatus: status,
        demoDevice: role === "administrator"
      };
      const fictionalPassword = role === "citizen" ? "DemoRegistered1!" : role === "employee" ? "DemoEmployeeNew1!" : "DemoAdminNew1!";
      state.users.push(account);
      state.credentials.push({ accountNumber, userId: accountId, fictionalPassword, source: "administrator", noRealPasswordStored: true });
      state.credentialAudit.push({ id: "CA-" + Date.now(), accountNumber, action: "created", actor: user.name, createdAt: new Date().toISOString() });
      state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Created ${roleLabel(role)} account ${accountNumber}`, createdAt: new Date().toISOString() });
      window.CivicDeskStorage.saveState(state);
      showToast(`Account ${accountNumber} created. Fictional password: ${fictionalPassword}`);
      window.location.reload();
    });

    const search = document.getElementById("account-search");
    const roleFilter = document.getElementById("role-filter");
    const statusFilter = document.getElementById("status-filter");
    function filterAccounts() {
      const query = search.value.trim().toLowerCase();
      const role = roleFilter.value;
      const status = statusFilter.value;
      document.querySelectorAll("#account-table tbody tr[data-role]").forEach(row => {
        row.style.display = (!query || row.dataset.search.includes(query)) && (!role || row.dataset.role === role) && (!status || row.dataset.status === status) ? "" : "none";
      });
    }
    if (search) search.addEventListener("input", filterAccounts);
    if (roleFilter) roleFilter.addEventListener("change", filterAccounts);
    if (statusFilter) statusFilter.addEventListener("change", filterAccounts);

    document.querySelectorAll(".edit-user").forEach(button => button.addEventListener("click", () => {
      if (!authorized()) { window.location.hash = "#login"; return; }
      const state = window.CivicDeskStorage.getState();
      const account = state.users.find(candidate => candidate.id === button.dataset.id);
      if (!account) return;
      document.getElementById("edit-user-card").style.display = "block";
      document.getElementById("edit-user-id").value = account.id;
      document.getElementById("edit-user-name").value = account.name;
      document.getElementById("edit-user-email").value = account.email;
      document.getElementById("edit-user-role").value = account.role;
      document.getElementById("edit-user-status").value = account.approvalStatus;
    }));

    const editForm = document.getElementById("edit-user-form");
    if (editForm) editForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!authorized()) { window.location.hash = "#login"; return; }
      const state = window.CivicDeskStorage.getState();
      const account = state.users.find(candidate => candidate.id === document.getElementById("edit-user-id").value);
      if (!account) return;
      const name = V.text(document.getElementById("edit-user-name").value);
      const email = V.text(document.getElementById("edit-user-email").value);
      const role = document.getElementById("edit-user-role").value;
      const status = document.getElementById("edit-user-status").value;
      if (name.length < 2 || !V.isEmail(email)) {
        const error = document.getElementById("edit-user-error");
        error.style.display = "block";
        error.textContent = "Enter a valid name and fictional email.";
        return;
      }
      account.name = name;
      account.email = email;
      account.role = role;
      account.approvalStatus = status;
      state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Updated account ${account.accountNumber}`, createdAt: new Date().toISOString() });
      window.CivicDeskStorage.saveState(state);
      showToast(`Account ${account.accountNumber} updated.`);
      window.location.reload();
    });

    document.querySelectorAll(".user-action").forEach(button => {
      button.addEventListener("click", () => {
        if (!authorized()) { window.location.hash = "#login"; return; }
        const state = window.CivicDeskStorage.getState();
        const account = state.users.find(candidate => candidate.id === button.dataset.id);
        if (!account) return;
        if (button.dataset.action === "approve") {
          account.approvalStatus = "Active";
          if (account.role === "citizen") {
            state.notifications.push({
              id: "NOT-" + Date.now(),
              citizenId: account.id,
              type: "Account approved",
              message: "Your fictional CivicDesk account was approved. You may now complete login and two-factor verification.",
              relatedApplicationId: null,
              createdAt: new Date().toISOString(),
              read: false
            });
            state.emails.push({
              id: "EMAIL-" + Date.now(),
              recipient: account.email,
              subject: "CivicDesk: Account approved",
              message: "Your fictional CivicDesk account has been approved.",
              applicationId: null,
              createdAt: new Date().toISOString(),
              deliveryStatus: "Demonstration delivered"
            });
          }
        } else {
          account.approvalStatus = "Deactivated";
        }
        state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `${account.approvalStatus} account ${account.accountNumber}`, createdAt: new Date().toISOString() });
        window.CivicDeskStorage.saveState(state);
        showToast(`${account.accountNumber} is now ${account.approvalStatus}.`);
        window.location.reload();
      });
    });
  }

  function simpleWorkspaceView(user, title, active, heading, copy) {
    const content = `<section class="card"><div class="card-body"><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(copy)}</p></div></section>`;
    return workspaceLayout(title, active, user, content);
  }

  function bindSignOut() {
    const button = document.getElementById("sign-out");
    if (button) button.addEventListener("click", () => {
      Auth.signOut();
      loginStep = "credentials";
      window.location.hash = "#login";
      showToast("You have been signed out.");
    });
  }

  function requireAuthenticatedRoute(role) {
    if (!Auth.requireRole(role)) {
      window.location.hash = "#login";
      return false;
    }
    return true;
  }

  function route() {
    const view = (window.location.hash || "#home").replace("#", "");
    if (view === "home") {
      app.innerHTML = homeView();
      const reset = document.getElementById("reset-demo");
      if (reset) reset.addEventListener("click", () => {
        if (!window.confirm("Reset all CivicDesk demonstration data to the original fictional seed records?")) return;
        sessionStorage.removeItem("civicdesk.session.v1");
        window.CivicDeskStorage.resetState();
        window.location.hash = "#home";
        window.location.reload();
      });
    }
    else if (view === "login") { app.innerHTML = loginView(); bindLogin(); }
    else if (view === "register") { app.innerHTML = registerView(); bindRegistration(); }
    else if (view === "help") window.CivicDeskSecurity.renderHelp();
    else if (view === "requester") window.CivicDeskRequester.renderRequester();
    else if (view === "services") app.innerHTML = publicHeader() + `<main id="main-content" class="page-wrap"><div class="page-heading"><div><h1>Certificate services</h1><p>Fictional E-Province services</p></div></div><div class="grid three">${["Birth Certificate","Death Certificate","Income Certificate","Caste Certificate","Old-age Pension","Widow Pension","Marriage Certificate","Proof of Residency"].map(name => `<article class="card"><div class="card-body"><h2>${escapeHtml(name)}</h2><a class="button secondary" href="#login">View application workflow</a></div></article>`).join("")}</div></main>`;
    else {
      const citizenViews = ["citizen-dashboard", "profile"];
      const employeeViews = ["employee-workspace"];
      const adminViews = ["admin-dashboard", "admin-users"];
      if (view === "profile" && Auth.getCurrentUser() && Auth.getCurrentUser().role !== "citizen") {
        const user = Auth.getCurrentUser();
        app.innerHTML = simpleWorkspaceView(user, "Profile", "#profile", "Profile management", "Citizens manage personal profiles. Employee and administrator sessions show role-specific workspaces only.");
        bindSignOut();
      } else if (citizenViews.includes(view) && requireAuthenticatedRoute("citizen")) {
        const user = Auth.getCurrentUser();
        app.innerHTML = view === "profile" ? profileView(user) : citizenDashboardView(user);
        bindSignOut();
        if (view === "profile") bindProfile(user);
      } else if (view === "citizen-applications" && requireAuthenticatedRoute("citizen")) {
        window.CivicDeskApplications.renderApplications(Auth.getCurrentUser());
      } else if (view === "citizen-library" && requireAuthenticatedRoute("citizen")) {
        window.CivicDeskApplications.renderLibrary(Auth.getCurrentUser());
      } else if (view === "citizen-notifications" && requireAuthenticatedRoute("citizen")) {
        window.CivicDeskSecurity.renderNotifications(Auth.getCurrentUser());
      } else if (view.startsWith("application-") && requireAuthenticatedRoute("citizen")) {
        window.CivicDeskApplications.renderDetail(Auth.getCurrentUser(), view.replace("application-", ""));
      } else if (view.startsWith("certificate-") && requireAuthenticatedRoute("citizen")) {
        window.CivicDeskApplications.renderCertificate(Auth.getCurrentUser(), view.replace("certificate-", ""));
      } else if (view === "employee-workspace" && requireAuthenticatedRoute("employee")) {
        window.CivicDeskAdmin.renderEmployeeQueue(Auth.getCurrentUser());
      } else if (view === "service-center" && requireAuthenticatedRoute("employee")) {
        window.CivicDeskApplications.renderServiceCenter(Auth.getCurrentUser());
      } else if (view.startsWith("employee-application-") && requireAuthenticatedRoute("employee")) {
        window.CivicDeskAdmin.renderEmployeeDetail(Auth.getCurrentUser(), view.replace("employee-application-", ""));
      } else if (view === "admin-applications" && requireAuthenticatedRoute("administrator")) {
        window.CivicDeskAdmin.renderAdminApplications(Auth.getCurrentUser());
      } else if (view === "admin-cancellations" && requireAuthenticatedRoute("administrator")) {
        window.CivicDeskAdmin.renderCancellationQueue(Auth.getCurrentUser());
      } else if (view === "admin-email" && requireAuthenticatedRoute("administrator")) {
        window.CivicDeskSecurity.renderEmailOutbox(Auth.getCurrentUser());
      } else if (view === "admin-security" && requireAuthenticatedRoute("administrator")) {
        window.CivicDeskSecurity.renderSecurity(Auth.getCurrentUser());
      } else if (view.startsWith("admin-application-") && requireAuthenticatedRoute("administrator")) {
        window.CivicDeskAdmin.renderAdminDetail(Auth.getCurrentUser(), view.replace("admin-application-", ""));
      } else if (adminViews.includes(view) && requireAuthenticatedRoute("administrator")) {
        const user = Auth.getCurrentUser();
        app.innerHTML = view === "admin-users" ? adminUsersView(user) : adminDashboardView(user);
        bindSignOut();
        if (view === "admin-users") bindAdminUsers(user);
      } else if (!["home","login","register","help","services"].includes(view)) {
        window.location.hash = "#login";
      }
    }
  }

  window.CivicDeskApp = {
    escapeHtml,
    roleLabel,
    showToast,
    workspaceLayout,
    TERMINAL_STATUSES: window.CivicDeskCore.TERMINAL_STATUSES,
    APPLICATION_TRANSITIONS: window.CivicDeskCore.APPLICATION_TRANSITIONS,
    canTransitionApplication: window.CivicDeskCore.canTransitionApplication
  };
  window.addEventListener("hashchange", route);
  route();
})();
