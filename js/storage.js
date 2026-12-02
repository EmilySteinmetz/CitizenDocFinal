(function () {
  const STORAGE_KEY = "civicdesk.eprovince.v1";

  function createSeedState() {
    const data = window.CivicDeskData;
    return {
      users: JSON.parse(JSON.stringify(data.sampleUsers)),
      governmentRecords: JSON.parse(JSON.stringify(data.sampleGovernmentRecords)),
      applications: JSON.parse(JSON.stringify(data.sampleApplications)),
      certificates: JSON.parse(JSON.stringify(data.sampleCertificates)),
      notifications: JSON.parse(JSON.stringify(data.sampleNotifications)),
      emails: JSON.parse(JSON.stringify(data.sampleEmails)),
      securityEvents: JSON.parse(JSON.stringify(data.sampleSecurityEvents)),
      auditLog: [
        { id: "AUD-1001", actor: "System", action: "Demonstration data initialized", createdAt: "2026-12-01T08:00:00" }
      ],
      conflictReports: [],
      credentials: [
        { accountNumber: "CD-104582", userId: "USR-CIT-001", fictionalPassword: "DemoCitizen1!" },
        { accountNumber: "CD-104583", userId: "USR-CIT-002", fictionalPassword: "DemoCitizen2!" },
        { accountNumber: "CD-104584", userId: "USR-CIT-003", fictionalPassword: "DemoCitizen3!" },
        { accountNumber: "CD-104585", userId: "USR-CIT-004", fictionalPassword: "DemoCitizen4!" },
        { accountNumber: "EMP-2001", userId: "USR-EMP-001", fictionalPassword: "DemoEmployee1!" },
        { accountNumber: "EMP-2002", userId: "USR-EMP-002", fictionalPassword: "DemoEmployee2!" },
        { accountNumber: "ADM-1001", userId: "USR-ADM-001", fictionalPassword: "DemoAdmin1!" }
      ],
      credentialAudit: [],
      configuration: JSON.parse(JSON.stringify(data.configuration))
    };
  }

  window.CivicDeskStorage = {
    getState() {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const state = createSeedState();
        this.saveState(state);
        return state;
      }
      try {
        const state = JSON.parse(saved);
        if (!Array.isArray(state.credentials)) {
          state.credentials = [
            { accountNumber: "CD-104582", userId: "USR-CIT-001", fictionalPassword: "DemoCitizen1!" },
            { accountNumber: "CD-104583", userId: "USR-CIT-002", fictionalPassword: "DemoCitizen2!" },
            { accountNumber: "CD-104584", userId: "USR-CIT-003", fictionalPassword: "DemoCitizen3!" },
            { accountNumber: "EMP-2001", userId: "USR-EMP-001", fictionalPassword: "DemoEmployee1!" },
            { accountNumber: "EMP-2002", userId: "USR-EMP-002", fictionalPassword: "DemoEmployee2!" },
            { accountNumber: "ADM-1001", userId: "USR-ADM-001", fictionalPassword: "DemoAdmin1!" }
          ];
        }
        const seedCredentials = [
          { accountNumber: "CD-104582", userId: "USR-CIT-001", fictionalPassword: "DemoCitizen1!" },
          { accountNumber: "CD-104583", userId: "USR-CIT-002", fictionalPassword: "DemoCitizen2!" },
          { accountNumber: "CD-104584", userId: "USR-CIT-003", fictionalPassword: "DemoCitizen3!" },
          { accountNumber: "CD-104585", userId: "USR-CIT-004", fictionalPassword: "DemoCitizen4!" },
          { accountNumber: "EMP-2001", userId: "USR-EMP-001", fictionalPassword: "DemoEmployee1!" },
          { accountNumber: "EMP-2002", userId: "USR-EMP-002", fictionalPassword: "DemoEmployee2!" },
          { accountNumber: "ADM-1001", userId: "USR-ADM-001", fictionalPassword: "DemoAdmin1!" }
        ];
        seedCredentials.forEach(seed => {
          if (!state.credentials.some(candidate => candidate.accountNumber === seed.accountNumber)) {
            state.credentials.push(seed);
          }
        });
        if (!Array.isArray(state.credentialAudit)) state.credentialAudit = [];
        if (!state.configuration) state.configuration = JSON.parse(JSON.stringify(window.CivicDeskData.configuration));
        this.saveState(state);
        return state;
      } catch (error) {
        console.error("CivicDesk could not parse saved demonstration data.", error);
        const state = createSeedState();
        this.saveState(state);
        return state;
      }
    },
    saveState(state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    },
    resetState() {
      const state = createSeedState();
      this.saveState(state);
      return state;
    }
  };
})();
