// KRISTINAYARS — форма заявки на пошив (главная страница).
// Without a backend: собирает текст заявки и открывает Telegram-бот
// @KRISTINAYARS_bot с готовым сообщением (бот пересылает его в чат бренда).
// Цель «lead_submit» уходит в Метрику и GA4, если дано согласие на аналитику.

(function () {
  "use strict";

  var form = document.getElementById("lead-form");
  if (!form) return;

  var errorBox = document.getElementById("lead-error");
  var doneBox = document.getElementById("lead-done");
  var reopen = document.getElementById("lead-reopen");

  // namedItem избегает коллизии с методом HTMLCollection.item()
  function field(name) {
    return form.elements.namedItem(name);
  }

  function showError(text, field) {
    if (errorBox) {
      errorBox.textContent = text;
      errorBox.hidden = false;
    }
    if (field) field.focus();
  }

  function clearError() {
    if (errorBox) {
      errorBox.textContent = "";
      errorBox.hidden = true;
    }
  }

  form.addEventListener("input", clearError);
  form.addEventListener("change", clearError);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    var fName = field("name"), fContact = field("contact"), fItem = field("item");
    var fSize = field("size"), fDeadline = field("deadline");
    var fNotes = field("notes"), fConsent = field("consent");
    var name = fName.value.trim();
    var contact = fContact.value.trim();
    var item = fItem.value.trim();
    var size = fSize.value.trim();
    var deadline = fDeadline ? fDeadline.value.trim() : "";
    var notes = fNotes.value.trim();
    var consent = fConsent.checked;

    if (name.length < 2) {
      showError("Пожалуйста, укажите ваше имя.", fName);
      return;
    }
    if (contact.length < 3) {
      showError("Оставьте телефон или @username в Telegram, чтобы мы могли ответить.", fContact);
      return;
    }
    if (!consent) {
      showError("Нужно согласие на обработку персональных данных.", fConsent);
      return;
    }

    var lines = [
      "Здравствуйте! Хочу оставить заявку на пошив.",
      "Имя: " + name,
      "Контакт: " + contact,
      "Изделие: " + item,
    ];
    if (size) lines.push("Размер / рост: " + size);
    if (deadline) lines.push("Срок: " + deadline);
    if (notes) lines.push("Пожелания: " + notes);
    lines.push("Источник: форма на сайте " + (typeof siteUrl === "function" ? siteUrl("#lead") : "https://www.kristinayars.ru/#lead"));

    var bot = (typeof BRAND !== "undefined" && BRAND.bot) || "https://t.me/KRISTINAYARS_bot";
    var url = bot + "?text=" + encodeURIComponent(lines.join("\n"));

    if (typeof window.ymGoal === "function") {
      window.ymGoal("lead_submit", { item: item, deadline: deadline, source: "lead_form" });
    }

    if (reopen) reopen.href = url;
    if (doneBox) doneBox.hidden = false;
    clearError();

    // Открываем чат в новой вкладке прямо из обработчика клика (user gesture).
    var win = window.open(url, "_blank", "noopener");
    if (!win && reopen) reopen.focus();
  });
})();
