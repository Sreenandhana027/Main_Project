import { useEffect, useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const STORAGE_KEY = "pv_nav_stack";

function scrollPageToTop() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  document.querySelectorAll("main, [data-scroll-top]").forEach((el) => {
    if (el.scrollTop > 0) el.scrollTop = 0;
  });
}

function readStack() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStack(stack) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(stack));
  } catch {
    // ignore storage quota errors
  }
}

export function HistoryTracker() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    scrollPageToTop();
    const rafId = window.requestAnimationFrame(() => scrollPageToTop());
    const timerId = window.setTimeout(() => scrollPageToTop(), 60);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
    };
  }, [location.pathname, location.search]);

  useEffect(() => {
    const idx = typeof window.history.state?.idx === "number" ? window.history.state.idx : 0;
    const stack = readStack();

    if (navigationType === "PUSH") {
      stack.length = idx;
    } else if (idx >= stack.length) {
      stack.length = idx + 1;
    }

    stack[idx] = location.pathname;
    writeStack(stack);
  }, [location.pathname, navigationType]);

  return null;
}

/**
 * Smart back navigation that keeps Browser Back and Manual Back synchronized:
 * - If `targetPath` exists earlier in the current history stack (`i < currentIdx`),
 *   pops directly to `i` via `navigate(i - currentIdx)` so no duplicate/loop entries remain.
 * - Else if `allowAnyPrevious` is true and `currentIdx - 1` is not in `excludePrefixes`,
 *   uses `navigate(-1)` to pop the real previous page.
 * - Otherwise replaces the current entry with `targetPath` (`{ replace: true }`).
 */
export function navigateBack(navigate, targetPath, options = {}) {
  const { allowAnyPrevious = false, excludePrefixes = [] } = options;
  const currentIdx = typeof window.history.state?.idx === "number" ? window.history.state.idx : 0;
  const stack = readStack();

  for (let i = currentIdx - 1; i >= 0; i--) {
    if (stack[i] === targetPath) {
      navigate(i - currentIdx);
      return;
    }
  }

  if (allowAnyPrevious && currentIdx > 0) {
    const prevPath = stack[currentIdx - 1];
    const isExcluded =
      typeof prevPath === "string" &&
      excludePrefixes.some((prefix) => prevPath.startsWith(prefix));
    if (prevPath && !isExcluded) {
      navigate(-1);
      return;
    }
  }

  navigate(targetPath, { replace: true });
}
