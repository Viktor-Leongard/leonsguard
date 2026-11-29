// App filter. Without JavaScript all apps show and the chips stay hidden.
(function () {
  var group = document.querySelector("[data-filter]");
  var items = document.querySelectorAll("[data-cat]");
  if (!group || !items.length) return;
  var chips = group.querySelectorAll("button[data-pick]");

  function apply(pick) {
    chips.forEach(function (chip) {
      chip.setAttribute("aria-pressed", chip.dataset.pick === pick ? "true" : "false");
    });
    items.forEach(function (item) {
      item.hidden = !(pick === "all" || item.dataset.cat === pick);
    });
  }

  group.addEventListener("click", function (e) {
    var chip = e.target.closest("button[data-pick]");
    if (chip) apply(chip.dataset.pick);
  });
  group.hidden = false;
})();
