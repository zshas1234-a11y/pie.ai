
document.addEventListener("DOMContentLoaded", () => {

  const loadingScreen = document.getElementById("loadingScreen");

  // Prevent scrolling during intro
  document.body.style.overflow = "hidden";

  // Minimum animation duration
  const minimumLoadingTime = 2200;

  const startTime = Date.now();

  function finishLoading() {
    if (!loadingScreen) {
      document.body.style.overflow = "";
      return;
    }

    const elapsed = Date.now() - startTime;
    const remaining = Math.max(0, minimumLoadingTime - elapsed);

    setTimeout(() => {

      loadingScreen.classList.add("hide");

      document.body.style.overflow = "";

      // Remove loading screen after transition
      setTimeout(() => {
        loadingScreen.remove();
      }, 800);

    }, remaining);
  }

  // Wait for page assets
  if (document.readyState === "complete") {
    finishLoading();
  } else {
    window.addEventListener("load", finishLoading, {
      once: true
    });
  }

});
