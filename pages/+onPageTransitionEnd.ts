/*
 * Freelancers Network
 * Copyright (C) 2026 Freelance Founders for Business Systems
 * AGPL-3.0-only
 */

export async function onPageTransitionEnd() {
  console.log("Page transition end");
  document.body.classList.remove("page-transition");
}
