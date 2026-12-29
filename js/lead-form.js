// KRISTINAYARS — форма заявки на пошив (главная).
// Динамические размеры: зависимости от выбранного изделия.
// Цель 'lead_submit' уходит в Метрику и GA4 (если данные согласованы).

(function () {
  "use strict";

  var form = document.getElementById("lead-form");
  if (!form) return;

  var errorBox = document.getElementById("lead-error");
  var doneBox = document.getElementById("lead-done");
  var reopen = document.getElementById("lead-reopen");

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

  function field(name) {
    return form.elements.namedItem(name);
  }

  function fmt(v) { return v || ""; }

  function getOptions(values, firstLabel) {
    var html = '<option value="">' + firstLabel + '</option>';
    html += values.map(function (v) {
      return '<option value="' + v + '">' + v + '</option>';
    }).join("");
    return html;
  }

  function setSizeOptions(item) {
    var lower = (item || "").toLowerCase();
    var isLingerie = lower.indexOf("нижнее") !== -1 ||
                     lower.indexOf("бельё") !== -1 ||
                     lower.indexOf("белье") !== -1 ||
                     lower.indexOf("трусы") !== -1 ||
                     lower.indexOf("строу") !== -1;

    var sizeSelect = field("size");
    var bustSelect = field("bust");
    var heightSelect = field("height");
    if (!sizeSelect) return;

    var bustField = bustSelect ? bustSelect.closest(".lead-field") : null;
    var heightField = heightSelect ? heightSelect.closest(".lead-field") : null;

    if (isLingerie) {
      // Нижнее бельё: размеры XS/S/M/L/XL + выбор бюстгалтера, рост не нужен
      sizeSelect.innerHTML = getOptions(["XS", "S", "M", "L", "XL"], "Не выбран");
      if (bustSelect) {
        bustSelect.innerHTML = getOptions(["XS", "S", "M", "L", "XL"], "Не выбирать");
      }
      if (bustField) bustField.hidden = false;
      if (heightField) heightField.hidden = true;
    } else {
      // Обычные изделия: размеры 38–58 + выбор роста 152–190 см, бюстгалтер скрыт
      sizeSelect.innerHTML = getOptions([38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58], "Не выбран");
      if (bustSelect) {
        bustSelect.innerHTML = '<option value="">Не выбирать</option>';
      }
      if (bustField) bustField.hidden = true;
      if (heightField) heightField.hidden = false;
    }

    sizeSelect.selectedIndex = 0;
    if (bustSelect) bustSelect.selectedIndex = 0;
    if (heightSelect) heightSelect.selectedIndex = 0;
  }

  // при выборе изделия — пересобрать варианты размера и показать нужные поля
  var itemSelect = field("item");
  if (itemSelect) {
    itemSelect.addEventListener("change", function () {
      setSizeOptions(this.value);
    });
    setSizeOptions(itemSelect.value);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearError();

    var fName = field("name"), fContact = field("contact"), fItem = field("item");
    var fSize = field("size"), fBust = field("bust"), fHeight = field("height");
    var fNotes = field("notes"), fConsent = field("consent");
    var name = fmt(fName && fName.value.trim());
    var contact = fmt(fContact && fContact.value.trim());
    var item = fmt(fItem && fItem.value.trim());
    var size = fmt(fSize && fSize.value.trim());
    var bust = fmt(fBust && fBust.value.trim());
    var height = fmt(fHeight && fHeight.value.trim());
    var notes = fmt(fNotes && fNotes.value.trim());
    var consent = !!(fConsent && fConsent.checked);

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
      "Изделие: " + item
    ];
    if (size) lines.push("Размер: " + size);
    if (bust) lines.push("Бюстгалтер: " + bust);
    if (height) lines.push("Рост: " + height + " см");
    if (notes) lines.push("Пожелания: " + notes);
    lines.push("Источник: форма на сайте https://www.kristinayars.ru/#lead");

    var bot = (typeof BRAND !== "undefined" && BRAND.bot) || "https://t.me/KRISTINAYARS_bot";
    var url = bot + "?text=" + encodeURIComponent(lines.join("\n"));

    if (typeof window.ymGoal === "function") {
      window.ymGoal("lead_submit", {
        item: item,
        size: size,
        bust: bust,
        height: height,
        source: "lead_form"
      });
    }

    if (reopen) reopen.href = url;
    if (doneBox) doneBox.hidden = false;
    clearError();

    // user-gesture: open Telegram chat
    var win = window.open(url, "_blank", "noopener");
    if (!win && reopen) reopen.focus();
  });
})();
