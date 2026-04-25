const DEMO_KEY = "mdb_demo_registration";

const PLANS = {
  yearly200: { id: "yearly200", name: "Yearly Membership", amount: 200, renewal: "Renews every year" },
  yearly1000: { id: "yearly1000", name: "Yearly Membership", amount: 1000, renewal: "Renews every year" },
  lifetime: { id: "lifetime", name: "Lifetime Membership", amount: 10000, renewal: "One-time payment" },
};

const KAAVU_LOCATIONS = {
  "Muchilottu Kavu - Taliparamba": "Taliparamba, Kannur",
  "Muchilottu Kavu - Payyanur": "Payyanur, Kannur",
  "Muchilottu Kavu - Azhikode": "Azhikode, Kannur",
  "Muchilottu Kavu - Pappinisseri": "Pappinisseri, Kannur",
};

const KAAVU_REGIONS = {
  "Muchilottu Kavu - Taliparamba": "Kannur North",
  "Muchilottu Kavu - Payyanur": "Kannur Central",
  "Muchilottu Kavu - Azhikode": "Kannur South",
  "Muchilottu Kavu - Pappinisseri": "Kannur Coastal",
};

const DEFAULT_EVENTS = [
  {
    kaavu: "Muchilottu Kavu - Taliparamba",
    update: "Theyyam rehearsal schedule published",
    date: "May 12",
  },
  {
    kaavu: "Muchilottu Kavu - Payyanur",
    update: "Volunteer call for festival arrangement",
    date: "May 18",
  },
  {
    kaavu: "Muchilottu Kavu - Azhikode",
    update: "Event date revised and announcement sent",
    date: "May 24",
  },
];

const DEFAULT_CONTRIBUTIONS = [
  {
    id: "CNT-10231",
    date: "2026-04-10",
    kaavu: "Muchilottu Kavu - Taliparamba",
    description: "Festival support contribution",
    amount: 1000,
    status: "Successful",
  },
  {
    id: "CNT-10174",
    date: "2026-03-02",
    kaavu: "Muchilottu Kavu - Taliparamba",
    description: "Monthly kaavu maintenance support",
    amount: 500,
    status: "Successful",
  },
];

function getData() {
  try {
    return JSON.parse(localStorage.getItem(DEMO_KEY) || "{}");
  } catch (_e) {
    return {};
  }
}

function setData(newData) {
  const data = { ...getData(), ...newData };
  localStorage.setItem(DEMO_KEY, JSON.stringify(data));
}

function getContributions() {
  const data = getData();
  if (!Array.isArray(data.contributions)) {
    setData({ contributions: DEFAULT_CONTRIBUTIONS });
    return [...DEFAULT_CONTRIBUTIONS];
  }
  return data.contributions;
}

function getEvents() {
  const data = getData();
  if (!Array.isArray(data.events)) {
    setData({ events: DEFAULT_EVENTS });
    return [...DEFAULT_EVENTS];
  }
  return data.events;
}

function formatMoney(amount) {
  return new Intl.NumberFormat("en-IN").format(amount);
}

function getInitials(name) {
  const cleaned = (name || "").trim();
  if (!cleaned) return "MB";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getMemberId(data) {
  if (data.memberId) return data.memberId;
  const stamp = new Date().getFullYear();
  const randomPart = Math.floor(10000 + Math.random() * 89999);
  const memberId = `MDB-${stamp}-${randomPart}`;
  setData({ memberId });
  return memberId;
}

function initPlanPage() {
  const cards = document.querySelectorAll("[data-plan]");
  const continueBtn = document.getElementById("continue-plan");
  const selectedText = document.getElementById("selected-plan-text");
  const error = document.getElementById("plan-error");
  if (!cards.length || !continueBtn) return;

  const existing = getData().planId;
  if (existing && PLANS[existing]) {
    cards.forEach((card) => {
      if (card.dataset.plan === existing) {
        card.classList.add("selected");
        selectedText.innerHTML = `<strong>Selected:</strong> ${PLANS[existing].name} - INR ${formatMoney(PLANS[existing].amount)}`;
      }
    });
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      cards.forEach((c) => c.classList.remove("selected"));
      card.classList.add("selected");
      const planId = card.dataset.plan;
      setData({ planId });
      selectedText.innerHTML = `<strong>Selected:</strong> ${PLANS[planId].name} - INR ${formatMoney(PLANS[planId].amount)}`;
      error.textContent = "";
    });
  });

  continueBtn.addEventListener("click", (e) => {
    const current = getData().planId;
    if (!current) {
      e.preventDefault();
      error.textContent = "Please select a membership plan to continue.";
    }
  });
}

