(() => {
  const form = document.getElementById("contactForm");
  const phone = form.elements.phone;

  phone.addEventListener("input", () => {
    const digits = phone.value.replace(/\D/g, "").slice(0, 11);
    const prefix = digits.startsWith("02") ? 2 : 3;
    if (digits.length <= prefix) {
      phone.value = digits;
    } else if (digits.length <= prefix + 4) {
      phone.value = digits.slice(0, prefix) + "-" + digits.slice(prefix);
    } else {
      phone.value = [digits.slice(0, prefix), digits.slice(prefix, -4), digits.slice(-4)].join("-");
    }
    phone.setCustomValidity("");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (phone.value.replace(/\D/g, "").length < 9) {
      phone.setCustomValidity("연락처를 정확히 입력해 주세요.");
      phone.reportValidity();
      return;
    }

    const fields = new FormData(form);
    const draft = [
      "치과명: " + fields.get("clinicName"),
      "담당자: " + fields.get("managerName"),
      "연락처: " + fields.get("phone"),
      "이메일: " + fields.get("email"),
      "관심 서비스: " + (fields.get("service") || "미선택"),
      "",
      fields.get("message").replace(/\r?\n/g, "\r\n"),
    ].join("\r\n");
    const subject =
      "[치과기공 문의] " +
      fields
        .get("clinicName")
        .replace(/[\r\n]+/g, " ")
        .trim();
    window.location.href =
      form.getAttribute("action") +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(draft);
  });
})();
