document.addEventListener("DOMContentLoaded", () => {
  // Navigation toggle for mobile
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("main-nav");
  navToggle?.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true" || false;
    navToggle.setAttribute("aria-expanded", !expanded);
    navMenu.classList.toggle("active");
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", e => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Doctor card flip toggle accessibility
  const doctorCards = document.querySelectorAll(".doctor-card");
  doctorCards.forEach(card => {
    // Toggle flip class on Enter or Space key press
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.classList.toggle("flipped");

        // Manage aria-hidden for front/back sides
        const cardInner = card.querySelector(".card-inner");
        const front = cardInner.querySelector(".card-front");
        const back = cardInner.querySelector(".card-back");
        if (card.classList.contains("flipped")) {
          front.setAttribute("aria-hidden", "true");
          back.setAttribute("aria-hidden", "false");
        } else {
          front.setAttribute("aria-hidden", "false");
          back.setAttribute("aria-hidden", "true");
        }
      }
    });

    // Also reset flip on focus out to avoid stuck flips
    card.addEventListener("focusout", () => {
      if (card.classList.contains("flipped")) {
        card.classList.remove("flipped");
        const cardInner = card.querySelector(".card-inner");
        const front = cardInner.querySelector(".card-front");
        const back = cardInner.querySelector(".card-back");
        front.setAttribute("aria-hidden", "false");
        back.setAttribute("aria-hidden", "true");
      }
    });
  });

  // Contact form validation and input focus animations
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    const nameInput = contactForm.querySelector("#name");
    const emailInput = contactForm.querySelector("#email");
    const subjectInput = contactForm.querySelector("#subject");
    const messageInput = contactForm.querySelector("#message");
    const formSuccess = contactForm.querySelector("#formSuccess");

    // Helper to validate email format
    function isValidEmail(email) {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(email.toLowerCase());
    }

    // Show error message
    function showError(input, message) {
      const errorSpan = contactForm.querySelector(`#${input.id}Error`);
      if (errorSpan) {
        errorSpan.textContent = message;
        input.setAttribute("aria-invalid", "true");
      }
    }

    // Clear error message
    function clearError(input) {
      const errorSpan = contactForm.querySelector(`#${input.id}Error`);
      if (errorSpan) {
        errorSpan.textContent = "";
        input.removeAttribute("aria-invalid");
      }
    }

    // Validate inputs
    function validateInput(input) {
      let valid = true;
      const val = input.value.trim();

      if (input.required && val === "") {
        showError(input, "Bu maydon to‘ldirilishi shart.");
        valid = false;
      } else if (input === emailInput && val !== "" && !isValidEmail(val)) {
        showError(input, "Noto‘g‘ri elektron pochta manzili.");
        valid = false;
      } else {
        clearError(input);
      }
      return valid;
    }

    // Real-time validation on input and blur
    [nameInput, emailInput, subjectInput, messageInput].forEach(input => {
      input.addEventListener("input", () => validateInput(input));
      input.addEventListener("blur", () => validateInput(input));
    });

    // Handle form submission
    contactForm.addEventListener("submit", e => {
      e.preventDefault();
      let validForm = true;
      [nameInput, emailInput, messageInput].forEach(input => {
        if (!validateInput(input)) validForm = false;
      });

      if (validForm) {
        // Simulate form submission success
        formSuccess.textContent = "Xabaringiz muvaffaqiyatli yuborildi. Tez orada siz bilan bog‘lanamiz.";
        contactForm.reset();

        // Clear errors and aria-invalid attributes
        [nameInput, emailInput, subjectInput, messageInput].forEach(clearError);

        // Remove success message after 8 seconds
        setTimeout(() => {
          formSuccess.textContent = "";
        }, 8000);
      } else {
        formSuccess.textContent = "";
        // Focus first invalid input
        const firstInvalid = contactForm.querySelector("[aria-invalid='true']");
        if (firstInvalid) firstInvalid.focus();
      }
    });
  }
});
