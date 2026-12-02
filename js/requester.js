(function () {
  const app = document.getElementById("app");
  const escapeHtml = window.CivicDeskApp.escapeHtml;

  function publicHeader() {
    return `
      <header class="public-header">
        <a class="brand" href="#home"><span class="brand-mark">CD</span><span>CivicDesk</span></a>
        <nav class="public-nav" aria-label="Primary navigation">
          <a class="nav-link" href="#home">Home</a><a class="nav-link" href="#services">Services</a><a class="nav-link" href="#help">Help</a><a class="nav-link active" href="#requester">Authorized requester</a><a class="nav-link" href="#login">Demo login</a>
        </nav>
      </header>`;
  }

  function renderRequester() {
    app.innerHTML = `${publicHeader()}
      <main id="main-content" class="page-wrap">
        <div class="page-heading"><div><h1>Authorized requester verification</h1><p>Simulated government official and private provider interface</p></div></div>
        <div class="grid two">
          <section class="card"><div class="card-body">
            <h2>Request limited certificate verification</h2>
            <form id="requester-form" novalidate>
              <div class="form-grid">
                <div class="field"><label for="requester-role">Requester class</label><select id="requester-role"><option>Government official</option><option>Private certificate provider</option></select></div>
                <div class="field"><label for="requester-authorization">Authorization reference</label><input id="requester-authorization" value="DEMO-AUTH-01" required></div>
                <div class="field"><label for="citizen-reference">Fictional citizen reference</label><input id="citizen-reference" placeholder="DEMO-0001" required></div>
                <div class="field"><label for="certificate-reference">Certificate identifier</label><input id="certificate-reference" placeholder="DEMO-CERT-1001" required></div>
              </div>
              <button class="button" type="submit" style="margin-top:16px">Verify limited status</button>
            </form>
          </div></section>
          <section class="card"><div class="card-body">
            <h2>Authorized response</h2>
            <p class="form-help">Full citizen profiles are never returned. The interface may disclose only an issued status, certificate type, and issuance date for a matching demonstration identifier.</p>
            <div id="requester-result" class="notice" role="status" style="display:none"></div>
          </div></section>
        </div>
      </main>`;

    document.getElementById("requester-form").addEventListener("submit", event => {
      event.preventDefault();
      const citizenReference = document.getElementById("citizen-reference").value.trim().toUpperCase();
      const certificateReference = document.getElementById("certificate-reference").value.trim().toUpperCase();
      const authorization = document.getElementById("requester-authorization").value.trim();
      const result = document.getElementById("requester-result");
      result.style.display = "block";
      if (authorization !== "DEMO-AUTH-01") {
        result.className = "notice danger";
        result.textContent = "Authorization reference not recognized.";
        return;
      }
      const state = window.CivicDeskStorage.getState();
      const citizen = state.users.find(user => user.role === "citizen" && user.fictionalId === citizenReference);
      const certificate = state.certificates.find(item => item.certificateNumber === certificateReference);
      if (!citizen || !certificate || certificate.citizenId !== citizen.id) {
        result.className = "notice warning";
        result.textContent = "No authorized demonstration verification was found for this citizen/certificate pair.";
        return;
      }
      result.className = "notice success";
      result.innerHTML = `<strong>Authorized verification result</strong><br>Certificate status: Issued<br>Validity status: ${escapeHtml(certificate.validityStatus || "Valid")}<br>Certificate type: ${escapeHtml(certificate.certificateType)}<br>Issuance date: ${escapeHtml(certificate.issuedAt.slice(0,10))}<br><small>Full profile and document contents were not disclosed.</small>`;
    });
  }

  window.CivicDeskRequester = { renderRequester };
})();
