
(() => {
  "use strict";

  const API_URL = "https://helplink-backend.onrender.com";

  const dashboardPages = {
    help_seeker: "help-seeker-dashboard.html",
    volunteer: "volunteer-dashboard.html",
    contributor: "contributor-dashboard.html",
    organization: "organization-dashboard.html",
    admin: "admin-dashboard.html"
  };

  const token = sessionStorage.getItem("helplinkToken");

  let user = null;

  try {
    user = JSON.parse(sessionStorage.getItem("helplinkUser") || "null");
  } catch {
    user = null;
  }

  function addStyles() {
    const style = document.createElement("style");

    style.textContent = `
      .hl-account {
        display:flex;
        align-items:center;
        gap:10px;
        flex-wrap:wrap;
      }

      .hl-account-name {
        font-size:13px;
        font-weight:700;
        color:#0f172a;
      }

      .hl-search {
        display:flex;
        align-items:center;
        gap:8px;
        max-width:350px;
        width:100%;
        margin:12px auto;
      }

      .hl-search input {
        flex:1;
        min-width:0;
        padding:12px 15px;
        border:1px solid #dbe3ef;
        border-radius:9px;
        font:inherit;
      }

      .hl-search button {
        border:0;
        border-radius:9px;
        padding:12px 17px;
        background:#2563eb;
        color:white;
        cursor:pointer;
      }

      .hl-market {
        background:#f8fafc;
        padding:65px 0;
      }

      .hl-market-grid {
        display:grid;
        grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
        gap:22px;
        margin-top:25px;
      }

      .hl-donation-card {
        background:white;
        border:1px solid #e2e8f0;
        border-radius:14px;
        overflow:hidden;
        box-shadow:0 5px 18px rgba(15,23,42,.05);
      }

      .hl-donation-card img {
        width:100%;
        height:180px;
        object-fit:cover;
        background:#e2e8f0;
      }

      .hl-donation-info {
        padding:17px;
      }

      .hl-donation-info h3 {
        margin:0 0 9px;
        color:#0f172a;
      }

      .hl-donation-info p {
        font-size:13px;
        color:#64748b;
        margin:7px 0;
      }

      .hl-donation-info a {
        display:inline-block;
        margin-top:12px;
        color:#2563eb;
        font-weight:700;
        text-decoration:none;
      }

      .hl-status {
        color:#059669;
        font-size:12px;
        font-weight:700;
      }

      .hl-empty {
        padding:25px;
        background:white;
        border-radius:12px;
        color:#64748b;
      }

      @media(max-width:700px) {
        .hl-search {
          max-width:100%;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function updateAccountArea() {
    const actions = document.querySelector(".nav-actions");
    if (!actions) return;

    if (!token || !user) return;

    const dashboard = dashboardPages[user.role];

    actions.querySelectorAll('a[href="login.html"], a[href="signup.html"]')
      .forEach(element => element.remove());

    const account = document.createElement("div");
    account.className = "hl-account";

    const name = document.createElement("span");
    name.className = "hl-account-name";
    name.textContent = "Hi, " + (user.name || "Member");

    account.appendChild(name);

    if (dashboard) {
      const profile = document.createElement("a");
      profile.className = "btn btn-primary";
      profile.href = dashboard;
      profile.textContent = "My Dashboard";
      account.appendChild(profile);
    }

    const logout = document.createElement("button");
    logout.className = "btn btn-outline";
    logout.type = "button";
    logout.textContent = "Logout";

    logout.addEventListener("click", () => {
      sessionStorage.removeItem("helplinkToken");
      sessionStorage.removeItem("helplinkUser");
      window.location.reload();
    });

    account.appendChild(logout);
    actions.prepend(account);
  }

  function addSearch() {
    const nav = document.querySelector("header .nav");

    if (!nav || document.getElementById("hlSearchForm")) return;

    const form = document.createElement("form");
    form.className = "hl-search";
    form.id = "hlSearchForm";

    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = "Search donations...";
    input.setAttribute("aria-label", "Search donations");

    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "Search";

    form.append(input, button);

    form.addEventListener("submit", event => {
      event.preventDefault();

      const query = input.value.trim();

      if (!query) return;

      window.location.href =
        "marketplace.html?q=" + encodeURIComponent(query);
    });

    nav.insertAdjacentElement("afterend", form);
  }

  function createMarketplaceSection() {
    if (document.getElementById("hlMarketplace")) return;

    const section = document.createElement("section");
    section.className = "hl-market";
    section.id = "hlMarketplace";

    const container = document.createElement("div");
    container.className = "container";

    const heading = document.createElement("div");
    heading.className = "section-head";

    const kicker = document.createElement("div");
    kicker.className = "kicker";
    kicker.textContent = "COMMUNITY DONATIONS";

    const title = document.createElement("h2");
    title.textContent = "Discover Free Donations";

    const description = document.createElement("p");
    description.textContent =
      "Browse approved items shared by our community.";

    heading.append(kicker, title, description);

    const grid = document.createElement("div");
    grid.className = "hl-market-grid";
    grid.id = "hlDonationGrid";

    container.append(heading, grid);
    section.appendChild(container);

    const howSection = document.getElementById("how");

    if (howSection) {
      howSection.insertAdjacentElement("beforebegin", section);
    } else {
      document.body.appendChild(section);
    }
  }

  function showMessage(message) {
    const grid = document.getElementById("hlDonationGrid");

    if (!grid) return;

    const empty = document.createElement("div");
    empty.className = "hl-empty";
    empty.textContent = message;

    grid.replaceChildren(empty);
  }

  function createDonationCard(donation) {
    const card = document.createElement("article");
    card.className = "hl-donation-card";

    if (donation.photoUrl &&
        typeof donation.photoUrl === "string" &&
        donation.photoUrl.startsWith("https://")) {

      const image = document.createElement("img");
      image.src = donation.photoUrl;
      image.alt = donation.itemName || "Donation item";
      image.loading = "lazy";
      image.onerror = () => image.remove();

      card.appendChild(image);
    }

    const info = document.createElement("div");
    info.className = "hl-donation-info";

    const name = document.createElement("h3");
    name.textContent = donation.itemName || "Community Donation";

    const category = document.createElement("p");
    category.textContent =
      "Category: " + (donation.category || "Other");

    const quantity = document.createElement("p");
    quantity.textContent =
      "Quantity: " + (donation.quantity ?? "Not specified");

    const location = document.createElement("p");
    const place = donation.location || {};

    location.textContent = [
      place.city,
      place.district,
      place.state
    ].filter(Boolean).join(", ") || "Location not specified";

    const status = document.createElement("span");
    status.className = "hl-status";
    status.textContent = "● Available · Free";

    const link = document.createElement("a");
    link.href = token
      ? "login.html"
      : "login.html";
    link.textContent = "Login to request →";

    info.append(name, category, quantity, location, status, link);
    card.appendChild(info);

    return card;
  }

  async function loadDonations() {
    const grid = document.getElementById("hlDonationGrid");

    if (!grid) return;

    showMessage("Loading approved donations...");

    try {
      const response = await fetch(
        API_URL + "/api/donations/public"
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Unable to load donations.");
      }

      if (!Array.isArray(result.donations) ||
          result.donations.length === 0) {
        showMessage(
          "No approved donations are available right now. Please check again later."
        );
        return;
      }

      grid.replaceChildren();

      result.donations.forEach(donation => {
        grid.appendChild(createDonationCard(donation));
      });

    } catch (error) {
      showMessage(
        "Unable to load donations. Please try again later."
      );
    }
  }

  function connectProtectedButtons() {
    document.querySelectorAll(
      'a[href="post-donation.html"]'
    ).forEach(link => {
      link.addEventListener("click", event => {
        if (!token || !user) {
          event.preventDefault();
          window.location.href = "login.html";
        }
      });
    });
  }

  async function verifySession() {
    if (!token || !user) return;

    try {
      const response = await fetch(
        API_URL + "/api/user/profile",
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        sessionStorage.removeItem("helplinkToken");
        sessionStorage.removeItem("helplinkUser");
        window.location.reload();
        return;
      }

      user = result.user;
      sessionStorage.setItem(
        "helplinkUser",
        JSON.stringify(user)
      );

      updateAccountArea();

    } catch {
      console.warn("Could not verify HELPLINK session.");
    }
  }

  function start() {
    addStyles();
    updateAccountArea();
    addSearch();
    createMarketplaceSection();
    loadDonations();
    connectProtectedButtons();
    verifySession();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
