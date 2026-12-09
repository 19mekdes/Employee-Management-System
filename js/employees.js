/**
 * employees.js
 * Pure business logic for Employee CRUD operations, ID generation,
 * form validation, search/filtering/sorting/pagination, and dashboard metrics.
 */
(function (global) {
  "use strict";

  var EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE_ALLOWED_REGEX = /^[+\d\s().-]{7,25}$/;
  var DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

  /**
   * Generates the next unique employee ID in the format EMP-XXXX.
   * Always finds the maximum existing numeric suffix so deletions never cause collisions.
   * @param {Array<Object>} employees
   * @returns {string}
   */
  function generateEmployeeId(employees) {
    var maxNumber = 1000;

    employees.forEach(function (emp) {
      var match = /^EMP-(\d+)$/i.exec(emp.id || "");
      if (match) {
        var parsed = parseInt(match[1], 10);
        if (!Number.isNaN(parsed) && parsed > maxNumber) {
          maxNumber = parsed;
        }
      }
    });

    return "EMP-" + (maxNumber + 1);
  }

  /**
   * Validates that an optional image URL uses a safe protocol or relative asset path.
   * @param {string} url
   * @returns {boolean}
   */
  function isValidImageReference(url) {
    if (!url) {
      return true;
    }

    return (
      url.indexOf("https://") === 0 ||
      url.indexOf("http://") === 0 ||
      url.indexOf("data:image/") === 0 ||
      url.indexOf("assets/images/") === 0
    );
  }

  /**
   * Validates a date string in YYYY-MM-DD format.
   * @param {string} dateStr
   * @returns {boolean}
   */
  function isValidDateString(dateStr) {
    if (!DATE_REGEX.test(dateStr)) {
      return false;
    }
    var parts = dateStr.split("-");
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var day = parseInt(parts[2], 10);
    var date = new Date(Date.UTC(year, month - 1, day));

    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }

  /**
   * Validates employee input fields and returns field-level errors and cleaned data.
   * @param {Object} rawData
   * @param {Array<Object>} existingEmployees
   * @param {string|null} editingId
   * @returns {{ isValid: boolean, errors: Object, cleanData: Object }}
   */
  function validateEmployeeData(rawData, existingEmployees, editingId) {
    var errors = {};

    var fullName = String(rawData.fullName || "").trim();
    var email = String(rawData.email || "").trim().toLowerCase();
    var phone = String(rawData.phone || "").trim();
    var department = String(rawData.department || "").trim();
    var position = String(rawData.position || "").trim();
    var salaryRaw = String(rawData.salary || "").trim();
    var salary = Number(salaryRaw);
    var status = String(rawData.status || "").trim();
    var hireDate = String(rawData.hireDate || "").trim();
    var profileImage = String(rawData.profileImage || "").trim();

    if (!fullName) {
      errors.fullName = "Full name is required.";
    } else if (fullName.length < 2) {
      errors.fullName = "Full name must be at least 2 characters.";
    }

    if (!email) {
      errors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address (e.g. name@company.com).";
    } else {
      var duplicateEmail = existingEmployees.some(function (emp) {
        return emp.id !== editingId && emp.email.toLowerCase() === email;
      });
      if (duplicateEmail) {
        errors.email = "Another employee is already using this email address.";
      }
    }

    var digitCount = phone.replace(/\D/g, "").length;
    if (!phone) {
      errors.phone = "Phone number is required.";
    } else if (!PHONE_ALLOWED_REGEX.test(phone) || digitCount < 7) {
      errors.phone = "Please enter a valid phone number with at least 7 digits.";
    }

    if (!department) {
      errors.department = "Please select a department.";
    }

    if (!position) {
      errors.position = "Job position is required.";
    } else if (position.length < 2) {
      errors.position = "Job position must be at least 2 characters.";
    }

    if (!salaryRaw) {
      errors.salary = "Salary is required.";
    } else if (!Number.isFinite(salary) || salary <= 0) {
      errors.salary = "Salary must be a positive number greater than 0.";
    }

    if (status !== "Active" && status !== "Inactive") {
      errors.status = "Employment status must be Active or Inactive.";
    }

    if (!hireDate) {
      errors.hireDate = "Hire date is required.";
    } else if (!isValidDateString(hireDate)) {
      errors.hireDate = "Please provide a valid hire date.";
    }

    if (profileImage && !isValidImageReference(profileImage)) {
      errors.profileImage = "Image URL must start with https://, http://, or be an uploaded image.";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors: errors,
      cleanData: {
        fullName: fullName,
        email: email,
        phone: phone,
        department: department,
        position: position,
        salary: Number(salary.toFixed(2)),
        status: status,
        hireDate: hireDate,
        profileImage: profileImage
      }
    };
  }

  /**
   * Finds a single employee record by ID.
   * @param {Array<Object>} employees
   * @param {string} id
   * @returns {Object|null}
   */
  function getEmployeeById(employees, id) {
    for (var i = 0; i < employees.length; i += 1) {
      if (employees[i].id === id) {
        return employees[i];
      }
    }
    return null;
  }

  /**
   * Creates a new employee record and prepends it to a new array copy.
   * @param {Array<Object>} employees
   * @param {Object} cleanData
   * @returns {{ employees: Array<Object>, created: Object }}
   */
  function createEmployee(employees, cleanData) {
    var created = Object.assign(
      {
        id: generateEmployeeId(employees)
      },
      cleanData
    );

    return {
      employees: [created].concat(employees),
      created: created
    };
  }

  /**
   * Updates an existing employee record by ID.
   * @param {Array<Object>} employees
   * @param {string} id
   * @param {Object} cleanData
   * @returns {{ employees: Array<Object>, updated: Object|null }}
   */
  function updateEmployee(employees, id, cleanData) {
    var updated = null;
    var nextList = employees.map(function (emp) {
      if (emp.id === id) {
        updated = Object.assign({}, emp, cleanData, { id: emp.id });
        return updated;
      }
      return emp;
    });

    return {
      employees: nextList,
      updated: updated
    };
  }

  /**
   * Deletes an employee record by ID.
   * @param {Array<Object>} employees
   * @param {string} id
   * @returns {{ employees: Array<Object>, removed: Object|null }}
   */
  function deleteEmployee(employees, id) {
    var removed = null;
    var nextList = employees.filter(function (emp) {
      if (emp.id === id) {
        removed = emp;
        return false;
      }
      return true;
    });

    return {
      employees: nextList,
      removed: removed
    };
  }

  /**
   * Filters, searches, sorts, and paginates employee records.
   * @param {Array<Object>} employees
   * @param {Object} options
   * @returns {Object}
   */
  function queryEmployees(employees, options) {
    var search = String(options.search || "").trim().toLowerCase();
    var department = options.department || "all";
    var status = options.status || "all";
    var sortBy = options.sortBy || "name-asc";
    var pageSize = Math.max(1, Number(options.pageSize) || 6);
    var requestedPage = Math.max(1, Number(options.page) || 1);

    // 1. Search & Filter
    var filtered = employees.filter(function (emp) {
      var matchesSearch =
        !search ||
        emp.fullName.toLowerCase().indexOf(search) !== -1 ||
        emp.id.toLowerCase().indexOf(search) !== -1 ||
        emp.email.toLowerCase().indexOf(search) !== -1 ||
        emp.department.toLowerCase().indexOf(search) !== -1;

      var matchesDepartment = department === "all" || emp.department === department;
      var matchesStatus = status === "all" || emp.status === status;

      return matchesSearch && matchesDepartment && matchesStatus;
    });

    // 2. Sort
    var sorted = filtered.slice().sort(function (a, b) {
      switch (sortBy) {
        case "name-desc":
          return b.fullName.localeCompare(a.fullName);
        case "salary-asc":
          return a.salary - b.salary;
        case "salary-desc":
          return b.salary - a.salary;
        case "hireDate-asc":
          return a.hireDate.localeCompare(b.hireDate);
        case "hireDate-desc":
          return b.hireDate.localeCompare(a.hireDate);
        case "name-asc":
        default:
          return a.fullName.localeCompare(b.fullName);
      }
    });

    // 3. Paginate
    var totalFiltered = sorted.length;
    var totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
    var currentPage = Math.min(requestedPage, totalPages);
    var startIdx = (currentPage - 1) * pageSize;
    var items = sorted.slice(startIdx, startIdx + pageSize);

    return {
      items: items,
      totalFiltered: totalFiltered,
      totalPages: totalPages,
      currentPage: currentPage,
      startIndex: totalFiltered === 0 ? 0 : startIdx + 1,
      endIndex: Math.min(startIdx + pageSize, totalFiltered)
    };
  }

  /**
   * Computes dashboard KPIs and per-department distribution breakdown.
   * @param {Array<Object>} employees
   * @returns {Object}
   */
  function calculateDashboardStats(employees) {
    var totalEmployees = employees.length;
    var activeEmployees = 0;
    var inactiveEmployees = 0;
    var totalSalary = 0;
    var deptMap = Object.create(null);

    employees.forEach(function (emp) {
      if (emp.status === "Active") {
        activeEmployees += 1;
      } else {
        inactiveEmployees += 1;
      }

      totalSalary += emp.salary;

      if (!deptMap[emp.department]) {
        deptMap[emp.department] = {
          department: emp.department,
          count: 0,
          activeCount: 0,
          inactiveCount: 0,
          totalSalary: 0
        };
      }

      deptMap[emp.department].count += 1;
      deptMap[emp.department].totalSalary += emp.salary;
      if (emp.status === "Active") {
        deptMap[emp.department].activeCount += 1;
      } else {
        deptMap[emp.department].inactiveCount += 1;
      }
    });

    var departmentBreakdown = Object.keys(deptMap)
      .map(function (key) {
        var entry = deptMap[key];
        return {
          department: entry.department,
          count: entry.count,
          activeCount: entry.activeCount,
          inactiveCount: entry.inactiveCount,
          percentage: totalEmployees > 0 ? Math.round((entry.count / totalEmployees) * 100) : 0,
          averageSalary: entry.count > 0 ? Math.round(entry.totalSalary / entry.count) : 0
        };
      })
      .sort(function (a, b) {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        return a.department.localeCompare(b.department);
      });

    var activeRate = totalEmployees > 0 ? Math.round((activeEmployees / totalEmployees) * 100) : 0;
    var inactiveRate = totalEmployees > 0 ? Math.round((inactiveEmployees / totalEmployees) * 100) : 0;
    var averageSalary = totalEmployees > 0 ? Math.round(totalSalary / totalEmployees) : 0;

    return {
      totalEmployees: totalEmployees,
      activeEmployees: activeEmployees,
      inactiveEmployees: inactiveEmployees,
      activeRate: activeRate,
      inactiveRate: inactiveRate,
      departmentCount: departmentBreakdown.length,
      averageSalary: averageSalary,
      departmentBreakdown: departmentBreakdown
    };
  }

  global.EMSEmployees = {
    generateEmployeeId: generateEmployeeId,
    validateEmployeeData: validateEmployeeData,
    getEmployeeById: getEmployeeById,
    createEmployee: createEmployee,
    updateEmployee: updateEmployee,
    deleteEmployee: deleteEmployee,
    queryEmployees: queryEmployees,
    calculateDashboardStats: calculateDashboardStats
  };
})(window);
