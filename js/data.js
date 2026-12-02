window.CivicDeskData = {
  sampleUsers: [
    {
      id: "USR-CIT-001",
      accountNumber: "CD-104582",
      role: "citizen",
      name: "Avery Morgan",
      dob: "1994-04-18",
      address: "214 Fiction Lane",
      district: "North Province",
      phone: "(555) 010-2044",
      email: "avery.demo@example.test",
      fictionalId: "DEMO-0001",
      approvalStatus: "Active",
      demoDevice: false
    },
    {
      id: "USR-CIT-002",
      accountNumber: "CD-104583",
      role: "citizen",
      name: "Jordan Lee",
      dob: "1988-09-07",
      address: "88 Example Avenue",
      district: "Central Province",
      phone: "(555) 010-2045",
      email: "jordan.demo@example.test",
      fictionalId: "DEMO-0002",
      approvalStatus: "Active",
      demoDevice: false
    },
    {
      id: "USR-CIT-003",
      accountNumber: "CD-104584",
      role: "citizen",
      name: "Riley Taylor",
      dob: "2001-12-03",
      address: "301 Training Street",
      district: "South Province",
      phone: "(555) 010-2046",
      email: "riley.pending@example.test",
      fictionalId: "DEMO-0003",
      approvalStatus: "Pending Approval",
      demoDevice: false
    },
    {
      id: "USR-CIT-004",
      accountNumber: "CD-104585",
      role: "citizen",
      name: "Casey Brooks",
      dob: "1975-02-21",
      address: "77 Inactive Road",
      district: "East Province",
      phone: "(555) 010-2047",
      email: "casey.deactivated@example.test",
      fictionalId: "DEMO-0004",
      approvalStatus: "Deactivated",
      demoDevice: false
    },
    {
      id: "USR-EMP-001",
      accountNumber: "EMP-2001",
      role: "employee",
      name: "Morgan Patel",
      email: "morgan.employee@example.test",
      fictionalId: "DEMO-EMP-01",
      approvalStatus: "Active",
      assignedDistrict: "North Province"
    },
    {
      id: "USR-EMP-002",
      accountNumber: "EMP-2002",
      role: "employee",
      name: "Samira Grant",
      email: "samira.employee@example.test",
      fictionalId: "DEMO-EMP-02",
      approvalStatus: "Active",
      assignedDistrict: "Central Province"
    },
    {
      id: "USR-ADM-001",
      accountNumber: "ADM-1001",
      role: "administrator",
      name: "Taylor Quinn",
      email: "admin@example.test",
      fictionalId: "DEMO-ADM-01",
      approvalStatus: "Active",
      demoDevice: true
    }
  ],

  sampleGovernmentRecords: [
    { fictionalId: "DEMO-0001", name: "Avery Morgan", dob: "1994-04-18", address: "214 Fiction Lane", district: "North Province" },
    { fictionalId: "DEMO-0002", name: "Jordan Lee", dob: "1988-09-07", address: "81 Fictional Mismatch Road", district: "Central Province" },
    { fictionalId: "DEMO-0003", name: "Riley Taylor", dob: "2001-12-03", address: "301 Training Street", district: "South Province" },
    { fictionalId: "DEMO-0004", name: "Casey Brooks", dob: "1975-02-21", address: "77 Inactive Road", district: "East Province" }
  ],

  sampleApplications: [
    {
      id: "APP-2026-1001",
      citizenId: "USR-CIT-001",
      certificateType: "Birth Certificate",
      details: { placeOfBirth: "Fiction General Hospital", parentNames: "Morgan / Morgan" },
      submittedAt: "2026-11-18T10:20:00",
      status: "Issued",
      assignedEmployeeId: "USR-EMP-001",
      documents: [{ name: "Proof of identity", metadata: "DEMO identity reference attached" }],
      timeline: [
        { status: "Submitted", date: "2026-11-18T10:20:00", note: "Application submitted." },
        { status: "In Review", date: "2026-11-19T09:00:00", note: "Assigned to demonstration employee." },
        { status: "Verified", date: "2026-11-19T11:30:00", note: "Fictional government records matched." },
        { status: "Approved", date: "2026-11-20T14:15:00", note: "Approved by Taylor Quinn." },
        { status: "Issued", date: "2026-11-21T09:45:00", note: "Certificate issued for demonstration." }
      ],
      verification: { result: "Matched", mismatches: [], reviewedAt: "2026-11-19T11:30:00" }
    },
    {
      id: "APP-2026-1002",
      citizenId: "USR-CIT-002",
      certificateType: "Income Certificate",
      details: { annualIncome: "Fictional range: $25,000-$40,000", purpose: "Education demonstration" },
      submittedAt: "2026-11-24T13:10:00",
      status: "Flagged / Needs Review",
      assignedEmployeeId: "USR-EMP-002",
      documents: [{ name: "Income statement", metadata: "Fictional statement metadata" }],
      timeline: [
        { status: "Submitted", date: "2026-11-24T13:10:00", note: "Application submitted." },
        { status: "In Review", date: "2026-11-25T08:30:00", note: "Identity comparison started." },
        { status: "Flagged / Needs Review", date: "2026-11-25T10:00:00", note: "A fictional address mismatch was detected." }
      ],
      verification: { result: "Mismatch", mismatches: ["Address"], reviewedAt: "2026-11-25T10:00:00" }
    },
    {
      id: "APP-2026-1003",
      citizenId: "USR-CIT-001",
      certificateType: "Proof of Residency",
      details: { residencePurpose: "Public service demonstration" },
      submittedAt: "2026-11-27T09:10:00",
      status: "Rejected",
      assignedEmployeeId: "USR-EMP-001",
      documents: [{ name: "Residency declaration", metadata: "Metadata only" }],
      timeline: [
        { status: "Submitted", date: "2026-11-27T09:10:00", note: "Application submitted." },
        { status: "In Review", date: "2026-11-27T12:00:00", note: "Application received by reviewer." },
        { status: "Rejected", date: "2026-11-28T15:30:00", note: "Required purpose detail is not sufficient." }
      ],
      rejectionReason: "The fictional purpose statement was incomplete.",
      nextStep: "Submit a corrected application with a complete reason for request.",
      decisionAt: "2026-11-28T15:30:00"
    },
    {
      id: "APP-2026-1004",
      citizenId: "USR-CIT-002",
      certificateType: "Widow Pension",
      details: { beneficiaryStatus: "Fictional demonstration claimant", benefitReason: "Training scenario" },
      submittedAt: "2026-11-29T08:00:00",
      status: "Submitted",
      assignedEmployeeId: "USR-EMP-002",
      documents: [{ name: "Claimant declaration", metadata: "Fictional metadata" }],
      timeline: [{ status: "Submitted", date: "2026-11-29T08:00:00", note: "Application submitted." }],
      verification: null
    },
    {
      id: "APP-2026-1005",
      citizenId: "USR-CIT-001",
      certificateType: "Marriage Certificate",
      details: { partnerName: "Alex Example", ceremonyDate: "2026-10-12" },
      submittedAt: "2026-11-30T16:20:00",
      status: "Cancelled",
      assignedEmployeeId: "USR-EMP-001",
      documents: [{ name: "Marriage declaration", metadata: "Fictional metadata" }],
      timeline: [
        { status: "Submitted", date: "2026-11-30T16:20:00", note: "Application submitted." },
        { status: "Cancelled", date: "2026-12-01T09:10:00", note: "Citizen cancelled before review." }
      ],
      verification: null
    }
  ],

  sampleCertificates: [
    {
      id: "CERT-2026-0001",
      certificateNumber: "DEMO-CERT-1001",
      applicationId: "APP-2026-1001",
      citizenId: "USR-CIT-001",
      certificateType: "Birth Certificate",
      issuingDepartment: "E-Province Civic Records Demonstration",
      issuingServiceProvider: "Morgan Patel",
      validityStatus: "Valid",
      issuedAt: "2026-11-21T09:45:00"
    }
  ],

  sampleNotifications: [
    { id: "NOT-1001", citizenId: "USR-CIT-001", type: "Certificate issued", message: "DEMO-CERT-1001 is available in your document library.", relatedApplicationId: "APP-2026-1001", createdAt: "2026-11-21T09:45:00", read: false },
    { id: "NOT-1002", citizenId: "USR-CIT-001", type: "Application rejected", message: "APP-2026-1003 was rejected: the fictional purpose statement was incomplete.", relatedApplicationId: "APP-2026-1003", createdAt: "2026-11-28T15:30:00", read: true },
    { id: "NOT-1003", citizenId: "USR-CIT-002", type: "Identity verification", message: "APP-2026-1002 was flagged because of a fictional address mismatch.", relatedApplicationId: "APP-2026-1002", createdAt: "2026-11-25T10:00:00", read: false }
  ],

  sampleEmails: [
    { id: "EMAIL-1001", recipient: "avery.demo@example.test", subject: "CivicDesk: Certificate issued", message: "Your fictional application APP-2026-1001 was issued.", applicationId: "APP-2026-1001", createdAt: "2026-11-21T09:45:00", deliveryStatus: "Demonstration delivered" }
  ],

  sampleSecurityEvents: [
    { id: "SEC-1001", type: "Security control review", severity: "Low", actor: "Taylor Quinn", message: "Initial five-minute inactivity timeout simulation configured.", createdAt: "2026-11-30T12:00:00", resolved: true },
    { id: "SEC-1002", type: "Suspicious login simulation", severity: "Medium", actor: "Unknown demonstration account", message: "Repeated invalid login attempts were detected.", createdAt: "2026-12-01T09:15:00", resolved: false }
  ],

  configuration: {
    inactivityTimeoutMs: 300000,
    demoInactivityTimeoutMs: 10000,
    lockdownEnabled: false,
    securityControlsReviewed: false
  }
};
