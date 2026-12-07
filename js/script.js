document.addEventListener("DOMContentLoaded", () => {
  // Scroll reveal: fade each section in as it enters the viewport.
  // Progressive enhancement — the `reveal` class is added here, never
  // in the markup, so without JavaScript every section stays visible.
  // Respects `prefers-reduced-motion`: no animation at all when reduced.
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReducedMotion) {
    const revealSections = document.querySelectorAll("main section");
    if (typeof IntersectionObserver === "undefined") {
      // Very old browser: show everything, no animation.
      revealSections.forEach((section) => section.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
      revealSections.forEach((section) => {
        section.classList.add("reveal");
        revealObserver.observe(section);
      });
    }
  }

  // Interactive booking demo (roadmap item 10): pick a day, see its demo
  // slot fill in the hero mock. Built by JavaScript only, so without JS
  // the page is exactly today's page: the Tuesday slot still fills after
  // 500ms and no demo controls appear.
  const heroInner = document.querySelector(".hero__inner");
  const mock = document.querySelector(".mock");
  if (heroInner && mock) {
    // Demo times only — the status line says so, and nothing is booked.
    const demoSlots = {
      Mon: { full: "Monday", label: "Team standup · 9:30am" },
      Tue: { full: "Tuesday", label: "Design review · 2:00pm" },
      Wed: { full: "Wednesday", label: "Client call · 11:00am" },
      Thu: { full: "Thursday", label: "Sprint planning · 10:00am" },
    };
    const dayRows = {};
    mock.querySelectorAll(".mock__row").forEach((row) => {
      const day = row.children[0].textContent.trim();
      if (demoSlots[day]) dayRows[day] = row.querySelector(".mock__slot");
    });

    const fillDay = (day) => {
      Object.keys(dayRows).forEach((d) => {
        const slot = dayRows[d];
        slot.classList.remove("mock__slot--fill", "is-visible");
        slot.textContent = "";
        if (d === day) {
          slot.classList.add("mock__slot--fill");
          const label = document.createElement("span");
          label.className = "mock__slot-label";
          label.textContent = demoSlots[d].label;
          slot.appendChild(label);
          // Add is-visible on the next frame so the fade-in replays.
          void slot.offsetWidth;
          slot.classList.add("is-visible");
        }
      });
    };

    const demo = document.createElement("div");
    demo.className = "demo";
    const caption = document.createElement("p");
    caption.className = "demo__label";
    caption.textContent = "Try the demo — pick a day";
    const days = document.createElement("div");
    days.className = "demo__days";
    days.setAttribute("role", "group");
    days.setAttribute("aria-label", "Pick a demo day");
    const status = document.createElement("p");
    status.className = "demo__status";
    status.setAttribute("aria-live", "polite");
    const buttons = {};
    Object.keys(demoSlots).forEach((day) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "demo__day";
      button.textContent = day;
      button.setAttribute("aria-pressed", day === "Tue" ? "true" : "false");
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-pressed") === "true") return;
        Object.values(buttons).forEach((b) =>
          b.setAttribute("aria-pressed", "false")
        );
        button.setAttribute("aria-pressed", "true");
        fillDay(day);
        status.textContent =
          demoSlots[day].full +
          " — " +
          demoSlots[day].label +
          ". Demo times — nothing is booked.";
      });
      days.appendChild(button);
      buttons[day] = button;
    });
    status.textContent =
      "Tuesday — Design review · 2:00pm. Demo times — nothing is booked.";
    demo.appendChild(caption);
    demo.appendChild(days);
    demo.appendChild(status);
    heroInner.appendChild(demo);
  }

  const slot = document.getElementById("fillSlot");
  if (slot) {
    setTimeout(() => slot.classList.add("is-visible"), 500);
  }

  const form = document.getElementById("signupForm");
  if (!form) return;

  const nameInput = document.getElementById("signupName");
  const emailInput = document.getElementById("signupEmail");
  const nameError = document.getElementById("signupNameError");
  const emailError = document.getElementById("signupEmailError");
  const status = document.getElementById("signupStatus");

  const showError = (input, el, message) => {
    el.textContent = message;
    input.setAttribute("aria-invalid", "true");
  };
  const clearError = (input, el) => {
    el.textContent = "";
    input.removeAttribute("aria-invalid");
  };

  // Clear the error as soon as the user starts fixing the field.
  nameInput.addEventListener("input", () => clearError(nameInput, nameError));
  emailInput.addEventListener("input", () => clearError(emailInput, emailError));

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    let valid = true;

    if (!name) {
      showError(nameInput, nameError, "Please enter your name.");
      valid = false;
    } else {
      clearError(nameInput, nameError);
    }

    if (!email) {
      showError(emailInput, emailError, "Please enter your email address.");
      valid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError(emailInput, emailError, "Please enter a valid email address, like name@example.com.");
      valid = false;
    } else {
      clearError(emailInput, emailError);
    }

    if (!valid) {
      status.textContent = "";
      return;
    }

    // No backend: open the visitor’s mail app with a prefilled message.
    // The form’s mailto action covers the no-JavaScript case.
    const subject = encodeURIComponent("Cadence signup request");
    const body = encodeURIComponent(
      "Hi Cadence team,\n\nI would like to sign up for Cadence.\n\nName: " + name + "\nEmail: " + email + "\n"
    );
    status.textContent =
      "Thanks, " + name + "! Your mail app should now open with a prefilled signup message. Sending it completes your request.";
    form.reset();
    window.location.href =
      "mailto:noyantanveer35@gmail.com?subject=" + subject + "&body=" + body;
  });
});
