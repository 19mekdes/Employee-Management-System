/**
 * app.js
 * Main application controller connecting Local Storage (EMSStorage),
 * business logic (EMSEmployees), and DOM rendering (EMSUI).
 */
(function (global) {
  "use strict";

  var Storage = global.EMSStorage;
  var Employees = global.EMSEmployees;
  var UI = global.EMSUI;

  var state = {
    employees: [],
    activeView: "dashboard",
    search: "",
    department: "all",
    status: "all",
    sortBy: "name-asc",
    page: 1,
    pageSize: 6,
    pendingConfirmAction: null
  };

  /**
   * Re-renders dashboard metrics, department chart, department overview,
   * employee table, and pagination controls from the current state.
   */
  function renderApplication() {
    var stats = Employees.calculateDashboardStats(state.employees);
    UI.renderStats(stats);
    UI.renderDepartmentChart(stats.departmentBreakdown);
    UI.renderDepartmentsOverview(stats.departmentBreakdown, handleSelectDepartmentCard);

    var queryResult = Employees.queryEmployees(state.employees, {
      search: state.search,
      department: state.department,
      status: state.status,
      sortBy: state.sortBy,
      page: state.page,
      pageSize: state.pageSize
    });

    state.page = queryResult.currentPage;

    UI.updateSortIndicators(state.sortBy);
    UI.renderEmployeeTable(queryResult, state.employees.length, {
      onView: handleOpenDetails,
      onEdit: handleOpenEditModal,
      onDelete: handleRequestDeleteEmployee
    });
    UI.renderPagination(queryResult, handlePageChange);
  }

  /**
   * Persists current employee records to Local Storage and notifies user if storage fails.
   * @returns {boolean}
   */
  function persistEmployees() {
    var result = Storage.saveEmployees(state.employees);
    if (!result.ok) {
      UI.showToast("Storage Warning", result.error || "Failed to save changes to Local Storage.", "error");
      return false;
    }
    return true;
  }

  /**
   * Handles selecting a department card from the Departments Overview view.
   * @param {string} departmentName
   */
  function handleSelectDepartmentCard(departmentName) {
    state.department = departmentName;
    state.page = 1;
    document.getElementById("departmentFilter").value = departmentName;
    state.activeView = "employees";
    UI.setActiveView("employees");
    renderApplication();
  }

  /**
   * Changes the current table page.
   * @param {number} nextPage
   */
  function handlePageChange(nextPage) {
    state.page = nextPage;
    renderApplication();
  }

  /**
   * Opens the Add Employee modal.
   */
  function handleOpenAddModal() {
    var nextId = Employees.generateEmployeeId(state.employees);
    UI.openEmployeeModal(null, nextId);
  }

  /**
   * Opens the Edit Employee modal for a specific employee ID.
   * @param {string} id
   */
  function handleOpenEditModal(id) {
    var employee = Employees.getEmployeeById(state.employees, id);
    if (!employee) {
      UI.showToast("Not Found", "The selected employee record could not be found.", "error");
      return;
    }
    UI.openEmployeeModal(employee, employee.id);
  }

  /**
   * Opens the Employee Profile details modal.
   * @param {string} id
   */
  function handleOpenDetails(id) {
    var employee = Employees.getEmployeeById(state.employees, id);
    if (!employee) {
      UI.showToast("Not Found", "The selected employee record could not be found.", "error");
      return;
    }
    UI.openDetailsModal(employee);
  }

  /**
   * Opens confirmation modal before deleting an employee.
   * @param {string} id
   */
  function handleRequestDeleteEmployee(id) {
    var employee = Employees.getEmployeeById(state.employees, id);
    if (!employee) {
      UI.showToast("Not Found", "Employee record no longer exists.", "error");
      return;
    }

    state.pendingConfirmAction = function () {
      var result = Employees.deleteEmployee(state.employees, id);
      if (result.removed) {
        state.employees = result.employees;
        persistEmployees();
        renderApplication();
        UI.showToast(
          "Employee Deleted",
          result.removed.fullName + " (" + result.removed.id + ") was removed.",
          "success"
        );
      }
    };

    UI.openConfirmModal({
      title: "Delete Employee",
      message:
        "Are you sure you want to delete " +
        employee.fullName +
        " (" +
        employee.id +
        ")? This action cannot be undone.",
      confirmLabel: "Delete Employee"
    });
  }

  /**
   * Opens confirmation modal before resetting Local Storage to initial demo data.
   */
  function handleRequestResetDemo() {
    state.pendingConfirmAction = function () {
      UI.setLoadingState(true);
      global.setTimeout(function () {
        state.employees = Storage.resetToDemoData();
        resetFiltersState();
        UI.setLoadingState(false);
        renderApplication();
        UI.showToast("Demo Data Restored", "Employee directory has been reset to demo records.", "info");
      }, 200);
    };

    UI.openConfirmModal({
      title: "Reset Demo Data",
      message:
        "This will replace all current employee records in Local Storage with the initial demo dataset. Continue?",
      confirmLabel: "Reset Data"
    });
  }

  /**
   * Resets search, filter, sort, and pagination controls to defaults.
   */
  function resetFiltersState() {
    state.search = "";
    state.department = "all";
    state.status = "all";
    state.sortBy = "name-asc";
    state.page = 1;

    document.getElementById("searchInput").value = "";
    document.getElementById("departmentFilter").value = "all";
    document.getElementById("statusFilter").value = "all";
    document.getElementById("sortSelect").value = "name-asc";
  }

  /**
   * Handles submission of the Add/Edit Employee modal form.
   * @param {SubmitEvent} event
   */
  function handleEmployeeFormSubmit(event) {
    event.preventDefault();

    var editingId = document.getElementById("employeeIdInput").value.trim() || null;
    var rawData = {
      fullName: document.getElementById("fullNameInput").value,
      email: document.getElementById("emailInput").value,
      phone: document.getElementById("phoneInput").value,
      department: document.getElementById("departmentInput").value,
      position: document.getElementById("positionInput").value,
      salary: document.getElementById("salaryInput").value,
      status: document.getElementById("statusInput").value,
      hireDate: document.getElementById("hireDateInput").value,
      profileImage: document.getElementById("profileImageInput").value
    };

    var validation = Employees.validateEmployeeData(rawData, state.employees, editingId);
    if (!validation.isValid) {
      UI.showValidationErrors(validation.errors);
      UI.showToast("Validation Error", "Please review the highlighted fields before saving.", "error");
      return;
    }

    UI.clearValidationErrors();

    if (editingId) {
      var updateResult = Employees.updateEmployee(state.employees, editingId, validation.cleanData);
      if (!updateResult.updated) {
        UI.showToast("Update Failed", "Could not find employee record to update.", "error");
        return;
      }
      state.employees = updateResult.employees;
      persistEmployees();
      UI.closeEmployeeModal();
      renderApplication();
      UI.showToast(
        "Employee Updated",
        updateResult.updated.fullName + " (" + updateResult.updated.id + ") was updated.",
        "success"
      );
    } else {
      var createResult = Employees.createEmployee(state.employees, validation.cleanData);
      state.employees = createResult.employees;
      state.page = 1;
      persistEmployees();
      UI.closeEmployeeModal();
      renderApplication();
      UI.showToast(
        "Employee Added",
        createResult.created.fullName + " (" + createResult.created.id + ") was added.",
        "success"
      );
    }
  }

  /**
   * Reads a selected local image file into a Data URL for optional profile image preview.
   * @param {Event} event
   */
  function handleAvatarFileUpload(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    if (file.type.indexOf("image/") !== 0) {
      UI.showToast("Invalid File", "Please choose an image file (PNG, JPG, WebP, or SVG).", "error");
      event.target.value = "";
      return;
    }

    // Keep uploaded images lightweight for browser Local Storage limits
    if (file.size > 500 * 1024) {
      UI.showToast("Image Too Large", "Please choose an image smaller than 500 KB.", "warning");
      event.target.value = "";
      return;
    }

    var reader = new FileReader();
    reader.onload = function (loadEvent) {
      var dataUrl = String(loadEvent.target.result || "");
      document.getElementById("profileImageInput").value = dataUrl;
      UI.updateAvatarPreview(dataUrl);
    };
    reader.onerror = function () {
      UI.showToast("Upload Error", "Could not read the selected image file.", "error");
    };
    reader.readAsDataURL(file);
  }

  /**
   * Toggles sort direction when clicking sortable column headers.
   * @param {string} field
   */
  function handleHeaderSort(field) {
    var parts = state.sortBy.split("-");
    var currentField = parts[0];
    var currentDir = parts[1];

    var nextDir = currentField === field && currentDir === "asc" ? "desc" : "asc";
    state.sortBy = field + "-" + nextDir;
    state.page = 1;
    document.getElementById("sortSelect").value = state.sortBy;
    renderApplication();
  }

  /**
   * Binds all DOM event listeners for navigation, filters, modals, and keyboard shortcuts.
   */
  function bindEvents() {
    // Sidebar navigation
    var navButtons = document.querySelectorAll(".nav-link[data-view]");
    navButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var view = btn.getAttribute("data-view");
        state.activeView = view;
        UI.setActiveView(view);
        UI.toggleMobileSidebar(false);
      });
    });

    document.querySelector(".brand").addEventListener("click", function (event) {
      event.preventDefault();
      state.activeView = "dashboard";
      UI.setActiveView("dashboard");
      UI.toggleMobileSidebar(false);
    });

    // Mobile sidebar drawer
    document.getElementById("openSidebarBtn").addEventListener("click", function () {
      UI.toggleMobileSidebar(true);
    });
    document.getElementById("closeSidebarBtn").addEventListener("click", function () {
      UI.toggleMobileSidebar(false);
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", function () {
      UI.toggleMobileSidebar(false);
    });

    // Primary Add & Reset buttons
    document.getElementById("addEmployeeBtn").addEventListener("click", handleOpenAddModal);
    document.getElementById("sidebarAddBtn").addEventListener("click", function () {
      UI.toggleMobileSidebar(false);
      handleOpenAddModal();
    });
    document.getElementById("emptyAddEmployeeBtn").addEventListener("click", handleOpenAddModal);

    document.getElementById("resetDemoBtn").addEventListener("click", handleRequestResetDemo);
    document.getElementById("sidebarResetBtn").addEventListener("click", function () {
      UI.toggleMobileSidebar(false);
      handleRequestResetDemo();
    });

    // Search, Filter, Sort, Page Size
    document.getElementById("searchInput").addEventListener("input", function (event) {
      state.search = event.target.value;
      state.page = 1;
      renderApplication();
    });

    document.getElementById("departmentFilter").addEventListener("change", function (event) {
      state.department = event.target.value;
      state.page = 1;
      renderApplication();
    });

    document.getElementById("statusFilter").addEventListener("change", function (event) {
      state.status = event.target.value;
      state.page = 1;
      renderApplication();
    });

    document.getElementById("sortSelect").addEventListener("change", function (event) {
      state.sortBy = event.target.value;
      state.page = 1;
      renderApplication();
    });

    document.getElementById("pageSizeSelect").addEventListener("change", function (event) {
      state.pageSize = Number(event.target.value) || 6;
      state.page = 1;
      renderApplication();
    });

    document.getElementById("clearFiltersBtn").addEventListener("click", function () {
      resetFiltersState();
      renderApplication();
    });

    document.getElementById("emptyClearFiltersBtn").addEventListener("click", function () {
      resetFiltersState();
      renderApplication();
    });

    // Sortable table headers
    var sortHeaders = document.querySelectorAll(".th-sort-btn");
    sortHeaders.forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleHeaderSort(btn.getAttribute("data-sort-field"));
      });
    });

    // Employee Form & Modal controls
    document.getElementById("employeeForm").addEventListener("submit", handleEmployeeFormSubmit);
    document.getElementById("closeEmployeeModalBtn").addEventListener("click", UI.closeEmployeeModal);
    document.getElementById("cancelEmployeeModalBtn").addEventListener("click", UI.closeEmployeeModal);

    document.getElementById("profileImageInput").addEventListener("input", function (event) {
      UI.updateAvatarPreview(event.target.value);
    });
    document.getElementById("profileImageFileInput").addEventListener("change", handleAvatarFileUpload);
    document.getElementById("clearAvatarBtn").addEventListener("click", function () {
      document.getElementById("profileImageInput").value = "";
      document.getElementById("profileImageFileInput").value = "";
      UI.updateAvatarPreview("");
    });

    // Details modal controls
    document.getElementById("closeDetailsModalBtn").addEventListener("click", UI.closeDetailsModal);
    document.getElementById("detailsCloseBtn").addEventListener("click", UI.closeDetailsModal);

    document.getElementById("detailsEditBtn").addEventListener("click", function () {
      var id = document.getElementById("detailsModal").getAttribute("data-employee-id");
      UI.closeDetailsModal();
      if (id) {
        handleOpenEditModal(id);
      }
    });

    document.getElementById("detailsDeleteBtn").addEventListener("click", function () {
      var id = document.getElementById("detailsModal").getAttribute("data-employee-id");
      UI.closeDetailsModal();
      if (id) {
        handleRequestDeleteEmployee(id);
      }
    });

    // Confirmation modal controls
    document.getElementById("closeConfirmModalBtn").addEventListener("click", function () {
      state.pendingConfirmAction = null;
      UI.closeConfirmModal();
    });
    document.getElementById("cancelConfirmBtn").addEventListener("click", function () {
      state.pendingConfirmAction = null;
      UI.closeConfirmModal();
    });
    document.getElementById("acceptConfirmBtn").addEventListener("click", function () {
      var action = state.pendingConfirmAction;
      state.pendingConfirmAction = null;
      UI.closeConfirmModal();
      if (typeof action === "function") {
        action();
      }
    });

    // Backdrop clicks & Escape key closing for accessible modals
    var modals = [
      { id: "employeeModal", close: UI.closeEmployeeModal },
      { id: "detailsModal", close: UI.closeDetailsModal },
      {
        id: "confirmModal",
        close: function () {
          state.pendingConfirmAction = null;
          UI.closeConfirmModal();
        }
      }
    ];

    modals.forEach(function (entry) {
      var modalEl = document.getElementById(entry.id);
      modalEl.addEventListener("click", function (event) {
        if (event.target === modalEl) {
          entry.close();
        }
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") {
        return;
      }
      if (!document.getElementById("confirmModal").hidden) {
        state.pendingConfirmAction = null;
        UI.closeConfirmModal();
      } else if (!document.getElementById("employeeModal").hidden) {
        UI.closeEmployeeModal();
      } else if (!document.getElementById("detailsModal").hidden) {
        UI.closeDetailsModal();
      } else if (document.getElementById("sidebar").classList.contains("is-open")) {
        UI.toggleMobileSidebar(false);
      }
    });
  }

  /**
   * Initializes the application on DOM ready.
   */
  function init() {
    UI.populateDepartmentSelects(Storage.DEPARTMENTS);
    UI.setActiveView(state.activeView);
    bindEvents();

    UI.setLoadingState(true);
    global.setTimeout(function () {
      var loadResult = Storage.loadEmployees();
      state.employees = loadResult.employees;

      UI.setLoadingState(false);
      renderApplication();

      if (loadResult.recoveredFromError) {
        UI.showToast(
          "Storage Recovered",
          "Invalid Local Storage data was detected and safely reset to demo records.",
          "warning"
        );
      } else if (loadResult.isFirstLaunch) {
        UI.showToast(
          "Welcome to PeopleHub",
          "Loaded 12 realistic demo employees into Local Storage.",
          "info"
        );
      }
    }, 180);
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
