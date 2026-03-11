document.addEventListener("DOMContentLoaded", () => {
  // API Base URL (Change this in production)
  const API_BASE = "";

  // Track Visit
  // Track Visit (Delayed by 2 seconds)
  setTimeout(() => {
    fetch(`${API_BASE}/api/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain: window.location.hostname }),
    }).catch((err) => console.error("Visit tracking failed:", err));
  }, 2000);

  // Map Loading (IntersectionObserver)
  const mapFrame = document.querySelector("iframe"); // Generic selector for map iframe
  if (mapFrame && mapFrame.dataset.src) {
    const mapObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          mapFrame.src = mapFrame.dataset.src;
          observer.unobserve(mapFrame);
        }
      });
    });
    mapObserver.observe(mapFrame);
  }

  // 3D Accordion / ux_expand Logic
  const expandBlocks = document.querySelectorAll(".ux_expand");

  expandBlocks.forEach((block) => {
    block.addEventListener("click", () => {
      // Close other open blocks
      expandBlocks.forEach((otherBlock) => {
        if (otherBlock !== block && otherBlock.classList.contains("open")) {
          otherBlock.classList.remove("open");
        }
      });

      // Toggle current block
      block.classList.toggle("open");
    });
  });

  // Smooth Scrolling for nav links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        window.scrollTo({
          top: target.offsetTop - 80,
          behavior: "smooth",
        });
      }
    });
  });

  // Popup Modal Logic
  const leadModalEl = document.getElementById("leadModal");
  if (leadModalEl && window.bootstrap) {
    const leadModal = new bootstrap.Modal(leadModalEl);
    let isModalOpen = false;

    // Track open state
    leadModalEl.addEventListener("show.bs.modal", () => {
      isModalOpen = true;
    });
    leadModalEl.addEventListener("hide.bs.modal", () => {
      isModalOpen = false;
    });

    // 1. Popup Logic (15s delay, no nag)
    let popupShown = false;
    setTimeout(() => {
      // Check if modal is already open/shown, or if form submitted
      if (
        !popupShown &&
        !isModalOpen &&
        localStorage.getItem("formSubmitted") !== "true"
      ) {
        leadModal.show();
        popupShown = true;
      }
    }, 15000);

    // Stop future triggers if closed
    leadModalEl.addEventListener("hidden.bs.modal", () => {
      popupShown = true;
    });

    // Function to Reveal Plans
    const revealPlans = () => {
      document
        .querySelectorAll(".blurred-plan")
        .forEach((img) => img.classList.add("revealed"));
      document
        .querySelectorAll(".reveal-overlay")
        .forEach((overlay) => overlay.classList.add("d-none"));
    };

    // Check on Load
    if (localStorage.getItem("formSubmitted") === "true") {
      revealPlans();
    }

    // MSG91 OTP Widget Configuration
    const loadOtpWidget = (identifier) => {
      const configuration = {
        widgetId: "3662706d3658313236303630",
        tokenAuth: "494611TYtmcxLLqvnc699323a0P1",
        identifier: identifier,
        containerId: "otp-container",
        success: function (data) {
          submitForm(identifier); // This calls the actual submission logic
        },
        failure: function (error) {
          alert("OTP Verification failed. Please try again.");
        },
      };

      // Direct initialization (script is now deferred in index.html)
      if (window.initSendOTP) {
        window.initSendOTP(configuration);
      } else {
        console.error("OTP Script not loaded yet!");
        alert("Please wait a moment for the page to fully load.");
      }
    };

    // Reusable Form Submission Function
    const submitForm = (identifier) => {
      const popupForm = document.getElementById("popup-form");
      if (!popupForm) return;

      const submitBtn = popupForm.querySelector("button");
      const originalText = submitBtn.innerText;

      const nameInput = document.getElementById("name");
      const phoneInput = document.getElementById("phone");

      submitBtn.disabled = true;
      leadModal.hide();
      //loadOtpWidget(identifier);

      submitBtn.innerText = "Sending...";

      // POST to local Flask API
      const payload = {
        domain: window.location.hostname,
        name: nameInput.value,
        phone: phoneInput.value,
        extra_data: {},
      };

      fetch(`${API_BASE}/api/lead`, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: {
          "Content-type": "application/json; charset=UTF-8",
        },
      })
        .then((response) => response.json())
        .then((json) => {
          console.log("Success:", json);
          if (json.status === "saved") {
            // Mark as submitted to stop nagging and reveal plans
            localStorage.setItem("formSubmitted", "true");
            window.location.href = "thank-you.html";
          } else {
            throw new Error("Unexpected response status");
          }
        })
        .catch((err) => {
          console.error("Error:", err);
          alert("Something went wrong. Please try again.");
        })
        .finally(() => {
          submitBtn.disabled = false;
          submitBtn.innerText = originalText;
        });
    };

    // Form Submission Listener
    const popupForm = document.getElementById("popup-form");
    if (popupForm) {
      popupForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const phoneInput = document.getElementById("phone");
        const identifier = "91" + phoneInput.value.trim();

        if (!identifier || identifier.length < 10) {
          alert("Please enter a valid phone number.");
          return;
        }

        leadModal.hide(); // Close Bootstrap modal completely
        loadOtpWidget(identifier);
      });
    }
  }

  // Scroll effect for Navbar
  window.addEventListener("scroll", () => {
    const nav = document.querySelector(".navbar");
    if (window.scrollY > 50) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }
  });

  // --- Animation Logic ---
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, observerOptions);

  document.querySelectorAll(".animate-on-scroll").forEach((el) => {
    observer.observe(el);
  });

  // --- Initialize Swiper for Gallery (Deferred) ---
  const initSwiper = () => {
    if (typeof Swiper !== "undefined") {
      const gallerySwiper = new Swiper(".gallery-swiper", {
        loop: true,
        autoplay: {
          delay: 3000,
          disableOnInteraction: false,
        },
        pagination: {
          el: ".swiper-pagination",
          clickable: true,
        },
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev",
        },
        effect: "fade",
        fadeEffect: {
          crossFade: true,
        },
        speed: 800,
      });
    }
  };

  if ("requestIdleCallback" in window) {
    requestIdleCallback(() => initSwiper());
  } else {
    setTimeout(() => initSwiper(), 500);
  }
});
