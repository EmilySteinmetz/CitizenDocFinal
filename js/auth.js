(function () {
  const SESSION_KEY = "civicdesk.session.v1";
  const DEMO_CODES = {
    "CD-104582": { password: "DemoCitizen1!", role: "citizen", userId: "USR-CIT-001" },
    "CD-104583": { password: "DemoCitizen2!", role: "citizen", userId: "USR-CIT-002" },
    "CD-104584": { password: "DemoCitizen3!", role: "citizen", userId: "USR-CIT-003" },
    "CD-104585": { password: "DemoCitizen4!", role: "citizen", userId: "USR-CIT-004" },
    "EMP-2001": { password: "DemoEmployee1!", role: "employee", userId: "USR-EMP-001" },
    "EMP-2002": { password: "DemoEmployee2!", role: "employee", userId: "USR-EMP-002" },
    "ADM-1001": { password: "DemoAdmin1!", role: "administrator", userId: "USR-ADM-001" }
  };
  const DEMO_2FA_CODE = "246810";
  let failedAttempts = 0;

  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null;
    } catch (error) {
      return null;
    }
  }

  function setSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session || !session.authenticated || session.pending2fa) return null;
    const state = window.CivicDeskStorage.getState();
    const user = state.users.find(candidate => candidate.id === session.userId);
    if (!user || user.approvalStatus === "Deactivated") return null;
    if (user.role === "citizen" && user.approvalStatus !== "Active") return null;
    if (state.configuration.lockdownEnabled && user.role !== "administrator") return null;
    if (user.role === "administrator" && session.approvedDevice !== true) return null;
    return user;
  }

  function requireRole(roles) {
    const allowed = Array.isArray(roles) ? roles : [roles];
    const session = getSession();
    if (!session || !session.authenticated || session.pending2fa) return false;
    const user = getCurrentUser();
    if (!user || !allowed.includes(user.role)) return false;
    if (user.role === "citizen" && user.approvalStatus !== "Active") return false;
    if (user.approvalStatus === "Deactivated") return false;
    const state = window.CivicDeskStorage.getState();
    if (state.configuration.lockdownEnabled && user.role !== "administrator") return false;
    if (user.role === "administrator" && session.approvedDevice !== true) return false;
    return true;
  }

  function authenticate(accountNumber, password, approvedDevice) {
    const state = window.CivicDeskStorage.getState();
    const normalizedAccount = accountNumber.trim();
    const seedAccount = DEMO_CODES[normalizedAccount];
    const storedCredential = (state.credentials || []).find(
      credential => credential.accountNumber === normalizedAccount
    );

    function recordFailedLogin(message) {
      failedAttempts++;
      if (failedAttempts >= 3) {
        const duplicateThresholdEvent = state.securityEvents.some(event =>
          event.type === "Repeated failed login" &&
          event.actor === (normalizedAccount || "Unknown account") &&
          !event.resolved
        );
        if (!duplicateThresholdEvent) {
          state.securityEvents.push({
            id: "SEC-" + Date.now(),
            type: "Repeated failed login",
            severity: "High",
            actor: normalizedAccount || "Unknown account",
            message: "Three or more invalid demonstration sign-in attempts were detected.",
            createdAt: new Date().toISOString(),
            resolved: false
          });
        }
        window.CivicDeskStorage.saveState(state);
      }
      return { ok: false, message };
    }

    const account = storedCredential
      ? {
          password: storedCredential.fictionalPassword,
          role: state.users.find(user => user.id === storedCredential.userId)?.role,
          userId: storedCredential.userId
        }
      : seedAccount;
    if (!account) return recordFailedLogin("The account number or demonstration password is invalid.");
    if (account.password !== password) return recordFailedLogin("The account number or demonstration password is invalid.");

    const user = state.users.find(candidate => candidate.id === account.userId);
    if (!user) return { ok: false, message: "This demonstration account could not be found." };
    if (user.approvalStatus === "Pending Approval") {
      return { ok: false, message: "This citizen account is pending administrator approval." };
    }
    if (user.approvalStatus === "Deactivated") {
      return { ok: false, message: "This account is deactivated." };
    }
    if (user.role === "administrator" && approvedDevice !== true) {
      return { ok: false, message: "Administrator access requires the approved monitored-government-device demonstration checkbox." };
    }
    if (state.configuration.lockdownEnabled && user.role !== "administrator") {
      return { ok: false, message: "Citizen and employee sign-in is restricted during the simulated security lockdown." };
    }
    failedAttempts = 0;
    setSession({
      pending2fa: true,
      userId: user.id,
      role: user.role,
      approvedDevice: user.role === "administrator" ? approvedDevice === true : false,
      signedInAt: new Date().toISOString()
    });
    return { ok: true, code: DEMO_2FA_CODE, role: user.role };
  }

  function completeTwoFactor(code) {
    const session = getSession();
    if (!session || !session.pending2fa) return { ok: false, message: "No sign-in is awaiting verification." };
    const state = window.CivicDeskStorage.getState();
    const user = state.users.find(candidate => candidate.id === session.userId);
    if (!user || user.approvalStatus === "Deactivated") return { ok: false, message: "This account is no longer active." };
    if (user.role === "citizen" && user.approvalStatus !== "Active") return { ok: false, message: "This account is not approved." };
    if (state.configuration.lockdownEnabled && user.role !== "administrator") return { ok: false, message: "Operations are restricted during the simulated lockdown." };
    if (user.role === "administrator" && session.approvedDevice !== true) return { ok: false, message: "Approved monitored-device verification is required." };
    if (code !== DEMO_2FA_CODE) return { ok: false, message: "The displayed demonstration verification code is invalid." };
    session.pending2fa = false;
    session.authenticated = true;
    session.lastActivity = Date.now();
    setSession(session);
    return { ok: true };
  }

  function signOut() {
    clearSession();
  }

  function registerCitizen(values) {
    const V = window.CivicDeskValidation;
    const errors = V.validateCommonProfile(values);
    if (!V.isStrongDemoPassword(values.password)) {
      errors.password = "Use at least 8 characters with uppercase, lowercase, number, and special character.";
    }
    if (values.password !== values.confirmPassword) errors.confirmPassword = "Password confirmation does not match.";
    const state = window.CivicDeskStorage.getState();
    if (state.users.some(user => user.email.toLowerCase() === V.text(values.email).toLowerCase())) {
      errors.email = "An account already exists for this fictional email address.";
    }
    if (state.users.some(user => user.fictionalId?.toLowerCase() === V.text(values.fictionalId).toLowerCase())) {
      errors.fictionalId = "This fictional identification reference is already registered.";
    }
    if (Object.keys(errors).length) return { ok: false, errors };

    const suffix = String(state.users.filter(user => user.role === "citizen").length + 585).padStart(6, "0");
    const user = {
      id: "USR-CIT-" + String(Date.now()).slice(-6),
      accountNumber: "CD-" + suffix,
      role: "citizen",
      name: V.text(values.name),
      dob: values.dob,
      address: V.text(values.address),
      district: V.text(values.district),
      phone: V.text(values.phone),
      email: V.text(values.email),
      fictionalId: V.text(values.fictionalId).toUpperCase(),
      approvalStatus: "Pending Approval",
      demoDevice: false
    };
    const fictionalPassword = "DemoRegistered1!";
    state.users.push(user);
    state.credentials.push({
      accountNumber: user.accountNumber,
      userId: user.id,
      fictionalPassword,
      source: "registration",
      noRealPasswordStored: true
    });
    state.notifications.push({
      id: "NOT-" + Date.now(),
      citizenId: user.id,
      type: "Account registration",
      message: "Registration received. Your account is waiting for administrator approval.",
      relatedApplicationId: null,
      createdAt: new Date().toISOString(),
      read: false
    });
    state.emails.push({
      id: "EMAIL-" + Date.now(),
      recipient: user.email,
      subject: "CivicDesk: Registration received",
      message: "This fictional account is pending approval.",
      applicationId: null,
      createdAt: new Date().toISOString(),
      deliveryStatus: "Demonstration delivered"
    });
    state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: "Submitted citizen registration", createdAt: new Date().toISOString() });
    window.CivicDeskStorage.saveState(state);
    return { ok: true, user, fictionalPassword };
  }

  function updateProfile(userId, values) {
    if (!requireRole("citizen")) {
      return { ok: false, message: "Citizen authentication, account approval, and security restrictions must allow profile changes." };
    }
    const sessionUser = getCurrentUser();
    if (!sessionUser || sessionUser.id !== userId || sessionUser.role !== "citizen") {
      return { ok: false, message: "You may update only your own citizen profile." };
    }
    const V = window.CivicDeskValidation;
    const errors = V.validateCommonProfile(values);
    delete errors.fictionalId;
    if (Object.keys(errors).length) return { ok: false, errors };
    const state = window.CivicDeskStorage.getState();
    const user = state.users.find(candidate => candidate.id === userId);
    user.name = V.text(values.name);
    user.dob = values.dob;
    user.address = V.text(values.address);
    user.district = V.text(values.district);
    user.phone = V.text(values.phone);
    user.email = V.text(values.email);
    state.auditLog.push({ id: "AUD-" + Date.now(), actor: user.name, action: "Updated permitted profile information", createdAt: new Date().toISOString() });
    window.CivicDeskStorage.saveState(state);
    return { ok: true, user };
  }

  window.CivicDeskAuth = {
    DEMO_CODES,
    DEMO_2FA_CODE,
    getSession,
    getCurrentUser,
    requireRole,
    authenticate,
    completeTwoFactor,
    signOut,
    registerCitizen,
    updateProfile
  };
})();