function initDetailsPage() {
  const form = document.getElementById("registration-form");
  if (!form) return;

  const data = getData();
  const plan = PLANS[data.planId];
  document.getElementById("details-plan").textContent = plan
    ? `${plan.name} - INR ${formatMoney(plan.amount)}`
    : "Not selected";

  ["fullName", "phone", "email", "address", "kaavu", "password"].forEach((field) => {
    if (data[field]) {
      const el = document.getElementById(field);
      if (el) el.value = data[field];
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const address = document.getElementById("address").value.trim();
    const kaavu = document.getElementById("kaavu").value;
    const error = document.getElementById("details-error");

    if (!data.planId || !PLANS[data.planId]) {
      error.textContent = "Please select membership plan before filling details.";
      return;
    }
    if (!fullName || !phone || !email || !address || !kaavu) {
      error.textContent = "Please fill all required fields.";
      return;
    }
    if (phone.length < 10) {
      error.textContent = "Please enter a valid phone number.";
      return;
    }
    if (!password || password.length < 6) {
      error.textContent = "Password must be at least 6 characters.";
      return;
    }
    if (password !== confirmPassword) {
      error.textContent = "Password and confirm password do not match.";
      return;
    }

    setData({ fullName, phone, email, password, address, kaavu });
    window.location.href = "membership-payment.html";
  });
}

function initPaymentPage() {
  const submitBtn = document.getElementById("submit-payment");
  if (!submitBtn) return;

  const data = getData();
  const plan = PLANS[data.planId];
  document.getElementById("pay-plan").textContent = plan
    ? `${plan.name} - INR ${formatMoney(plan.amount)}`
    : "Not selected";
  document.getElementById("pay-member").textContent = data.fullName || "-";
  document.getElementById("pay-kaavu").textContent = data.kaavu || "-";
  document.getElementById("pay-total").textContent = plan ? `INR ${formatMoney(plan.amount)}` : "-";

  submitBtn.addEventListener("click", (e) => {
    if (!plan || !data.fullName || !data.kaavu) {
      e.preventDefault();
      document.getElementById("payment-error").textContent =
        "Missing registration details. Please complete previous steps.";
      return;
    }
    setData({ paymentStatus: "successful", approvalStatus: "pending" });
  });
}

function initApprovalPage() {
  const data = getData();
  const plan = PLANS[data.planId];
  const nameEl = document.getElementById("app-name");
  if (!nameEl) return;

  nameEl.textContent = data.fullName || "Member";
  document.getElementById("app-plan").textContent = plan
    ? `${plan.name} - INR ${formatMoney(plan.amount)}`
    : "-";
  document.getElementById("app-kaavu").textContent = data.kaavu || "-";

  const approveBtn = document.getElementById("approve-member");
  if (!approveBtn) return;
  approveBtn.addEventListener("click", () => {
    setData({ approvalStatus: "approved", approvalDate: new Date().toISOString().slice(0, 10) });
  });
}

function initPendingPage() {
  const pendingStatus = document.getElementById("pending-current-status");
  if (!pendingStatus) return;
  const data = getData();
  if (data.approvalStatus === "approved") {
    pendingStatus.textContent = "Status: Approved - You can now login";
    pendingStatus.className = "status approved";
    return;
  }
  pendingStatus.textContent = "Status: Pending Committee Approval";
  pendingStatus.className = "status pending";
}

function initMemberDashboard() {
  const nameNode = document.getElementById("member-name");
  if (!nameNode) return;
  const data = getData();
  const plan = PLANS[data.planId];
  const selectedKaavu = data.kaavu || "Muchilottu Kavu - Taliparamba";

  nameNode.textContent = data.fullName || "Member";
  document.getElementById("member-kaavu").textContent =
    `Kaavu: ${selectedKaavu}`;
  const kaavuNameNode = document.getElementById("kaavu-name");
  if (kaavuNameNode) {
    kaavuNameNode.textContent = selectedKaavu;
  }
  const kaavuNameAboutNode = document.getElementById("kaavu-name-about");
  if (kaavuNameAboutNode) {
    kaavuNameAboutNode.textContent = selectedKaavu;
  }
  const kaavuLocationNode = document.getElementById("kaavu-location");
  if (kaavuLocationNode) {
    kaavuLocationNode.textContent = KAAVU_LOCATIONS[selectedKaavu] || "Kannur";
  }
  document.getElementById("member-plan").textContent = plan
    ? `${plan.name} - INR ${formatMoney(plan.amount)}`
    : "Yearly Membership";
}

function initKaavuListPage() {
  const listRoot = document.getElementById("kaavu-list-grid");
  if (!listRoot) return;
  const data = getData();
  const selected = data.kaavu || "Muchilottu Kavu - Taliparamba";
  const names = Object.keys(KAAVU_LOCATIONS);
  listRoot.innerHTML = "";

  names.forEach((name) => {
    const card = document.createElement("article");
    card.className = "card kaavu-dir-card";
    card.innerHTML = `
      <h3>${name}</h3>
      <p>${KAAVU_REGIONS[name] || "Kannur Region"}</p>
      <span class="badge">${name === selected ? "Your Selected Kaavu" : "MDB Network Kaavu"}</span>
      <div class="card-actions">
        <a class="btn btn-primary" href="kaavu-detail.html?kaavu=${encodeURIComponent(name)}">View Details</a>
      </div>
    `;
    listRoot.appendChild(card);
  });
}

function initKaavuDetailPage() {
  const titleNode = document.getElementById("kaavu-detail-name");
  if (!titleNode) return;
  const params = new URLSearchParams(window.location.search);
  const selectedFromUrl = params.get("kaavu");
  const data = getData();
  const kaavu = selectedFromUrl || data.kaavu || "Muchilottu Kavu - Taliparamba";

  titleNode.textContent = kaavu;
  const regionNode = document.getElementById("kaavu-detail-region");
  const locationNode = document.getElementById("kaavu-detail-location");
  const aboutNameNode = document.getElementById("kaavu-detail-about-name");

  if (regionNode) regionNode.textContent = KAAVU_REGIONS[kaavu] || "Kannur Region";
  if (locationNode) locationNode.textContent = KAAVU_LOCATIONS[kaavu] || "Kannur";
  if (aboutNameNode) aboutNameNode.textContent = kaavu;
}

function initEventsPage() {
  const body = document.getElementById("events-body");
  const titleNode = document.getElementById("events-title");
  if (!body) return;
  const data = getData();
  const selectedKaavu = data.kaavu || "Muchilottu Kavu - Taliparamba";
  if (titleNode) titleNode.textContent = `Events Feed - ${selectedKaavu}`;

  const events = getEvents();
  body.innerHTML = "";
  events.forEach((item) => {
    const row = document.createElement("tr");
    const highlight = item.kaavu === selectedKaavu ? '<span class="status approved">Your Kaavu</span>' : "";
    row.innerHTML = `
      <td>${item.kaavu}</td>
      <td>${item.update} ${highlight}</td>
      <td>${item.date}</td>
    `;
    body.appendChild(row);
  });
}

function initProfilePage() {
  const nameNode = document.getElementById("profile-name");
  if (!nameNode) return;
  const data = getData();
  const plan = PLANS[data.planId];
  const memberName = data.fullName || "MDB Member";
  const kaavu = data.kaavu || "Muchilottu Kavu - Taliparamba";
  const memberId = getMemberId(data);
  const approvalDate = data.approvalDate || "2026-04-25";

  nameNode.textContent = memberName;
  document.getElementById("profile-avatar").textContent = getInitials(memberName);
  document.getElementById("profile-member-id").textContent = memberId;
  document.getElementById("profile-plan").textContent = plan ? `${plan.name} - INR ${formatMoney(plan.amount)}` : "Yearly Membership";
  document.getElementById("profile-kaavu").textContent = kaavu;
  document.getElementById("profile-approval-date").textContent = approvalDate;

  document.getElementById("profile-basic-name").textContent = memberName;
  document.getElementById("profile-basic-email").textContent = data.email || "-";
  document.getElementById("profile-basic-phone").textContent = data.phone || "-";
  document.getElementById("profile-basic-address").textContent = data.address || "-";
  document.getElementById("profile-membership-plan").textContent = plan ? `${plan.name} - INR ${formatMoney(plan.amount)}` : "Yearly Membership";
  document.getElementById("profile-membership-kaavu").textContent = kaavu;
}

document.addEventListener("DOMContentLoaded", () => {
  initPlanPage();
  initDetailsPage();
  initPaymentPage();
  initApprovalPage();
  initPendingPage();
  initMemberDashboard();
  initKaavuListPage();
  initKaavuDetailPage();
  initEventsPage();
  initProfilePage();
  initAdminDashboard();
  initLoginPage();
  initContributionPage();
  initContributionPaymentPage();
});

function initLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) return;

  const identifier = document.getElementById("login-identifier");
  const password = document.getElementById("login-password");
  const error = document.getElementById("login-error");
  const submit = document.getElementById("login-submit");
  const forgot = document.getElementById("forgot-password");

  forgot.addEventListener("click", () => {
    error.textContent = "Password reset link has been sent to your registered contact.";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    error.textContent = "";

    const loginId = identifier.value.trim().toLowerCase();
    const pass = password.value.trim();
    const data = getData();

    if (!loginId || !pass) {
      error.textContent = "Please enter login credentials.";
      return;
    }

    submit.textContent = "Signing in...";
    submit.disabled = true;

    setTimeout(() => {
      const isAdmin = loginId === "admin" || loginId.includes("admin");
      const isMemberAlias = loginId === "member" || loginId === "user";
      const isRegisteredMember =
        loginId === (data.email || "").toLowerCase() ||
        loginId === (data.phone || "").replace(/\s+/g, "");

      if (isAdmin) {
        const parsedName = identifier.value.trim();
        const cleanName =
          parsedName.toLowerCase() === "admin" ? "Admin" : parsedName;
        setData({ adminLoginName: cleanName || "Admin" });
        window.location.href = "admin-dashboard.html";
        return;
      }

      if (isMemberAlias || isRegisteredMember) {
        if (isRegisteredMember && data.password && pass !== data.password) {
          submit.textContent = "Login";
          submit.disabled = false;
          error.textContent = "Incorrect password. Please try again.";
          return;
        }
        if (data.approvalStatus !== "approved") {
          submit.textContent = "Login";
          submit.disabled = false;
          error.textContent = "Your membership is under committee review.";
          return;
        }
        window.location.href = "member-dashboard.html";
        return;
      }

      submit.textContent = "Login";
      submit.disabled = false;
      error.textContent = "Invalid credentials. Please check and try again.";
    }, 700);
  });
}

