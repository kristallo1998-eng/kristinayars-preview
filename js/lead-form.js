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
})

// Динамические поля: при смене изделия пересчитываем Größe und Bust/Height
  function updateSizeAndBustHeight() {
    var item = field("item").value || "";
    var lower = item.toLowerCase();
    var isLingerie = lower.indexOf("нижнее") !== -1 ||
                     lower.indexOf("бельё") !== -1 ||
                     lower.indexOf("lingerie") !== -1;

    var sizeSelect = field("size");
    var bustHeightSelect = field("bust_height");

    if (!sizeSelect || !bustHeightSelect) return;

    // Очищаем поля
    sizeSelect.innerHTML = "";
    bustHeightSelect.innerHTML = "";

    // Стандартные размеры 38–58 для обычных изделий
    var standardSizes = [38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58];
    // Размеры XS/S/M/L/XL для лингари
    var lingerieSizes = ["XS", "S", "M", "L", "XL"];
    // Рост от 152 до 190 см
    var heightOptions = [];
    for (var i = 152; i <= 190; i++) {
      heightOptions.push(i + " см");
    }

    if (isLingerie) {
      // Для лингарии: размер XS/S/M/L/XL в поле Размер
      sizeSelect.innerHTML = '<option value="">Не выбран</option>' +
        lingerieSizes.map(function(v) { return '<option value="' + v + '">' + v + '</option>'; }).join("");
      // Бюстгалтер XS/S/M/L/XL в поле Бюстгалтер / Рост
      bustHeightSelect.innerHTML = '<option value="">Не выбирать</option>' +
        lingerieSizes.map(function(v) { return '<option value="' + v + '">' + v + '</option>'; }).join("");
      // Показываем оба поля
      if (sizeSelect.parentElement) sizeSelect.parentElement.style.display = "block";
      if (bustHeightSelect.parentElement) bustHeightSelect.parentElement.style.display = "block";
    } else {
      // Для обычных изделий: 38–58 в поле Размер
      sizeSelect.innerHTML = '<option value="">Не выбран</option>' +
        standardSizes.map(function(v) { return '<option value="' + v + '">' + v + '</option>'; }).join("");
      // Рост 152–190 см в поле Бюстгалтер / Рост
      bustHeightSelect.innerHTML = '<option value="">Не выбран</option>' +
        heightOptions.map(function(v) { return '<option value="' + v + '">' + v + '</option>'; }).join("");
      // Показываем оба поля
      if (sizeSelect.parentElement) sizeSelect.parentElement.style.display = "block";
      if (bustHeightSelect.parentElement) bustHeightSelect.parentElement.style.display = "block";
    }

    // Устанавливаем первый选项
    if (sizeSelect.options.length) sizeSelect.selectedIndex = 0;
    if (bustHeightSelect.options.length) bustHeightSelect.selectedIndex = 0;
  }

  // при выборе изделия — пересобрать варианты
  var itemSelect = field("item");
  if (itemSelect) {
    itemSelect.addEventListener("change", updateSizeAndBustHeight);
    updateSizeAndBustHeight(); // initial set
  }

  // отправка формы: включаем Bust/Height в текст заявки
  var form = document.getElementById("lead-form");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    var fName = field("name"), fContact = field("contact"), fItem = field("item");
    var fSize = field("size"), fBustHeight = field("bust_height"), fDeadline = field("deadline");
    var fNotes = field("notes"), fConsent = field("consent");
    var name = fName.value.trim();
    var contact = fContact.value.trim();
    var item = fItem.value.trim();
    var size = fSize.value.trim();
    var bustHeight = fBustHeight ? fBustHeight.value.trim() : "";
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
    if (size) lines.push("Размер: " + size);
    if (bustHeight) lines.push("Бюстгалтер/Рост: " + bustHeight);
    if (deadline) lines.push("Срок: " + deadline);
    if (notes) lines.push("Пожелания: " + notes);
    lines.push("Источник: форма на сайте " + (typeof siteUrl === "function" ? siteUrl("#lead") : "https://www.kristinayars.ru/#lead"));

    var bot = (typeof BRAND !== "undefined" && BRAND.bot) || "https://t.me/KRISTINAYARS_bot";
    var url = bot + "?text=" + encodeURIComponent(lines.join("
"));

    if (typeof window.ymGoal === "function") {
      window.ymGoal("lead_submit", { item: item, deadline: deadline, bustHeight: bustHeight, source: "lead_form" });
    }

    if (reopen) reopen.href = url;
    if (doneBox) doneBox.hidden = false;
    clearError();

    // Открываем чат в новой вкладке прямо из обработчика клика (user gesture).
    var win = window.open(url, "_blank", "noopener");
    if (!win && reopen) reopen.focus();
  });
})();
