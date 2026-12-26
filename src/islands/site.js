/** Keeps every tool menu in step, and remembers the choice for the next page. */
const root = document.documentElement;
const pickers = [...document.querySelectorAll("select[data-lane]")];

function sync() {
  for (const picker of pickers) {
    const choice = root.dataset[picker.dataset.lane];
    const offered = [...picker.options].some((option) => option.value === choice);
    // Solid is the fallback in the stylesheet as well.
    picker.value = offered ? choice : "solid";
  }
}

document.addEventListener("change", ({ target }) => {
  const lane = target.dataset?.lane;
  if (!lane) return;
  // Panels above the menu may change height, so keep the menu where the reader's pointer is.
  const before = target.getBoundingClientRect().top;
  root.dataset[lane] = target.value;
  sync();
  scrollBy({ top: target.getBoundingClientRect().top - before, behavior: "instant" });
  try {
    localStorage.setItem(`jsx:${lane}`, target.value);
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
});

// On wide screens the course list is a sidebar and always open.
const course = document.querySelector(".course");
const wide = matchMedia("(min-width: 75rem)");
const openCourse = () => course && (course.open = wide.matches);
wide.addEventListener("change", openCourse);
openCourse();
sync();