function initAdminDashboard() {
  const adminNameNode = document.getElementById("admin-name");
  if (!adminNameNode) return;
  const data = getData();
  adminNameNode.textContent = data.adminLoginName || "Admin";
}

function buildReceiptText(item, memberName) {
  return [
    "MDB Contribution Receipt",
    "------------------------",
    `Reference ID: ${item.id}`,
    `Date: ${item.date}`,
    `Member: ${memberName || "Member"}`,
    `Kaavu: ${item.kaavu}`,
    `Description: ${item.description}`,
    `Amount: INR ${formatMoney(item.amount)}`,
    `Status: ${item.status}`,
  ].join("\n");
}

function downloadReceipt(item) {
  const data = getData();
  const text = buildReceiptText(item, data.fullName);
  const blob = new Blob([text], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `receipt-${item.id}.txt`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function initContributionPage() {
  const form = document.getElementById("contribution-form");
  const tbody = document.getElementById("contribution-history-body");
  if (!form || !tbody) return;

  const data = getData();
  const kaavuSelect = document.getElementById("contribution-kaavu");
  if (data.kaavu) kaavuSelect.value = data.kaavu;

  const contributions = getContributions();
  tbody.innerHTML = "";
  contributions.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.date}</td>
      <td>${item.kaavu}</td>
      <td>${item.description}</td>
      <td>INR ${formatMoney(item.amount)}</td>
      <td>${item.id}</td>
      <td><span class="status approved">${item.status}</span></td>
      <td><button class="btn btn-ghost" type="button" data-receipt-id="${item.id}">Download Receipt</button></td>
    `;
    tbody.appendChild(row);
  });

  tbody.querySelectorAll("[data-receipt-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = contributions.find((c) => c.id === btn.dataset.receiptId);
      if (item) downloadReceipt(item);
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const amount = Number(document.getElementById("contribution-amount").value);
    const kaavu = document.getElementById("contribution-kaavu").value;
    const description = document.getElementById("contribution-description").value.trim();
    const error = document.getElementById("contribution-error");

    if (!amount || amount <= 0 || !kaavu || !description) {
      error.textContent = "Please fill amount, kaavu, and contribution description.";
      return;
    }
    error.textContent = "";
    setData({
      pendingContribution: {
        amount,
        kaavu,
        description,
      },
    });
    window.location.href = "contribution-payment.html";
  });
}

function initContributionPaymentPage() {
  const confirmBtn = document.getElementById("confirm-contribution-payment");
  if (!confirmBtn) return;

  const data = getData();
  const pending = data.pendingContribution;
  const error = document.getElementById("contribution-payment-error");

  if (!pending) {
    error.textContent = "No pending contribution found. Please add contribution details first.";
    confirmBtn.style.pointerEvents = "none";
    confirmBtn.style.opacity = "0.6";
    return;
  }

  document.getElementById("pay-contribution-kaavu").textContent = pending.kaavu;
  document.getElementById("pay-contribution-amount").textContent = `INR ${formatMoney(pending.amount)}`;
  document.getElementById("pay-contribution-description").textContent = pending.description;

  confirmBtn.addEventListener("click", () => {
    const contributions = getContributions();
    const refNo = `CNT-${Math.floor(10000 + Math.random() * 89999)}`;
    const today = new Date().toISOString().slice(0, 10);
    const newItem = {
      id: refNo,
      date: today,
      kaavu: pending.kaavu,
      description: pending.description,
      amount: pending.amount,
      status: "Successful",
    };
    setData({
      contributions: [newItem, ...contributions],
      pendingContribution: null,
    });
  });
}
