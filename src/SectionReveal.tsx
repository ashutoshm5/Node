import { useLayoutEffect } from "react";

export default function SectionReveal() {
  useLayoutEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const targets = document.querySelectorAll<HTMLElement>(".node-page [data-scroll-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting || !(target instanceof HTMLElement)) continue;
          target.dataset.revealState = "entered";
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );

    for (const target of targets) {
      target.dataset.revealState = "pending";
      observer.observe(target);
    }

    return () => {
      observer.disconnect();
      for (const target of targets) delete target.dataset.revealState;
    };
  }, []);

  return null;
}
