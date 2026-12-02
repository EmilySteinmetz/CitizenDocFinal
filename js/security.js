(function () {
  const app = document.getElementById("app");
  const store = window.CivicDeskStorage;
  const Auth = window.CivicDeskAuth;
  const escapeHtml = window.CivicDeskApp.escapeHtml;

  function showWorkspace(user, title, active, content) {
    app.innerHTML = window.CivicDeskApp.workspaceLayout(title, active, user, content);
    const signOut = document.getElementById("sign-out");
    if (signOut) signOut.addEventListener("click", () => {
      Auth.signOut();
      window.location.hash = "#login";
      window.CivicDeskApp.showToast("You have been signed out.");
    });
  }

  function renderNotifications(user) {
    const state = store.getState();
    const notifications = state.notifications.filter(note => note.citizenId === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const content = `
      <div class="page-heading"><div><h2>Notification center</h2><p>Only notifications owned by ${escapeHtml(user.name)} are displayed.</p></div></div>
      <div class="card"><div class="card-body">
        ${notifications.length ? notifications.map(note => `
          <article style="padding:12px 0;border-bottom:1px solid var(--border)">
            <p><strong>${escapeHtml(note.type)}</strong> ${note.read ? '<span class="status active">Read</span>' : '<span class="status submitted">Unread</span>'}</p>
            <p>${escapeHtml(note.message)}</p>
            <small>${escapeHtml(note.createdAt)}</small>
            ${!note.read ? `<br><button class="button small secondary mark-read" type="button" data-id="${escapeHtml(note.id)}">Mark read</button>` : ""}
          </article>`).join("") : `<p class="empty-state">No notifications.</p>`}
      </div></div>`;
    showWorkspace(user, "Notifications", "#citizen-notifications", content);
    document.querySelectorAll(".mark-read").forEach(button => button.addEventListener("click", () => {
      const current = store.getState();
      const note = current.notifications.find(candidate => candidate.id === button.dataset.id && candidate.citizenId === user.id);
      if (!note) return;
      note.read = true;
      store.saveState(current);
      window.location.reload();
    }));
  }

  function renderEmailOutbox(user) {
    const state = store.getState();
    const content = `
      <div class="page-heading"><div><h2>Simulated email outbox</h2><p>No actual email is sent. This is a local demonstration dispatch log.</p></div></div>
      <div class="card"><div class="card-body table-wrap">
        <table><thead><tr><th>Recipient</th><th>Subject</th><th>Message</th><th>Date/time</th><th>Application</th><th>Status</th></tr></thead>
        <tbody>${state.emails.length ? state.emails.slice().reverse().map(email => `<tr><td>${escapeHtml(email.recipient)}</td><td>${escapeHtml(email.subject)}</td><td>${escapeHtml(email.message)}</td><td>${escapeHtml(email.createdAt)}</td><td>${escapeHtml(email.applicationId || "—")}</td><td><span class="status active">${escapeHtml(email.deliveryStatus)}</span></td></tr>`).join("") : `<tr><td colspan="6" class="empty-state">No simulated emails.</td></tr>`}</tbody></table>
      </div></div>`;
    showWorkspace(user, "Simulated email outbox", "#admin-email", content);
  }

  function renderSecurity(user) {
    const state = store.getState();
    const unresolved = state.securityEvents.filter(event => !event.resolved);
    const content = `
      <div class="grid three">
        <article class="card stat-card"><span class="stat-value">${state.securityEvents.length}</span><span class="stat-label">Security events</span></article>
        <article class="card stat-card"><span class="stat-value">${unresolved.length}</span><span class="stat-label">Unresolved alerts</span></article>
        <article class="card stat-card"><span class="stat-value">${state.configuration.lockdownEnabled ? "ON" : "OFF"}</span><span class="stat-label">Simulated lockdown</span></article>
      </div>
      <div class="grid two" style="margin-top:16px">
        <section class="card"><div class="card-body">
          <h2>Security controls</h2>
          <p><strong>Monitored government device:</strong> This administrator session is marked as an approved demonstration device.</p>
          <p><strong>Inactivity timeout:</strong> 5-minute default; quick 10-second test available below.</p>
          <p><strong>Two-factor authentication:</strong> Client-side demonstration code 246810.</p>
          <p><strong>Security controls reviewed:</strong> ${state.configuration.securityControlsReviewed ? "Yes" : "No"}</p>
          <div class="header-actions" style="margin-top:12px">
            <button class="button danger" type="button" id="trigger-incident">Trigger fictional incident</button>
            <button class="button" type="button" id="toggle-lockdown">${state.configuration.lockdownEnabled ? "Deactivate lockdown" : "Activate lockdown"}</button>
            <button class="button secondary" type="button" id="test-timeout">Test 10-second inactivity logout</button>
            <button class="button secondary" type="button" id="review-controls">Review/update controls</button>
            <button class="button danger" type="button" id="reset-demo-data">Reset demonstration data</button>
          </div>
          <p id="security-message" class="notice" style="display:none;margin-top:14px"></p>
        </div></section>
        <section class="card"><div class="card-body"><h2>Conflict reports</h2>
          ${(state.conflictReports || []).length ? state.conflictReports.map(report => `<p><strong>${escapeHtml(report.applicationId)}</strong> — ${escapeHtml(report.status)}</p>`).join("") : `<p class="empty-state">No conflict reports.</p>`}
        </div></section>
      </div>
      <section class="card" style="margin-top:16px"><div class="card-body"><h2>Security event log</h2>
        ${state.securityEvents.slice().reverse().map(event => `
          <article style="border-bottom:1px solid var(--border);padding:12px 0">
            <p><strong>${escapeHtml(event.type)}</strong> · ${escapeHtml(event.severity)} · ${escapeHtml(event.resolved ? "Resolved" : "Unresolved")}</p>
            <p>${escapeHtml(event.message)}</p>
            <small>${escapeHtml(event.actor)} · ${escapeHtml(event.createdAt)}</small>
            ${!event.resolved ? `<br><button class="button small secondary resolve-event" type="button" data-id="${escapeHtml(event.id)}">Investigate and resolve</button>` : ""}
          </article>`).join("")}
      </div></section>`;
    showWorkspace(user, "Security and investigation", "#admin-security", content);

    document.getElementById("trigger-incident").addEventListener("click", () => {
      if (!window.confirm("Trigger a fictional security incident and activate a demo alert?")) return;
      const current = store.getState();
      current.securityEvents.push({
        id: "SEC-" + Date.now(),
        type: "Administrator-triggered fictional breach",
        severity: "High",
        actor: user.name,
        message: "A safe demonstration incident was triggered. No real account or system was affected.",
        createdAt: new Date().toISOString(),
        resolved: false
      });
      current.notifications.push({
        id: "NOT-" + Date.now(),
        citizenId: "USR-CIT-001",
        type: "Simulated security breach",
        message: "A fictional security incident was detected. CivicDesk is operating in an administrative demonstration simulation.",
        relatedApplicationId: null,
        createdAt: new Date().toISOString(),
        read: false
      });
      store.saveState(current);
      window.location.reload();
    });
    document.getElementById("toggle-lockdown").addEventListener("click", () => {
      if (!window.confirm("Change the simulated security lockdown state?")) return;
      const current = store.getState();
      current.configuration.lockdownEnabled = !current.configuration.lockdownEnabled;
      current.auditLog.push({
        id: "AUD-" + Date.now(),
        actor: user.name,
        action: current.configuration.lockdownEnabled ? "Activated simulated security lockdown" : "Deactivated simulated security lockdown",
        createdAt: new Date().toISOString()
      });
      store.saveState(current);
      window.location.reload();
    });
    document.getElementById("test-timeout").addEventListener("click", () => {
      const session = Auth.getSession();
      if (!session) return;
      session.demoTimeout = true;
      session.lastActivity = Date.now();
      sessionStorage.setItem("civicdesk.session.v1", JSON.stringify(session));
      const message = document.getElementById("security-message");
      message.style.display = "block";
      message.textContent = "Quick inactivity test started. Leave the page untouched for 10 seconds.";
      window.CivicDeskApp.showToast("Quick inactivity test started.");
    });
    document.getElementById("review-controls").addEventListener("click", () => {
      const current = store.getState();
      current.configuration.securityControlsReviewed = true;
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: "Reviewed and updated simulated security controls", createdAt: new Date().toISOString() });
      current.securityEvents.push({
        id: "SEC-" + Date.now(),
        type: "Post-incident control review",
        severity: "Low",
        actor: user.name,
        message: "Demonstration timeout, login monitoring, and lockdown controls were reviewed.",
        createdAt: new Date().toISOString(),
        resolved: true
      });
      store.saveState(current);
      window.location.reload();
    });
    document.getElementById("reset-demo-data").addEventListener("click", () => {
      if (!window.confirm("Reset all fictional CivicDesk records and end the current session?")) return;
      sessionStorage.removeItem("civicdesk.session.v1");
      store.resetState();
      window.location.hash = "#home";
      window.location.reload();
    });
    document.querySelectorAll(".resolve-event").forEach(button => button.addEventListener("click", () => {
      const current = store.getState();
      const event = current.securityEvents.find(candidate => candidate.id === button.dataset.id);
      if (!event) return;
      event.resolved = true;
      event.resolution = "Resolved by authorized demonstration administrator.";
      current.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: `Resolved security event ${event.id}`, createdAt: new Date().toISOString() });
      store.saveState(current);
      window.location.reload();
    }));
  }

  function renderHelp() {
    const user = Auth.getCurrentUser();
    const content = `
      <div class="grid two">
        <section class="card"><div class="card-body">
          <h1>Local demo help assistant</h1>
          <p>This rule-based assistant answers only general CivicDesk questions and does not access account records or send information externally.</p>
          <form id="help-form">
            <div class="field"><label for="help-question">Ask a demonstration question</label><input id="help-question" placeholder="For example: How do I cancel a certificate?"></div>
            <button class="button" type="submit" style="margin-top:12px">Ask assistant</button>
          </form>
          <div id="help-answer" class="notice" style="display:none;margin-top:14px" role="status"></div>
        </div></section>
        <section class="card"><div class="card-body">
          <h2>FAQ and support</h2>
          <p><strong>Registration:</strong> Use fictional information. Pending accounts require administrator approval.</p>
          <p><strong>Required documents:</strong> This prototype stores document metadata only, never file contents.</p>
          <p><strong>Privacy:</strong> Do not enter real personal or identification information.</p>
          <p><strong>Support:</strong> fictional-support@example.test · No real external support is provided.</p>
        </div></section>
      </div>`;
    if (user) showWorkspace(user, "Help and accessibility", "#help", content);
    else app.innerHTML = `
      <header class="public-header">
        <a class="brand" href="#home"><span class="brand-mark">CD</span><span>CivicDesk</span></a>
        <nav class="public-nav" aria-label="Primary navigation"><a class="nav-link" href="#home">Home</a><a class="nav-link" href="#services">Services</a><a class="nav-link" href="#help">Help</a><a class="nav-link" href="#login">Demo login</a></nav>
      </header>
      <main id="main-content" class="page-wrap">${content}<p><a class="button secondary" href="#home">Return home</a></p></main>`;
    const form = document.getElementById("help-form");
    if (!form) return;
    form.addEventListener("submit", event => {
      event.preventDefault();
      const question = document.getElementById("help-question").value.toLowerCase();
      let answer = "CivicDesk demo help can explain registration, login, applications, documents, status, rejection, cancellation, downloads, administrator contact, privacy, and security.";
      if (question.includes("register")) answer = "Open Register, enter fictional details, and wait for an administrator to approve the pending account.";
      if (question.includes("login") || question.includes("password")) answer = "Use a demo account number and password from the login page, then enter displayed code 246810.";
      if (question.includes("document") || question.includes("upload")) answer = "Only fictional document metadata is selected; no files or document contents are uploaded.";
      if (question.includes("status") || question.includes("track")) answer = "Open My applications to search, filter, and view status timeline details.";
      if (question.includes("reject")) answer = "Open the rejected application to read the reason, next step, and fictional administrator contact.";
      if (question.includes("cancel")) answer = "Eligible unissued applications can be cancelled. Issued certificates require a separate authorized cancellation request.";
      if (question.includes("download")) answer = "Open the Document library, preview an issued certificate, then use Print or Download demonstration text.";
      if (question.includes("privacy") || question.includes("security")) answer = "Use fictional data only. Authentication, 2FA, device checks, lockdown, and record access are client-side simulations.";
      if (question.includes("administrator") || question.includes("contact")) answer = "The fictional administrator contact is fictional-admin@example.test.";
      const answerBox = document.getElementById("help-answer");
      answerBox.style.display = "block";
      answerBox.textContent = answer;
    });
  }

  function setupInactivity() {
    let lastActivity = Date.now();
    ["pointerdown", "keydown", "touchstart"].forEach(type => document.addEventListener(type, () => {
      lastActivity = Date.now();
    }, { passive: true }));
    window.setInterval(() => {
      const session = Auth.getSession();
      if (!session || !session.authenticated) return;
      const state = store.getState();
      const timeout = session.demoTimeout ? state.configuration.demoInactivityTimeoutMs : state.configuration.inactivityTimeoutMs;
      if (Date.now() - lastActivity >= timeout) {
        Auth.signOut();
        window.location.hash = "#login";
        window.CivicDeskApp.showToast("Signed out after the inactivity demonstration timeout.");
      }
    }, 1000);
  }

  window.CivicDeskSecurity = { renderNotifications, renderEmailOutbox, renderSecurity, renderHelp };
  setupInactivity();
})();
