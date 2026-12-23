// App plumbing.

/** The build id that scripts/stamp.js writes into index.html. */
function buildId() {
  return document.querySelector('meta[name="build"]')?.content ?? 'dev';
}

/** Shows "Build <id>" in every [data-build-label] element, so the user can tell which build a phone runs. */
export function showBuildLabel() {
  for (const el of document.querySelectorAll('[data-build-label]')) el.textContent = `Build ${buildId()}`;
}
