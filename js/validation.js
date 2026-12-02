(function () {
  function text(value) {
    return String(value || "").trim();
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text(value));
  }

  function isPhone(value) {
    return /^[0-9()+\-\s]{7,20}$/.test(text(value));
  }

  function isStrongDemoPassword(value) {
    return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/.test(value || "");
  }

  function ageFromDob(dob) {
    if (!dob) return null;
    const birth = new Date(dob + "T00:00:00");
    if (Number.isNaN(birth.getTime())) return null;
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDelta = today.getMonth() - birth.getMonth();
    if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) age--;
    return age;
  }

  function validateCommonProfile(values) {
    const errors = {};
    if (text(values.name).length < 2) errors.name = "Enter a full name of at least 2 characters.";
    if (!values.dob) errors.dob = "Enter a date of birth.";
    else if (ageFromDob(values.dob) === null || ageFromDob(values.dob) < 18 || ageFromDob(values.dob) > 120) {
      errors.dob = "Enter a valid demonstration date of birth for an applicant age 18 or older.";
    }
    if (text(values.address).length < 5) errors.address = "Enter a complete fictional address.";
    if (!text(values.district)) errors.district = "Select a district or province.";
    if (!isPhone(values.phone)) errors.phone = "Enter a fictional phone number using 7–20 digits or common phone characters.";
    if (!isEmail(values.email)) errors.email = "Enter a valid fictional email address.";
    if (!/^DEMO-[A-Z0-9-]+$/i.test(text(values.fictionalId))) {
      errors.fictionalId = "Use a clearly fictional identifier such as DEMO-0005.";
    }
    return errors;
  }

  window.CivicDeskValidation = {
    text,
    isEmail,
    isPhone,
    isStrongDemoPassword,
    ageFromDob,
    validateCommonProfile
  };
})();
