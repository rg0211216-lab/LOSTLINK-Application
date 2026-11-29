
// =====================================
// LOSTLINK - MY REPORTS
// FULL MONGODB INTEGRATION
// =====================================


// =====================================
// 1. AUTHENTICATION
// =====================================

const currentStudent = JSON.parse(
    sessionStorage.getItem("loggedInStudent") || "null"
);

const reportsToken = sessionStorage.getItem("authToken");

// Use deployed backend URL from config.js
const REPORTS_API = `${API_BASE_URL}/api/reports`;

if (!currentStudent || !reportsToken) {
    sessionStorage.setItem("loginRequired", "true");
    window.location.replace("login.html");
}


// =====================================
// 2. GET HTML ELEMENTS
// =====================================

const myReportsGrid = document.getElementById("myReportsGrid");

const totalReports = document.getElementById("totalReports");
const lostReports = document.getElementById("lostReports");
const foundReports = document.getElementById("foundReports");
const resolvedReports = document.getElementById("resolvedReports");

const deleteModal = document.getElementById("deleteModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");
const closeDeleteModal = document.getElementById("closeDeleteModal");

const viewModal = document.getElementById("viewModal");
const viewReportContent = document.getElementById("viewReportContent");
const closeViewModal = document.getElementById("closeViewModal");

const editModal = document.getElementById("editModal");
const editReportForm = document.getElementById("editReportForm");
const closeEditModal = document.getElementById("closeEditModal");
const cancelEdit = document.getElementById("cancelEdit");


// =====================================
// 3. REPORT DATA
// =====================================

let studentReports = [];
let selectedReportId = null;


// =====================================
// 4. HTML SECURITY HELPER
// =====================================

function escapeReportHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];

    });

}


// =====================================
// 5. API REQUEST HELPER
// =====================================

async function reportAPI(url, options = {}) {

    const response = await fetch(url, {

        ...options,

        headers: {

            "Authorization": `Bearer ${reportsToken}`,

            ...(options.body ? {
                "Content-Type": "application/json"
            } : {}),

            ...options.headers

        }

    });

    const data = await response.json();

    if (!response.ok) {

        throw new Error(
            data.message || "Something went wrong."
        );

    }

    return data;

}


// =====================================
// 6. UPDATE REPORT STATISTICS
// =====================================

function updateReportStatistics() {

    if (totalReports) {
        totalReports.textContent = studentReports.length;
    }

    if (lostReports) {
        lostReports.textContent = studentReports.filter(
            report => report.itemType === "Lost"
        ).length;
    }

    if (foundReports) {
        foundReports.textContent = studentReports.filter(
            report => report.itemType === "Found"
        ).length;
    }

    if (resolvedReports) {
        resolvedReports.textContent = studentReports.filter(
            report => report.status === "Resolved"
        ).length;
    }

}


// =====================================
// 7. DISPLAY REPORTS
// =====================================

function displayMyReports() {

    if (!myReportsGrid) return;

    if (studentReports.length === 0) {

        myReportsGrid.innerHTML = `
            <div class="reports-loading">

                <h3>No Reports Found</h3>

                <p>You have not submitted any reports yet.</p>

                <a href="report.html" class="primary-btn">
                    Report an Item
                </a>

            </div>
        `;

        return;

    }

    const sortedReports = [...studentReports].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    myReportsGrid.innerHTML = sortedReports.map(function(report) {

        const reportId = escapeReportHTML(report._id);
        const reportType = String(report.itemType || "").toLowerCase();

        const statusClass =
            report.status === "Resolved"
                ? "status-resolved"
                : "status-pending";

        return `

            <div class="my-report-card">

                <div class="my-report-image">

                    ${
                        report.image

                        ? `
                            <img
                                src="${escapeReportHTML(report.image)}"
                                alt="${escapeReportHTML(report.itemName)}">
                        `

                        : `
                            <div class="no-report-image">
                                📦
                            </div>
                        `
                    }

                </div>

                <div class="my-report-content">

                    <span class="report-type ${escapeReportHTML(reportType)}">
                        ${escapeReportHTML(report.itemType)}
                    </span>

                    <h3>${escapeReportHTML(report.itemName)}</h3>

                    <p>${escapeReportHTML(report.category)}</p>

                    <p>
                        📍 ${escapeReportHTML(report.location)}
                    </p>

                    <p>
                        📅 ${escapeReportHTML(report.itemDate)}
                    </p>

                    <span class="report-status ${statusClass}">
                        ${escapeReportHTML(report.status)}
                    </span>

                    <div class="report-card-actions">

                        <button
                            type="button"
                            class="view-report-btn"
                            data-view-report="${reportId}">
                            👁 View Details
                        </button>

                        <button
                            type="button"
                            class="edit-report-btn"
                            data-edit-report="${reportId}">
                            ✏️ Edit
                        </button>

                        <button
                            type="button"
                            class="delete-report-btn"
                            data-delete-report="${reportId}">
                            🗑 Delete
                        </button>

                    </div>

                </div>

            </div>

        `;

    }).join("");

}


