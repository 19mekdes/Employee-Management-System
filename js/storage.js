/**
 * storage.js
 * Handles all Local Storage persistence, safe JSON parsing,
 * schema normalization, and initial demo employee data.
 */
(function (global) {
  "use strict";

  var STORAGE_KEY = "peoplehub_employees_v1";
  var DEFAULT_AVATAR = "assets/images/default-avatar.svg";

  var DEPARTMENTS = [
    "Engineering",
    "Product",
    "Design",
    "Marketing",
    "Sales",
    "Human Resources",
    "Finance",
    "Operations"
  ];

  var INITIAL_DEMO_EMPLOYEES = [
    {
      id: "EMP-1001",
      fullName: "Sarah Jenkins",
      email: "sarah.jenkins@peoplehub.io",
      phone: "+1 (555) 234-5678",
      department: "Engineering",
      position: "Senior Frontend Engineer",
      salary: 124000,
      status: "Active",
      hireDate: "2022-03-14",
      profileImage: ""
    },
    {
      id: "EMP-1002",
      fullName: "Marcus Vance",
      email: "marcus.vance@peoplehub.io",
      phone: "+1 (555) 345-6789",
      department: "Product",
      position: "Lead Product Manager",
      salary: 135000,
      status: "Active",
      hireDate: "2021-08-09",
      profileImage: ""
    },
    {
      id: "EMP-1003",
      fullName: "Elena Rostova",
      email: "elena.rostova@peoplehub.io",
      phone: "+1 (555) 456-7890",
      department: "Design",
      position: "Principal UX Designer",
      salary: 112000,
      status: "Active",
      hireDate: "2023-01-20",
      profileImage: ""
    },
    {
      id: "EMP-1004",
      fullName: "David Okafor",
      email: "david.okafor@peoplehub.io",
      phone: "+1 (555) 567-8901",
      department: "Engineering",
      position: "Backend Systems Architect",
      salary: 142000,
      status: "Active",
      hireDate: "2020-11-02",
      profileImage: ""
    },
    {
      id: "EMP-1005",
      fullName: "Priya Patel",
      email: "priya.patel@peoplehub.io",
      phone: "+1 (555) 678-9012",
      department: "Marketing",
      position: "Growth Marketing Specialist",
      salary: 82000,
      status: "Active",
      hireDate: "2024-02-12",
      profileImage: ""
    },
    {
      id: "EMP-1006",
      fullName: "Lucas Meyer",
      email: "lucas.meyer@peoplehub.io",
      phone: "+1 (555) 789-0123",
      department: "Sales",
      position: "Enterprise Account Executive",
      salary: 98000,
      status: "Inactive",
      hireDate: "2022-06-28",
      profileImage: ""
    },
    {
      id: "EMP-1007",
      fullName: "Hannah Kim",
      email: "hannah.kim@peoplehub.io",
      phone: "+1 (555) 890-1234",
      department: "Human Resources",
      position: "People Operations Partner",
      salary: 79000,
      status: "Active",
      hireDate: "2023-09-05",
      profileImage: ""
    },
    {
      id: "EMP-1008",
      fullName: "Omar Al-Mansoor",
      email: "omar.almansoor@peoplehub.io",
      phone: "+1 (555) 901-2345",
      department: "Finance",
      position: "Senior Financial Analyst",
      salary: 94000,
      status: "Active",
      hireDate: "2021-12-01",
      profileImage: ""
    },
    {
      id: "EMP-1009",
      fullName: "Chloe Bennett",
      email: "chloe.bennett@peoplehub.io",
      phone: "+1 (555) 212-3434",
      department: "Design",
      position: "UI Visual Designer",
      salary: 86000,
      status: "Inactive",
      hireDate: "2023-05-18",
      profileImage: ""
    },
    {
      id: "EMP-1010",
      fullName: "Noah Takahashi",
      email: "noah.takahashi@peoplehub.io",
      phone: "+1 (555) 323-4545",
      department: "Engineering",
      position: "DevOps Engineer",
      salary: 118000,
      status: "Active",
      hireDate: "2024-04-08",
      profileImage: ""
    },
    {
      id: "EMP-1011",
      fullName: "Sofia Alvarez",
      email: "sofia.alvarez@peoplehub.io",
      phone: "+1 (555) 434-5656",
      department: "Operations",
      position: "Operations Coordinator",
      salary: 71000,
      status: "Active",
      hireDate: "2024-07-15",
      profileImage: ""
    },
    {
      id: "EMP-1012",
      fullName: "Daniel Brooks",
      email: "daniel.brooks@peoplehub.io",
      phone: "+1 (555) 545-6767",
      department: "Sales",
      position: "Sales Operations Manager",
      salary: 103000,
      status: "Active",
      hireDate: "2022-10-10",
      profileImage: ""
    }
  ];

  /**
   * Creates a deep copy of an employee array to avoid accidental mutations.
   * @param {Array<Object>} list
   * @returns {Array<Object>}
   */
  function cloneEmployees(list) {
    return list.map(function (emp) {
      return Object.assign({}, emp);
    });
  }

  /**
   * Validates and normalizes an employee record loaded from Local Storage.
   * @param {*} record
   * @returns {Object|null}
   */
  function normalizeStoredEmployee(record) {
    if (!record || typeof record !== "object") {
      return null;
    }

    var id = typeof record.id === "string" ? record.id.trim() : "";
    var fullName = typeof record.fullName === "string" ? record.fullName.trim() : "";
    var email = typeof record.email === "string" ? record.email.trim() : "";
    var phone = typeof record.phone === "string" ? record.phone.trim() : "";
    var department = typeof record.department === "string" ? record.department.trim() : "";
    var position = typeof record.position === "string" ? record.position.trim() : "";
    var salary = Number(record.salary);
    var status = record.status === "Inactive" ? "Inactive" : "Active";
    var hireDate = typeof record.hireDate === "string" ? record.hireDate.trim() : "";
    var profileImage = typeof record.profileImage === "string" ? record.profileImage.trim() : "";

    if (!id || !fullName || !email || !department || !position || !hireDate || !Number.isFinite(salary) || salary <= 0) {
      return null;
    }

    return {
      id: id,
      fullName: fullName,
      email: email,
      phone: phone || "N/A",
      department: department,
      position: position,
      salary: salary,
      status: status,
      hireDate: hireDate,
      profileImage: profileImage
    };
  }

  /**
   * Persists the employee list to Local Storage in JSON format.
   * @param {Array<Object>} employees
   * @returns {{ ok: boolean, error?: string }}
   */
  function saveEmployees(employees) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: error && error.message ? error.message : "Unable to save to Local Storage."
      };
    }
  }

  /**
   * Loads employees from Local Storage. Initializes demo records on first launch
   * and safely recovers if stored data is invalid or corrupted.
   * @returns {{ employees: Array<Object>, recoveredFromError: boolean, isFirstLaunch: boolean }}
   */
  function loadEmployees() {
    try {
      var raw = global.localStorage.getItem(STORAGE_KEY);

      if (raw === null) {
        var demo = cloneEmployees(INITIAL_DEMO_EMPLOYEES);
        saveEmployees(demo);
        return {
          employees: demo,
          recoveredFromError: false,
          isFirstLaunch: true
        };
      }

      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        throw new Error("Stored employee payload is not an array.");
      }

      var normalized = parsed
        .map(normalizeStoredEmployee)
        .filter(function (item) {
          return item !== null;
        });

      // If non-empty stored data had only invalid records, recover cleanly to demo data
      if (parsed.length > 0 && normalized.length === 0) {
        throw new Error("Stored employee records failed validation.");
      }

      return {
        employees: normalized,
        recoveredFromError: false,
        isFirstLaunch: false
      };
    } catch (error) {
      var fallback = cloneEmployees(INITIAL_DEMO_EMPLOYEES);
      saveEmployees(fallback);
      return {
        employees: fallback,
        recoveredFromError: true,
        isFirstLaunch: false
      };
    }
  }

  /**
   * Resets Local Storage back to the initial realistic demo dataset.
   * @returns {Array<Object>}
   */
  function resetToDemoData() {
    var freshDemo = cloneEmployees(INITIAL_DEMO_EMPLOYEES);
    saveEmployees(freshDemo);
    return freshDemo;
  }

  global.EMSStorage = {
    STORAGE_KEY: STORAGE_KEY,
    DEFAULT_AVATAR: DEFAULT_AVATAR,
    DEPARTMENTS: DEPARTMENTS.slice(),
    loadEmployees: loadEmployees,
    saveEmployees: saveEmployees,
    resetToDemoData: resetToDemoData
  };
})(window);
