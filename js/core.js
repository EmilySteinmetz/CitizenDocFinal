(function () {
  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function roleLabel(role) {
    return {
      citizen: "Citizen",
      employee: "Government employee",
      administrator: "Administrator",
      requester: "Authorized requester"
    }[role] || "Guest";
  }

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 4000);
  }

  function statusClass(status) {
    return String(status || "")
      .toLowerCase()
      .replaceAll(" ", "-")
      .replaceAll("/", "");
  }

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

  function canTransitionApplication(application, nextStatus) {
    if (!application || TERMINAL_STATUSES.includes(application.status)) return false;
    return (APPLICATION_TRANSITIONS[application.status] || []).includes(nextStatus);
  }

  window.CivicDeskCore = { escapeHtml, roleLabel, showToast, statusClass, TERMINAL_STATUSES, APPLICATION_TRANSITIONS, canTransitionApplication };
  window.CivicDeskApp = {
    escapeHtml,
    roleLabel,
    showToast,
    statusClass,
    TERMINAL_STATUSES,
    APPLICATION_TRANSITIONS,
    canTransitionApplication
  };
})();