// =====================================
// 8. FETCH MY REPORTS FROM MONGODB
// =====================================

async function fetchMyReports() {

    if (!myReportsGrid) return;

    myReportsGrid.innerHTML = `
        <div class="reports-loading">
            Loading your reports...
        </div>
    `;

    try {

        const data = await reportAPI(
            `${REPORTS_API}/my`
        );

        studentReports = data.reports || [];

        updateReportStatistics();
        displayMyReports();

    } catch (error) {

        console.error("My Reports Error:", error);

        myReportsGrid.innerHTML = `
            <div class="reports-loading">

                <h3>Unable to Load Reports</h3>

                <p>${escapeReportHTML(error.message)}</p>

                <button
                    type="button"
                    id="retryReportsButton"
                    class="primary-btn">
                    Try Again
                </button>

            </div>
        `;

    }

}


// =====================================
// 9. DELETE CONFIRMATION MODAL
// =====================================

function deleteReport(reportId) {

    if (!deleteModal) return;

    selectedReportId = reportId;
    deleteModal.classList.add("active");

}


function closeDeleteConfirmation() {

    if (deleteModal) {
        deleteModal.classList.remove("active");
    }

    selectedReportId = null;

    if (confirmDelete) {
        confirmDelete.disabled = false;
        confirmDelete.textContent = "Yes, Delete";
    }

}


cancelDelete?.addEventListener(
    "click",
    closeDeleteConfirmation
);

closeDeleteModal?.addEventListener(
    "click",
    closeDeleteConfirmation
);


// =====================================
// 10. DELETE REPORT FROM MONGODB
// =====================================

confirmDelete?.addEventListener("click", async function() {

    if (!selectedReportId) return;

    confirmDelete.disabled = true;
    confirmDelete.textContent = "Deleting...";

    try {

        await reportAPI(
            `${REPORTS_API}/${encodeURIComponent(selectedReportId)}`,
            {
                method: "DELETE"
            }
        );

        closeDeleteConfirmation();

        showAppNotification(
            "Report Deleted",
            "Your report has been deleted successfully.",
            "🗑️"
        );

        await fetchMyReports();

    } catch (error) {

        console.error("Delete Report Error:", error);

        confirmDelete.disabled = false;
        confirmDelete.textContent = "Yes, Delete";

        showAppNotification(
            "Delete Failed",
            error.message,
            "⚠️"
        );

    }

});


// =====================================
// 11. VIEW REPORT DETAILS
// =====================================

function viewReport(reportId) {

    const report = studentReports.find(
        item => String(item._id) === String(reportId)
    );

    if (!report || !viewReportContent || !viewModal) return;

    const imageHTML = report.image

        ? `
            <img
                src="${escapeReportHTML(report.image)}"
                alt="Item image"
                style="width:100%; max-height:250px; object-fit:contain; border-radius:12px;">
        `

        : `
            <div style="font-size:70px; text-align:center;">
                📦
            </div>
        `;

    viewReportContent.innerHTML = `

        <div class="view-report-details">

            <div class="view-report-image">
                ${imageHTML}
            </div>

            <h3>${escapeReportHTML(report.itemName)}</h3>

            <p>
                <strong>Report Type:</strong>
                ${escapeReportHTML(report.itemType.toUpperCase())}
            </p>

            <p>
                <strong>Category:</strong>
                ${escapeReportHTML(report.category)}
            </p>

            <p>
                <strong>Description:</strong>
                ${escapeReportHTML(report.description)}
            </p>

            <p>
                <strong>Location:</strong>
                ${escapeReportHTML(report.location)}
            </p>

            <p>
                <strong>Lost / Found Date:</strong>
                ${escapeReportHTML(report.itemDate)}
            </p>

            <p>
                <strong>Report ID:</strong>
                LL-${escapeReportHTML(report._id)}
            </p>

            <p>
                <strong>Status:</strong>
                ${escapeReportHTML(report.status)}
            </p>

            <hr>

            <h3>Contact Information</h3>

            <p>
                <strong>Student Name:</strong>
                ${escapeReportHTML(report.studentName)}
            </p>

            <p>
                <strong>Email:</strong>
                ${escapeReportHTML(report.email)}
            </p>

            <p>
                <strong>Phone:</strong>
                ${escapeReportHTML(report.phone || "Not provided")}
            </p>

        </div>

    `;

    viewModal.classList.add("active");

}


function closeViewDetails() {

    viewModal?.classList.remove("active");

}


closeViewModal?.addEventListener(
    "click",
    closeViewDetails
);


viewModal?.addEventListener("click", function(event) {

    if (event.target === viewModal) {
        closeViewDetails();
    }

});


// =====================================
// 12. EDIT REPORT - OPEN MODAL
// =====================================

