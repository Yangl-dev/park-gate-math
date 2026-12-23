/*
 * Site switches.
 *
 * counting: the page can count two things without cookies:
 *   1. a visit that arrives from a search engine
 *   2. a completed calculation (the visitor pressed "Calculate" and got a result)
 * For each, the browser requests one small file attached to a GitHub release,
 * and GitHub's public download counter for that file goes up by one.
 *
 * It is OFF until "enabled" is true AND both addresses are filled in.
 * How to turn it on and how to test it: see 发布包.md in the project folder.
 */
window.PFC_CONFIG = {
  counting: {
    enabled: true,
    /* e.g. "https://github.com/USER/REPO/releases/download/counter/search-visit.txt" */
    searchVisitUrl: "https://github.com/Yangl-dev/park-gate-math/releases/download/counter/search-visit.txt",
    /* e.g. "https://github.com/USER/REPO/releases/download/counter/calc-done.txt" */
    calcDoneUrl: "https://github.com/Yangl-dev/park-gate-math/releases/download/counter/calc-done.txt"
  }
};
