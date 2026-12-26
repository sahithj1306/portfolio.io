/* ==========================================================================
   Sahith Jangiti Portfolio — Interactive Behavior
   ========================================================================== */

(function () {
  "use strict";

  // 1. Dynamic Year
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Theme Toggle (persisted)
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("portfolio-theme", next);
    });
  }

  // 3. Mobile Menu
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 4. Interactive Architecture Explorer
  const archLayers = {
    ingest: {
      title: "01 · Incremental Ingestion, CDC & Partner APIs",
      desc: "Reliable, idempotent ingestion across operational databases, credit bureaus, and 80+ lender partner feeds — engineered for zero duplicate loads and clean reruns.",
      bullets: [
        "MySQL & Databricks-to-ClickHouse incremental CDC using table-level watermarks, MERGE INTO, and SCD Type 2.",
        "AES decryption and schema validation for Experian bureau datasets before landing in Bronze.",
        "Gmail-triggered nightly deduplication calling lender APIs, updating dedup flags, and notifying stakeholders."
      ],
      stack: ["Python", "MySQL", "Experian Bureau", "REST APIs", "SFTP", "AES Decryption", "Apache Airflow"]
    },
    lakehouse: {
      title: "02 · Databricks Medallion Lakehouse (Bronze → Silver → Gold)",
      desc: "Production PySpark & Delta Lake pipelines orchestrated via Databricks Workflows and deployed cleanly with Databricks Asset Bundles + GitLab CI/CD.",
      bullets: [
        "Rebuilt manual bureau scrubbing into a 25-task Databricks workflow: 3 days → 3 hours (~24× speedup).",
        "Right-sized job clusters and tuned Spark/Delta tables (partitioning, Z-ORDER, OPTIMIZE) to cut spend 6×.",
        "Own ~30 production workflows (12 daily) with YAML-driven lender mappings and automated DQ checks."
      ],
      stack: ["Databricks Workflows", "PySpark", "Delta Lake", "Delta Live Tables", "Unity Catalog", "XGBoost", "Asset Bundles", "GitLab CI/CD"]
    },
    warehouse: {
      title: "03 · ClickHouse Star-Schema Warehouse & Self-Serve BI",
      desc: "Sub-second analytical serving layer built on dimensional modeling so product, risk, and business analysts get trustworthy metrics without engineering bottlenecks.",
      bullets: [
        "Designed star-schema fact & dimension tables for lending-funnel and telemetry analytics in ClickHouse.",
        "Maintained schema registries and DBML documentation for transparent data lineage.",
        "Shipped a FastAPI portal for analysts to configure new lenders + cross-checked Superset dashboards."
      ],
      stack: ["ClickHouse", "Star Schema", "SCD Type 2", "DBML", "Apache Superset", "FastAPI", "SQL Optimization"]
    },
    agents: {
      title: "04 · Governed MCP Servers & Human-in-the-Loop AI Agents",
      desc: "Bringing LLMs safely into enterprise data operations with strict RBAC, read-only query guardrails, PII redaction, and explicit human approval before any state change.",
      bullets: [
        "Built 6 MCP servers connecting agents to Databricks, ClickHouse, Superset, and GCS.",
        "Central PII masking proxy redacts PAN, Aadhaar, and sensitive fields before payloads reach any LLM.",
        "LangGraph Google Chat bot diagnoses Databricks job failures, drafts fixes, and repairs runs after human sign-off."
      ],
      stack: ["LangGraph", "LangChain", "FastMCP", "RBAC", "PII Masking Proxy", "Databricks Genie", "Human-in-the-Loop"]
    }
  };

  const archDetail = document.getElementById("archDetail");
  const archNodes = document.querySelectorAll(".arch-node");

  function renderArch(key) {
    const data = archLayers[key];
    if (!data || !archDetail) return;
    archDetail.innerHTML = `
      <div>
        <h3>${data.title}</h3>
        <p>${data.desc}</p>
        <ul class="arch-bullets">
          ${data.bullets.map((b) => `<li>${b}</li>`).join("")}
        </ul>
      </div>
      <div class="arch-stack-box">
        <div class="arch-stack-title">Core Stack in Layer</div>
        <div class="pill-wrap">
          ${data.stack.map((s) => `<span>${s}</span>`).join("")}
        </div>
      </div>
    `;
  }

  archNodes.forEach((node) => {
    node.addEventListener("click", () => {
      archNodes.forEach((n) => {
        n.classList.remove("active");
        n.setAttribute("aria-selected", "false");
      });
      node.classList.add("active");
      node.setAttribute("aria-selected", "true");
      renderArch(node.dataset.layer);
    });
  });

  renderArch("ingest");

  // 5. Project Filter Tabs
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll("#projects .project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const cats = (card.dataset.category || "").split(" ");
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // 6. Scroll Reveal & Counter Animation
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || "";
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 900;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(eased * target)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            entry.target.querySelectorAll(".counter").forEach(animateCounter);
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => revealObs.observe(el));
  } else {
    reveals.forEach((el) => {
      el.classList.add("visible");
      el.querySelectorAll(".counter").forEach(animateCounter);
    });
  }

  // 7. Scroll-Spy for Active Navbar Link
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-link");

  if ("IntersectionObserver" in window) {
    const spyObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navItems.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );
    sections.forEach((s) => spyObs.observe(s));
  }

  // 8. Copy Email + Toast
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.email || "sahithj1306@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied ${email} to clipboard`);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  });
})();
