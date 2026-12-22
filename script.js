
// Base Class
class Person {
    constructor(id, name) {
        this.id = id;
        this.name = name;
    }
}

// Patient Class
class Patient extends Person {
    constructor(id, name, age, gender, disease) {
        super(id, name);
        this.age = age;
        this.gender = gender;
        this.disease = disease;
    }
}

// Doctor Class
class Doctor extends Person {
    constructor(id, name, specialization, phone) {
        super(id, name);
        this.specialization = specialization;
        this.phone = phone;
    }
}

// Appointment Class
class Appointment {
    constructor(id, patientId, doctorId, date) {
        this.id = id;
        this.patientId = patientId;
        this.doctorId = doctorId;
        this.date = date;
    }
}

// Hospital Management Class
class Hospital {
    #patients = [];
    #doctors = [];
    #appointments = [];

    constructor() {
        this.#patients = JSON.parse(
            localStorage.getItem("patients") || "[]"
        );
        this.#doctors = JSON.parse(
            localStorage.getItem("doctors") || "[]"
        );
        this.#appointments = JSON.parse(
            localStorage.getItem("appointments") || "[]"
        );
    }

    saveData() {
        localStorage.setItem(
            "patients", JSON.stringify(this.#patients)
        );
        localStorage.setItem(
            "doctors", JSON.stringify(this.#doctors)
        );
        localStorage.setItem(
            "appointments", JSON.stringify(this.#appointments)
        );
    }

    addPatient(patient) {
        this.#patients.push(patient);
        this.saveData();
    }

    addDoctor(doctor) {
        this.#doctors.push(doctor);
        this.saveData();
    }

    addAppointment(appointment) {
        this.#appointments.push(appointment);
        this.saveData();
    }

    deletePatient(id) {
        this.#patients = this.#patients.filter(
            p => p.id !== id
        );

        // Remove appointments linked to deleted patient
        this.#appointments = this.#appointments.filter(
            a => a.patientId !== id
        );

        this.saveData();
    }

    deleteDoctor(id) {
        this.#doctors = this.#doctors.filter(
            d => d.id !== id
        );

        // Remove appointments linked to deleted doctor
        this.#appointments = this.#appointments.filter(
            a => a.doctorId !== id
        );

        this.saveData();
    }

    deleteAppointment(id) {
        this.#appointments = this.#appointments.filter(
            a => a.id !== id
        );
        this.saveData();
    }

    getPatients() {
        return this.#patients;
    }

    getDoctors() {
        return this.#doctors;
    }

    getAppointments() {
        return this.#appointments;
    }
}

// Create Hospital Object
const hospital = new Hospital();

// Generate Unique IDs
function generateId() {
    return Date.now().toString() +
        Math.random().toString(36).slice(2, 7);
}

// Safe HTML text
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Navigation
function showSection(sectionId) {
    document.querySelectorAll("main section").forEach(section => {
        section.hidden = section.id !== sectionId;
    });
}

// Add Patient
document.getElementById("patientForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    const patient = new Patient(
        generateId(),
        document.getElementById("patientName").value.trim(),
        Number(document.getElementById("patientAge").value),
        document.getElementById("patientGender").value,
        document.getElementById("patientDisease").value.trim()
    );

    hospital.addPatient(patient);

    this.reset();
    refreshData();
    alert("Patient Added Successfully!");
});

// Add Doctor
document.getElementById("doctorForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    const doctor = new Doctor(
        generateId(),
        document.getElementById("doctorName").value.trim(),
        document.getElementById("doctorSpecialization").value.trim(),
        document.getElementById("doctorPhone").value.trim()
    );

    hospital.addDoctor(doctor);

    this.reset();
    refreshData();
    alert("Doctor Added Successfully!");
});

// Book Appointment
document.getElementById("appointmentForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    const patientId =
        document.getElementById("appointmentPatient").value;

    const doctorId =
        document.getElementById("appointmentDoctor").value;

    const date =
        document.getElementById("appointmentDate").value;

    const patientExists = hospital.getPatients()
        .some(p => p.id === patientId);

    const doctorExists = hospital.getDoctors()
        .some(d => d.id === doctorId);

    if (!patientExists || !doctorExists) {
        alert("Please select a valid patient and doctor.");
        return;
    }

    const appointment = new Appointment(
        generateId(),
        patientId,
        doctorId,
        date
    );

    hospital.addAppointment(appointment);

    this.reset();
    refreshData();
    alert("Appointment Booked Successfully!");
});

// Delete Record
function deleteRecord(type, id) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    if (type === "patient") {
        hospital.deletePatient(id);
    } else if (type === "doctor") {
        hospital.deleteDoctor(id);
    } else {
        hospital.deleteAppointment(id);
    }

    refreshData();
}

// Display Patients
function displayPatients() {
    const table = document.getElementById("patientTable");

    table.innerHTML = hospital.getPatients().map(p => `
        <tr>
            <td>${escapeHTML(p.id)}</td>
            <td>${escapeHTML(p.name)}</td>
            <td>${escapeHTML(p.age)}</td>
            <td>${escapeHTML(p.gender)}</td>
            <td>${escapeHTML(p.disease)}</td>
            <td>
                <button class="delete-btn"
                    onclick="deleteRecord('patient','${p.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// Display Doctors
function displayDoctors() {
    const table = document.getElementById("doctorTable");

    table.innerHTML = hospital.getDoctors().map(d => `
        <tr>
            <td>${escapeHTML(d.id)}</td>
            <td>${escapeHTML(d.name)}</td>
            <td>${escapeHTML(d.specialization)}</td>
            <td>${escapeHTML(d.phone)}</td>
            <td>
                <button class="delete-btn"
                    onclick="deleteRecord('doctor','${d.id}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// Display Appointments
function displayAppointments() {
    const table = document.getElementById("appointmentTable");

    table.innerHTML = hospital.getAppointments().map(a => {
        const patient = hospital.getPatients()
            .find(p => p.id === a.patientId);

        const doctor = hospital.getDoctors()
            .find(d => d.id === a.doctorId);

        return `
            <tr>
                <td>${escapeHTML(a.id)}</td>
                <td>${escapeHTML(patient?.name || "Unknown")}</td>
                <td>${escapeHTML(doctor?.name || "Unknown")}</td>
                <td>${escapeHTML(a.date)}</td>
                <td>
                    <button class="delete-btn"
                        onclick="deleteRecord('appointment','${a.id}')">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// Fill Appointment Dropdowns
function updateDropdowns() {
    const patientSelect =
        document.getElementById("appointmentPatient");

    const doctorSelect =
        document.getElementById("appointmentDoctor");

    patientSelect.innerHTML =
        '<option value="">Select Patient</option>' +
        hospital.getPatients().map(p =>
            `<option value="${p.id}">${escapeHTML(p.name)}</option>`
        ).join("");

    doctorSelect.innerHTML =
        '<option value="">Select Doctor</option>' +
        hospital.getDoctors().map(d =>
            `<option value="${d.id}">${escapeHTML(d.name)}</option>`
        ).join("");
}

// Update Dashboard
function updateDashboard() {
    document.getElementById("totalPatients").textContent =
        hospital.getPatients().length;

    document.getElementById("totalDoctors").textContent =
        hospital.getDoctors().length;

    document.getElementById("totalAppointments").textContent =
        hospital.getAppointments().length;
}

// Refresh All Data
function refreshData() {
    displayPatients();
    displayDoctors();
    displayAppointments();
    updateDropdowns();
    updateDashboard();
}

// Initial Load
refreshData();