function editReport(reportId) {

    const report = studentReports.find(
        item => String(item._id) === String(reportId)
    );

    if (!report || !editModal) return;

    document.getElementById("editReportId").value =
        report._id;

    document.getElementById("editItemType").value =
        report.itemType.toLowerCase();

    document.getElementById("editItemName").value =
        report.itemName;

    document.getElementById("editCategory").value =
        report.category;

    document.getElementById("editDescription").value =
        report.description;

    document.getElementById("editLocation").value =
        report.location;

    document.getElementById("editItemDate").value =
        report.itemDate;

    document.getElementById("editPhone").value =
        report.phone || "";

    document.getElementById("editItemImage").value = "";

    editModal.classList.add("active");

}


// =====================================
// 13. CLOSE EDIT MODAL
// =====================================

function closeEditConfirmation() {

    editModal?.classList.remove("active");
    editReportForm?.reset();

}


closeEditModal?.addEventListener(
    "click",
    closeEditConfirmation
);

cancelEdit?.addEventListener(
    "click",
    closeEditConfirmation
);


// =====================================
// 14. SAVE EDITED REPORT TO MONGODB
// =====================================

editReportForm?.addEventListener("submit", async function(event) {

    event.preventDefault();

    const reportId = document.getElementById(
        "editReportId"
    ).value;

    const itemType = document.getElementById(
        "editItemType"
    ).value;

    const itemName = document.getElementById(
        "editItemName"
    ).value.trim();

    const category = document.getElementById(
        "editCategory"
    ).value;

    const description = document.getElementById(
        "editDescription"
    ).value.trim();

    const location = document.getElementById(
        "editLocation"
    ).value.trim();

    const itemDate = document.getElementById(
        "editItemDate"
    ).value;

    const phone = document.getElementById(
        "editPhone"
    ).value.trim();

    const imageInput = document.getElementById(
        "editItemImage"
    );

    const imageFile = imageInput?.files?.[0];


    // IMAGE SIZE VALIDATION

    if (imageFile && imageFile.size > 2 * 1024 * 1024) {

        showAppNotification(
            "Image Too Large",
            "Please select an image smaller than 2 MB.",
            "⚠️"
        );

        return;

    }


    // IMAGE TYPE VALIDATION

    if (
        imageFile &&
        !["image/jpeg", "image/png"].includes(imageFile.type)
    ) {

        showAppNotification(
            "Invalid Image",
            "Please select a JPG or PNG image.",
            "⚠️"
        );

        return;

    }


    // FUTURE DATE VALIDATION

    const today = new Date();

    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    if (!itemDate || itemDate > localToday) {

        showAppNotification(
            "Invalid Date",
            "Please select a valid date. Future dates are not allowed.",
            "⚠️"
        );

        return;

    }


    const saveButton = document.getElementById("saveEdit");

    if (!saveButton) return;

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";


    // SEND UPDATED REPORT TO BACKEND

    async function saveReport(imageData) {

        const updatedData = {

            itemType,
            itemName,
            category,
            description,
            location,
            itemDate,
            phone

        };

        // Send image only if user selected a new one

        if (imageData !== undefined) {
            updatedData.image = imageData;
        }

        try {

            await reportAPI(
                `${REPORTS_API}/${encodeURIComponent(reportId)}`,
                {
                    method: "PATCH",
                    body: JSON.stringify(updatedData)
                }
            );

            closeEditConfirmation();

            showAppNotification(
                "Report Updated Successfully",
                "Your report information has been updated.",
                "✅"
            );

            await fetchMyReports();

        } catch (error) {

            console.error("Update Report Error:", error);

            showAppNotification(
                "Update Failed",
                error.message,
                "⚠️"
            );

        } finally {

            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";

        }

    }


    // READ NEW IMAGE OR KEEP EXISTING IMAGE

    if (imageFile) {

        const reader = new FileReader();

        reader.onload = function() {
            saveReport(reader.result);
        };

        reader.onerror = function() {

            showAppNotification(
                "Image Error",
                "Unable to read the selected image.",
                "⚠️"
            );

            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";

        };

        reader.readAsDataURL(imageFile);

    } else {

        // No image field sent, so backend keeps the old image

        saveReport(undefined);

    }

});


// =====================================
// 15. HANDLE REPORT CARD BUTTONS
// =====================================

myReportsGrid?.addEventListener("click", function(event) {

    // RETRY REPORTS

    if (event.target.closest("#retryReportsButton")) {

        fetchMyReports();
        return;

    }


    // VIEW REPORT

    const viewButton = event.target.closest(
        "[data-view-report]"
    );

    if (viewButton) {

        viewReport(viewButton.dataset.viewReport);
        return;

    }


    // EDIT REPORT

    const editButton = event.target.closest(
        "[data-edit-report]"
    );

    if (editButton) {

        editReport(editButton.dataset.editReport);
        return;

    }


    // DELETE REPORT

    const deleteButton = event.target.closest(
        "[data-delete-report]"
    );

    if (deleteButton) {

        deleteReport(deleteButton.dataset.deleteReport);
        return;

    }

});


// =====================================
// 16. INITIALIZE MY REPORTS PAGE
// =====================================

if (currentStudent && reportsToken) {
    fetchMyReports();
}
