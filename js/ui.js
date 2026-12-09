/**
 * ui.js
 * Handles all DOM manipulation, rendering of stats, charts, table rows,
 * pagination, modals, validation feedback, and toast notifications.
 */
(function (global) {
  "use strict";

  var DEFAULT_AVATAR = global.EMSStorage.DEFAULT_AVATAR;

  var VIEW_META = {
    dashboard: {
      title: "Executive Dashboard",
      subtitle: "Monitor workforce metrics, department distribution, and employee records."
    },
    employees: {
      title: "Employee Directory",
      subtitle: "Search, filter, sort, and manage all employee records."
    },
    departments: {
      title: "Departments Overview",
      subtitle: "Review team headcount and compensation across business units."
    }
  };

  var lastFocusedElement = null;

  /**
   * Formats a numeric salary as USD currency.
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(Number(amount) || 0);
  }

  /**
   * Formats YYYY-MM-DD into a human-friendly date string.
   * @param {string} dateStr
   * @returns {string}
   */
  function formatDate(dateStr) {
    if (!dateStr) {
      return "N/A";
    }
    var parts = dateStr.split("-");
    if (parts.length !== 3) {
      return dateStr;
    }
    var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    if (Number.isNaN(date.getTime())) {
      return dateStr;
    }
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    }).format(date);
  }

  /**
   * Creates an avatar <img> with automatic fallback to the default avatar on error.
   * @param {string} src
   * @param {string} alt
   * @param {string} className
   * @returns {HTMLImageElement}
   */
  function createAvatarImage(src, alt, className) {
    var img = document.createElement("img");
    img.className = className;
    img.alt = alt;
    img.src = src || DEFAULT_AVATAR;
    img.addEventListener("error", function () {
      if (img.getAttribute("src") !== DEFAULT_AVATAR) {
        img.src = DEFAULT_AVATAR;
      }
    });
    return img;
  }

  /**
   * Creates an inline SVG icon element safely.
   * @param {string} type
   * @returns {SVGSVGElement}
   */
  function createActionIcon(type) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "15");
    svg.setAttribute("height", "15");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    if (type === "view") {
      var p1 = document.createElementNS(ns, "path");
      p1.setAttribute("d", "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z");
      var c1 = document.createElementNS(ns, "circle");
      c1.setAttribute("cx", "12");
      c1.setAttribute("cy", "12");
      c1.setAttribute("r", "3");
      svg.appendChild(p1);
      svg.appendChild(c1);
    } else if (type === "edit") {
      var p2 = document.createElementNS(ns, "path");
      p2.setAttribute("d", "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7");
      var p3 = document.createElementNS(ns, "path");
      p3.setAttribute("d", "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z");
      svg.appendChild(p2);
      svg.appendChild(p3);
    } else {
      var poly = document.createElementNS(ns, "polyline");
      poly.setAttribute("points", "3 6 5 6 21 6");
      var p4 = document.createElementNS(ns, "path");
      p4.setAttribute("d", "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2");
      svg.appendChild(poly);
      svg.appendChild(p4);
    }

    return svg;
  }

  /**
   * Populates department <select> options for filter and employee form dropdowns.
   * @param {Array<string>} departments
   */
  function populateDepartmentSelects(departments) {
    var filterSelect = document.getElementById("departmentFilter");
    var formSelect = document.getElementById("departmentInput");

    if (filterSelect) {
      var currentFilter = filterSelect.value || "all";
      filterSelect.innerHTML = "";
      var allOption = document.createElement("option");
      allOption.value = "all";
      allOption.textContent = "All Departments";
      filterSelect.appendChild(allOption);

      departments.forEach(function (dept) {
        var opt = document.createElement("option");
        opt.value = dept;
        opt.textContent = dept;
        filterSelect.appendChild(opt);
      });
      filterSelect.value = currentFilter;
    }

    if (formSelect) {
      var currentVal = formSelect.value || "";
      formSelect.innerHTML = "";
      var placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "Select department...";
      formSelect.appendChild(placeholder);

      departments.forEach(function (dept) {
        var opt = document.createElement("option");
        opt.value = dept;
        opt.textContent = dept;
        formSelect.appendChild(opt);
      });
      formSelect.value = currentVal;
    }
  }

  /**
   * Renders the five KPI cards and sidebar badge count.
   * @param {Object} stats
   */
  function renderStats(stats) {
    document.getElementById("statTotalEmployees").textContent = String(stats.totalEmployees);
    document.getElementById("statActiveEmployees").textContent = String(stats.activeEmployees);
    document.getElementById("statInactiveEmployees").textContent = String(stats.inactiveEmployees);
    document.getElementById("statDepartments").textContent = String(stats.departmentCount);
    document.getElementById("statAvgSalary").textContent = formatCurrency(stats.averageSalary);

    document.getElementById("statActiveRate").textContent = stats.activeRate + "% of workforce";
    document.getElementById("statInactiveRate").textContent = stats.inactiveRate + "% on leave/inactive";
    document.getElementById("sidebarEmployeeCount").textContent = String(stats.totalEmployees);
    document.getElementById("chartTotalLabel").textContent =
      stats.totalEmployees + (stats.totalEmployees === 1 ? " employee" : " employees");
  }

  /**
   * Renders the pure CSS/JS department distribution horizontal bar chart.
   * @param {Array<Object>} breakdown
   */
  function renderDepartmentChart(breakdown) {
    var container = document.getElementById("departmentChart");
    container.innerHTML = "";

    if (!breakdown.length) {
      var emptyMsg = document.createElement("p");
      emptyMsg.className = "chart-empty";
      emptyMsg.textContent = "Add employees to view department distribution.";
      container.appendChild(emptyMsg);
      return;
    }

    var maxCount = breakdown.reduce(function (max, item) {
      return Math.max(max, item.count);
    }, 1);

    breakdown.forEach(function (item, idx) {
      var row = document.createElement("div");
      row.className = "chart-row";

      var header = document.createElement("div");
      header.className = "chart-row-header";

      var nameEl = document.createElement("span");
      nameEl.className = "chart-dept-name";
      nameEl.textContent = item.department;

      var statsEl = document.createElement("span");
      statsEl.className = "chart-dept-stats";
      statsEl.textContent =
        item.count +
        (item.count === 1 ? " employee" : " employees") +
        " (" +
        item.percentage +
        "%)";

      header.appendChild(nameEl);
      header.appendChild(statsEl);

      var track = document.createElement("div");
      track.className = "chart-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", item.department + " headcount share");
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(item.percentage));

      var fill = document.createElement("div");
      var variantIndex = idx % 5;
      fill.className = "chart-fill" + (variantIndex > 0 ? " chart-fill-variant-" + variantIndex : "");
      fill.style.width = Math.max(6, Math.round((item.count / maxCount) * 100)) + "%";

      track.appendChild(fill);
      row.appendChild(header);
      row.appendChild(track);
      container.appendChild(row);
    });
  }

  /**
   * Renders the clickable department summary cards in the Departments view.
   * @param {Array<Object>} breakdown
   * @param {Function} onSelectDepartment
   */
  function renderDepartmentsOverview(breakdown, onSelectDepartment) {
    var grid = document.getElementById("departmentsGrid");
    grid.innerHTML = "";

    if (!breakdown.length) {
      var empty = document.createElement("p");
      empty.className = "chart-empty";
      empty.textContent = "No active departments yet. Add an employee to create department metrics.";
      grid.appendChild(empty);
      return;
    }

    breakdown.forEach(function (item) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "dept-card";
      card.addEventListener("click", function () {
        onSelectDepartment(item.department);
      });

      var top = document.createElement("div");
      top.className = "dept-card-top";

      var title = document.createElement("span");
      title.className = "dept-card-title";
      title.textContent = item.department;

      var badge = document.createElement("span");
      badge.className = "chip";
      badge.textContent = item.count + (item.count === 1 ? " member" : " members");

      top.appendChild(title);
      top.appendChild(badge);

      var metrics = document.createElement("div");
      metrics.className = "dept-card-metrics";

      var activeMetric = document.createElement("div");
      var activeStrong = document.createElement("strong");
      activeStrong.textContent = String(item.activeCount);
      activeMetric.appendChild(activeStrong);
      activeMetric.appendChild(document.createTextNode("Active / " + item.inactiveCount + " Inactive"));

      var salaryMetric = document.createElement("div");
      var salaryStrong = document.createElement("strong");
      salaryStrong.textContent = formatCurrency(item.averageSalary);
      salaryMetric.appendChild(salaryStrong);
      salaryMetric.appendChild(document.createTextNode("Average Salary"));

      metrics.appendChild(activeMetric);
      metrics.appendChild(salaryMetric);

      card.appendChild(top);
      card.appendChild(metrics);
      grid.appendChild(card);
    });
  }

  /**
   * Renders the employee data table or appropriate empty state.
   * @param {Object} queryResult
   * @param {number} totalEmployees
   * @param {Object} handlers
   */
  function renderEmployeeTable(queryResult, totalEmployees, handlers) {
    var tbody = document.getElementById("employeeTableBody");
    var tableContainer = document.getElementById("tableContainer");
    var emptyState = document.getElementById("tableEmptyState");
    var paginationFooter = document.getElementById("paginationFooter");
    var emptyTitle = document.getElementById("emptyStateTitle");
    var emptyMessage = document.getElementById("emptyStateMessage");
    var emptyClearBtn = document.getElementById("emptyClearFiltersBtn");

    tbody.innerHTML = "";

    if (queryResult.items.length === 0) {
      tableContainer.hidden = true;
      paginationFooter.hidden = true;
      emptyState.hidden = false;

      if (totalEmployees === 0) {
        emptyTitle.textContent = "No employees registered yet";
        emptyMessage.textContent = "Add your first employee or reset to the sample demo directory to get started.";
        emptyClearBtn.hidden = true;
      } else {
        emptyTitle.textContent = "No matching employees found";
        emptyMessage.textContent = "Try adjusting your search query or clearing the active filters.";
        emptyClearBtn.hidden = false;
      }
      return;
    }

    emptyState.hidden = true;
    tableContainer.hidden = false;
    paginationFooter.hidden = false;

    queryResult.items.forEach(function (emp) {
      var tr = document.createElement("tr");

      // ID cell
      var idTd = document.createElement("td");
      var idBadge = document.createElement("span");
      idBadge.className = "emp-id-badge";
      idBadge.textContent = emp.id;
      idTd.appendChild(idBadge);
      tr.appendChild(idTd);

      // Name + avatar + phone cell
      var nameTd = document.createElement("td");
      var identity = document.createElement("div");
      identity.className = "emp-identity";

      var avatar = createAvatarImage(emp.profileImage, emp.fullName + " avatar", "emp-avatar");
      var nameMeta = document.createElement("div");

      var nameBtn = document.createElement("button");
      nameBtn.type = "button";
      nameBtn.className = "emp-name-btn";
      nameBtn.textContent = emp.fullName;
      nameBtn.addEventListener("click", function () {
        handlers.onView(emp.id);
      });

      var phoneSpan = document.createElement("span");
      phoneSpan.className = "emp-phone";
      phoneSpan.textContent = emp.phone;

      nameMeta.appendChild(nameBtn);
      nameMeta.appendChild(phoneSpan);
      identity.appendChild(avatar);
      identity.appendChild(nameMeta);
      nameTd.appendChild(identity);
      tr.appendChild(nameTd);

      // Department
      var deptTd = document.createElement("td");
      var deptPill = document.createElement("span");
      deptPill.className = "dept-pill";
      deptPill.textContent = emp.department;
      deptTd.appendChild(deptPill);
      tr.appendChild(deptTd);

      // Position
      var posTd = document.createElement("td");
      posTd.textContent = emp.position;
      tr.appendChild(posTd);

      // Email
      var emailTd = document.createElement("td");
      emailTd.className = "emp-email";
      emailTd.textContent = emp.email;
      tr.appendChild(emailTd);

      // Salary
      var salaryTd = document.createElement("td");
      salaryTd.textContent = formatCurrency(emp.salary);
      tr.appendChild(salaryTd);

      // Status
      var statusTd = document.createElement("td");
      var statusBadge = document.createElement("span");
      statusBadge.className =
        "status-badge " + (emp.status === "Active" ? "status-active" : "status-inactive");
      statusBadge.textContent = emp.status;
      statusTd.appendChild(statusBadge);
      tr.appendChild(statusTd);

      // Hire Date
      var dateTd = document.createElement("td");
      dateTd.textContent = formatDate(emp.hireDate);
      tr.appendChild(dateTd);

      // Actions
      var actionsTd = document.createElement("td");
      actionsTd.className = "text-right";
      var actionsWrap = document.createElement("div");
      actionsWrap.className = "table-actions";

      var viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "action-btn";
      viewBtn.title = "View details for " + emp.fullName;
      viewBtn.setAttribute("aria-label", "View details for " + emp.fullName);
      viewBtn.appendChild(createActionIcon("view"));
      viewBtn.addEventListener("click", function () {
        handlers.onView(emp.id);
      });

      var editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "action-btn";
      editBtn.title = "Edit " + emp.fullName;
      editBtn.setAttribute("aria-label", "Edit " + emp.fullName);
      editBtn.appendChild(createActionIcon("edit"));
      editBtn.addEventListener("click", function () {
        handlers.onEdit(emp.id);
      });

      var deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "action-btn action-btn-delete";
      deleteBtn.title = "Delete " + emp.fullName;
      deleteBtn.setAttribute("aria-label", "Delete " + emp.fullName);
      deleteBtn.appendChild(createActionIcon("delete"));
      deleteBtn.addEventListener("click", function () {
        handlers.onDelete(emp.id);
      });

      actionsWrap.appendChild(viewBtn);
      actionsWrap.appendChild(editBtn);
      actionsWrap.appendChild(deleteBtn);
      actionsTd.appendChild(actionsWrap);
      tr.appendChild(actionsTd);

      tbody.appendChild(tr);
    });
  }

  /**
   * Renders pagination summary text and page buttons.
   * @param {Object} queryResult
   * @param {Function} onPageChange
   */
  function renderPagination(queryResult, onPageChange) {
    var summary = document.getElementById("paginationSummary");
    var controls = document.getElementById("paginationControls");

    summary.textContent =
      "Showing " +
      queryResult.startIndex +
      "–" +
      queryResult.endIndex +
      " of " +
      queryResult.totalFiltered +
      (queryResult.totalFiltered === 1 ? " employee" : " employees");

    controls.innerHTML = "";

    var prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "page-btn";
    prevBtn.textContent = "Prev";
    prevBtn.disabled = queryResult.currentPage <= 1;
    prevBtn.addEventListener("click", function () {
      onPageChange(queryResult.currentPage - 1);
    });
    controls.appendChild(prevBtn);

    for (var p = 1; p <= queryResult.totalPages; p += 1) {
      (function (pageNumber) {
        var pageBtn = document.createElement("button");
        pageBtn.type = "button";
        pageBtn.className = "page-btn" + (pageNumber === queryResult.currentPage ? " is-active" : "");
        pageBtn.textContent = String(pageNumber);
        pageBtn.setAttribute("aria-label", "Go to page " + pageNumber);
        if (pageNumber === queryResult.currentPage) {
          pageBtn.setAttribute("aria-current", "page");
        }
        pageBtn.addEventListener("click", function () {
          onPageChange(pageNumber);
        });
        controls.appendChild(pageBtn);
      })(p);
    }

    var nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "page-btn";
    nextBtn.textContent = "Next";
    nextBtn.disabled = queryResult.currentPage >= queryResult.totalPages;
    nextBtn.addEventListener("click", function () {
      onPageChange(queryResult.currentPage + 1);
    });
    controls.appendChild(nextBtn);
  }

  /**
   * Updates the column sort indicator icons in the table header.
   * @param {string} sortBy
   */
  function updateSortIndicators(sortBy) {
    var parts = sortBy.split("-");
    var activeField = parts[0];
    var activeDir = parts[1];

    var buttons = document.querySelectorAll(".th-sort-btn");
    buttons.forEach(function (btn) {
      var field = btn.getAttribute("data-sort-field");
      var indicator = btn.querySelector(".sort-indicator");
      if (field === activeField) {
        btn.classList.add("is-sorted");
        indicator.textContent = activeDir === "asc" ? "↑" : "↓";
      } else {
        btn.classList.remove("is-sorted");
        indicator.textContent = "↕";
      }
    });
  }

  /**
   * Shows or hides the skeleton loading state for the employee table.
   * @param {boolean} isLoading
   */
  function setLoadingState(isLoading) {
    var loadingEl = document.getElementById("tableLoadingState");
    var tableEl = document.getElementById("tableContainer");
    var emptyEl = document.getElementById("tableEmptyState");

    loadingEl.hidden = !isLoading;
    if (isLoading) {
      tableEl.hidden = true;
      emptyEl.hidden = true;
    }
  }

  /**
   * Switches the active workspace section and updates navigation state.
   * @param {string} viewName
   */
  function setActiveView(viewName) {
    var dashboardSection = document.getElementById("dashboardSection");
    var employeesSection = document.getElementById("employeesSection");
    var departmentsSection = document.getElementById("departmentsSection");
    var pageTitle = document.getElementById("pageTitle");
    var pageSubtitle = document.getElementById("pageSubtitle");

    var meta = VIEW_META[viewName] || VIEW_META.dashboard;
    pageTitle.textContent = meta.title;
    pageSubtitle.textContent = meta.subtitle;

    dashboardSection.hidden = viewName !== "dashboard";
    departmentsSection.hidden = viewName !== "departments";
    employeesSection.hidden = viewName === "departments";

    var navLinks = document.querySelectorAll(".nav-link[data-view]");
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("data-view") === viewName;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /**
   * Opens or closes the mobile sidebar drawer.
   * @param {boolean} isOpen
   */
  function toggleMobileSidebar(isOpen) {
    var sidebar = document.getElementById("sidebar");
    var backdrop = document.getElementById("sidebarBackdrop");
    var openBtn = document.getElementById("openSidebarBtn");

    sidebar.classList.toggle("is-open", isOpen);
    backdrop.hidden = !isOpen;
    openBtn.setAttribute("aria-expanded", String(isOpen));
  }

  /**
   * Clears validation errors inside the employee form.
   */
  function clearValidationErrors() {
    var fields = [
      "fullName",
      "email",
      "phone",
      "department",
      "position",
      "salary",
      "status",
      "hireDate",
      "profileImage"
    ];

    fields.forEach(function (field) {
      var input = document.getElementById(field + "Input");
      var error = document.getElementById(field + "Error");
      if (input) {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
      }
      if (error) {
        error.textContent = "";
      }
    });
  }

  /**
   * Displays field-level validation messages on the employee form.
   * @param {Object} errors
   */
  function showValidationErrors(errors) {
    clearValidationErrors();
    var firstInvalidInput = null;

    Object.keys(errors).forEach(function (field) {
      var input = document.getElementById(field + "Input");
      var error = document.getElementById(field + "Error");
      if (input) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
        if (!firstInvalidInput) {
          firstInvalidInput = input;
        }
      }
      if (error) {
        error.textContent = errors[field];
      }
    });

    if (firstInvalidInput) {
      firstInvalidInput.focus();
    }
  }

  /**
   * Updates the live avatar preview image inside the Add/Edit modal.
   * @param {string} url
   */
  function updateAvatarPreview(url) {
    var preview = document.getElementById("avatarPreview");
    preview.src = url && url.trim() ? url.trim() : DEFAULT_AVATAR;
    preview.onerror = function () {
      if (preview.getAttribute("src") !== DEFAULT_AVATAR) {
        preview.src = DEFAULT_AVATAR;
      }
    };
  }

  /**
   * Opens the Add/Edit Employee modal in either create or edit mode.
   * @param {Object|null} employee
   * @param {string} nextGeneratedId
   */
  function openEmployeeModal(employee, nextGeneratedId) {
    lastFocusedElement = document.activeElement;
    clearValidationErrors();

    var modal = document.getElementById("employeeModal");
    var title = document.getElementById("employeeModalTitle");
    var subtitle = document.getElementById("employeeModalSubtitle");
    var saveBtn = document.getElementById("saveEmployeeBtn");

    var idInput = document.getElementById("employeeIdInput");
    var codeDisplay = document.getElementById("employeeCodeDisplay");
    var fullNameInput = document.getElementById("fullNameInput");
    var emailInput = document.getElementById("emailInput");
    var phoneInput = document.getElementById("phoneInput");
    var departmentInput = document.getElementById("departmentInput");
    var positionInput = document.getElementById("positionInput");
    var salaryInput = document.getElementById("salaryInput");
    var statusInput = document.getElementById("statusInput");
    var hireDateInput = document.getElementById("hireDateInput");
    var profileImageInput = document.getElementById("profileImageInput");
    var fileInput = document.getElementById("profileImageFileInput");

    if (fileInput) {
      fileInput.value = "";
    }

    if (employee) {
      title.textContent = "Edit Employee";
      subtitle.textContent = "Update employee details for " + employee.fullName + ".";
      saveBtn.textContent = "Save Changes";

      idInput.value = employee.id;
      codeDisplay.value = employee.id;
      fullNameInput.value = employee.fullName;
      emailInput.value = employee.email;
      phoneInput.value = employee.phone;
      departmentInput.value = employee.department;
      positionInput.value = employee.position;
      salaryInput.value = String(employee.salary);
      statusInput.value = employee.status;
      hireDateInput.value = employee.hireDate;
      profileImageInput.value = employee.profileImage || "";
      updateAvatarPreview(employee.profileImage);
    } else {
      title.textContent = "Add New Employee";
      subtitle.textContent = "Complete the form below to register an employee.";
      saveBtn.textContent = "Add Employee";

      idInput.value = "";
      codeDisplay.value = nextGeneratedId;
      fullNameInput.value = "";
      emailInput.value = "";
      phoneInput.value = "";
      departmentInput.value = "";
      positionInput.value = "";
      salaryInput.value = "";
      statusInput.value = "Active";
      hireDateInput.value = new Date().toISOString().slice(0, 10);
      profileImageInput.value = "";
      updateAvatarPreview("");
    }

    modal.hidden = false;
    fullNameInput.focus();
  }

  /**
   * Closes the Add/Edit Employee modal.
   */
  function closeEmployeeModal() {
    document.getElementById("employeeModal").hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  /**
   * Opens the Employee Details modal showing all employee fields.
   * @param {Object} employee
   */
  function openDetailsModal(employee) {
    lastFocusedElement = document.activeElement;
    var modal = document.getElementById("detailsModal");
    var body = document.getElementById("detailsModalBody");
    body.innerHTML = "";

    var hero = document.createElement("div");
    hero.className = "details-hero";
    var avatar = createAvatarImage(employee.profileImage, employee.fullName, "details-avatar");

    var heroMeta = document.createElement("div");
    var nameEl = document.createElement("h3");
    nameEl.className = "details-name";
    nameEl.textContent = employee.fullName;

    var roleEl = document.createElement("p");
    roleEl.className = "details-role";
    roleEl.textContent = employee.position + " · " + employee.department;

    var statusEl = document.createElement("span");
    statusEl.className =
      "status-badge " + (employee.status === "Active" ? "status-active" : "status-inactive");
    statusEl.textContent = employee.status;

    heroMeta.appendChild(nameEl);
    heroMeta.appendChild(roleEl);
    heroMeta.appendChild(statusEl);
    hero.appendChild(avatar);
    hero.appendChild(heroMeta);

    var grid = document.createElement("div");
    grid.className = "details-grid";

    var fields = [
      { label: "Employee ID", value: employee.id },
      { label: "Email Address", value: employee.email },
      { label: "Phone Number", value: employee.phone },
      { label: "Department", value: employee.department },
      { label: "Job Position", value: employee.position },
      { label: "Annual Salary", value: formatCurrency(employee.salary) },
      { label: "Employment Status", value: employee.status },
      { label: "Hire Date", value: formatDate(employee.hireDate) }
    ];

    fields.forEach(function (item) {
      var cell = document.createElement("div");
      cell.className = "detail-item";

      var label = document.createElement("span");
      label.className = "detail-label";
      label.textContent = item.label;

      var val = document.createElement("span");
      val.className = "detail-value";
      val.textContent = item.value;

      cell.appendChild(label);
      cell.appendChild(val);
      grid.appendChild(cell);
    });

    body.appendChild(hero);
    body.appendChild(grid);

    modal.setAttribute("data-employee-id", employee.id);
    modal.hidden = false;
    document.getElementById("detailsCloseBtn").focus();
  }

  /**
   * Closes the Employee Details modal.
   */
  function closeDetailsModal() {
    document.getElementById("detailsModal").hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  /**
   * Opens a reusable custom confirmation dialog modal.
   * @param {{ title: string, message: string, confirmLabel: string }} options
   */
  function openConfirmModal(options) {
    lastFocusedElement = document.activeElement;
    var modal = document.getElementById("confirmModal");
    document.getElementById("confirmModalTitle").textContent = options.title || "Confirm Action";
    document.getElementById("confirmModalMessage").textContent = options.message || "Are you sure?";
    document.getElementById("acceptConfirmBtn").textContent = options.confirmLabel || "Confirm";

    modal.hidden = false;
    document.getElementById("cancelConfirmBtn").focus();
  }

  /**
   * Closes the confirmation dialog modal.
   */
  function closeConfirmModal() {
    document.getElementById("confirmModal").hidden = true;
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  /**
   * Displays a toast notification with automatic dismissal.
   * @param {string} title
   * @param {string} message
   * @param {"success"|"error"|"warning"|"info"} type
   */
  function showToast(title, message, type) {
    var container = document.getElementById("toastContainer");
    var toast = document.createElement("div");
    toast.className = "toast toast-" + (type || "info");
    toast.setAttribute("role", "status");

    var content = document.createElement("div");
    content.className = "toast-content";

    var titleEl = document.createElement("strong");
    titleEl.className = "toast-title";
    titleEl.textContent = title;

    var msgEl = document.createElement("p");
    msgEl.className = "toast-message";
    msgEl.textContent = message;

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.textContent = "×";

    var removeToast = function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    };

    closeBtn.addEventListener("click", removeToast);

    content.appendChild(titleEl);
    content.appendChild(msgEl);
    toast.appendChild(content);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    global.setTimeout(removeToast, 4000);
  }

  global.EMSUI = {
    populateDepartmentSelects: populateDepartmentSelects,
    renderStats: renderStats,
    renderDepartmentChart: renderDepartmentChart,
    renderDepartmentsOverview: renderDepartmentsOverview,
    renderEmployeeTable: renderEmployeeTable,
    renderPagination: renderPagination,
    updateSortIndicators: updateSortIndicators,
    setLoadingState: setLoadingState,
    setActiveView: setActiveView,
    toggleMobileSidebar: toggleMobileSidebar,
    clearValidationErrors: clearValidationErrors,
    showValidationErrors: showValidationErrors,
    updateAvatarPreview: updateAvatarPreview,
    openEmployeeModal: openEmployeeModal,
    closeEmployeeModal: closeEmployeeModal,
    openDetailsModal: openDetailsModal,
    closeDetailsModal: closeDetailsModal,
    openConfirmModal: openConfirmModal,
    closeConfirmModal: closeConfirmModal,
    showToast: showToast
  };
})(window);
