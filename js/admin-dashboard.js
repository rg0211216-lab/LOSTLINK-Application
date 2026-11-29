
/* =========================================
   LOSTLINK - ADMIN DASHBOARD
========================================= */

// 1. GET AUTHENTICATION DETAILS

const adminStudent = JSON.parse(
    sessionStorage.getItem("loggedInStudent") || "null"
);

const authToken = sessionStorage.getItem("authToken");

// Base URL from config.js
const ADMIN_API = `${API_BASE_URL}/api`;


// 2. CHECK ADMIN AUTHENTICATION

if (!adminStudent || adminStudent.role !== "admin" || !authToken) {
    window.location.replace("login.html");
}


// 3. API HELPER

async function adminAPI(url) {

    const response = await fetch(url, {
        method: "GET",
        headers: {
            "Authorization": `Bearer ${authToken}`
        }
    });

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
        sessionStorage.clear();
        window.location.replace("login.html");
        throw new Error("Admin access denied.");
    }

    if (!response.ok) {
        throw new Error(data.message || "Unable to fetch data.");
    }

    return data;
}


// 4. HTML ESCAPE HELPER

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });

}


// 5. FORMAT DATE

function formatDate(date) {

    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN");
}


// 6. LOAD ADMIN DASHBOARD DATA

async function loadAdminDashboard() {

    try {

        const [
            studentsData,
            reportsData,
            claimsData,
            messagesData
        ] = await Promise.all([

            adminAPI(`${ADMIN_API}/admin/students`),
            adminAPI(`${ADMIN_API}/reports/admin/all`),
            adminAPI(`${ADMIN_API}/admin/claims`),
            adminAPI(`${ADMIN_API}/admin/messages`)

        ]);

        const students = studentsData.students || [];
        const reports = reportsData.reports || [];
        const claims = claimsData.claims || [];
        const messages = messagesData.messages || [];


        // UPDATE STATISTICS

        const totalStudents = document.getElementById("totalStudents");
        const totalReports = document.getElementById("totalReports");
        const totalClaims = document.getElementById("totalClaims");
        const totalMessages = document.getElementById("totalMessages");

        if (totalStudents) totalStudents.textContent = students.length;
        if (totalReports) totalReports.textContent = reports.length;
        if (totalClaims) totalClaims.textContent = claims.length;
        if (totalMessages) totalMessages.textContent = messages.length;


        // DISPLAY STUDENTS

        const studentsTable = document.getElementById("studentsTableBody");

        if (studentsTable) {

            studentsTable.innerHTML = students.length === 0
                ? `<tr><td colspan="4">No students registered yet.</td></tr>`
                : students.map(student => `
                    <tr>
                        <td>${escapeHTML(student.fullName)}</td>
                        <td>${escapeHTML(student.email)}</td>
                        <td>${escapeHTML(student.college)}</td>
                        <td>${escapeHTML(student.studentId)}</td>
                    </tr>
                `).join("");

        }


        // DISPLAY REPORTS

        const reportsTable = document.getElementById("adminReportsTableBody");

        if (reportsTable) {

            reportsTable.innerHTML = reports.length === 0
                ? `<tr><td colspan="5">No reports available.</td></tr>`
                : reports.map(report => `
                    <tr>
                        <td>${escapeHTML(report.itemName)}</td>
                        <td>${escapeHTML(report.category)}</td>
                        <td>${escapeHTML(report.itemType)}</td>
                        <td>${escapeHTML(report.studentName)}</td>
                        <td>${escapeHTML(report.status)}</td>
                    </tr>
                `).join("");

        }


        // DISPLAY CONTACT MESSAGES

        const messagesTable = document.getElementById("adminMessagesTableBody");

        if (messagesTable) {

            messagesTable.innerHTML = messages.length === 0
                ? `<tr><td colspan="4">No contact messages available.</td></tr>`
                : messages.map(message => `
                    <tr>
                        <td>${escapeHTML(message.name)}</td>
                        <td>${escapeHTML(message.email)}</td>
                        <td>${escapeHTML(message.subject)}</td>
                        <td>${formatDate(message.createdAt)}</td>
                    </tr>
                `).join("");

        }

    } catch (error) {

        console.error("Admin Dashboard Error:", error);

        showAppNotification(
            "Dashboard Error",
            error.message || "Unable to load admin dashboard data.",
            "⚠️"
        );

    }

}


// 7. ADMIN LOGOUT

const adminLogout = document.getElementById("adminLogout");

if (adminLogout) {

    adminLogout.addEventListener("click", function() {

        sessionStorage.clear();
        sessionStorage.setItem("logoutSuccess", "true");

        window.location.replace("login.html");

    });

}


// 8. CLAIM DATA STORAGE

window.adminClaimsData = [];


// 9. LOAD ALL ADMIN CLAIMS

async function loadAdminClaims() {

    const table = document.getElementById("adminClaimsTableBody");

    try {

        if (!table) return;

        table.innerHTML = `
            <tr>
                <td colspan="6">Loading claims...</td>
            </tr>
        `;

        const data = await adminAPI(
            `${ADMIN_API}/claims/admin/all`
        );

        const claims = data.claims || [];

        window.adminClaimsData = claims;


        // UPDATE CLAIM STATISTICS

        const totalClaims = document.getElementById("adminTotalClaims");
        const pendingClaims = document.getElementById("adminPendingClaims");
        const approvedClaims = document.getElementById("adminApprovedClaims");
        const rejectedClaims = document.getElementById("adminRejectedClaims");

        if (totalClaims) {
            totalClaims.textContent = claims.length;
        }

        if (pendingClaims) {
            pendingClaims.textContent =
                claims.filter(c => c.status === "Pending").length;
        }

        if (approvedClaims) {
            approvedClaims.textContent =
                claims.filter(c => c.status === "Approved").length;
        }

        if (rejectedClaims) {
            rejectedClaims.textContent =
                claims.filter(c => c.status === "Rejected").length;
        }


        // EMPTY CLAIMS

        if (claims.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="6">No claims available.</td>
                </tr>
            `;

            return;
        }


        // DISPLAY CLAIMS

        table.innerHTML = claims.map(claim => {

            const statusClass = String(claim.status || "")
                .toLowerCase();

            return `
                <tr>

                    <td>${escapeHTML(claim.itemName)}</td>

                    <td>${escapeHTML(claim.claimantName)}</td>

                    <td>${escapeHTML(claim.claimantEmail)}</td>

                    <td>${escapeHTML(claim.claimantPhone)}</td>

                    <td>
                        <span class="claim-status ${escapeHTML(statusClass)}">
                            ${escapeHTML(claim.status)}
                        </span>
                    </td>

                    <td>

                        <button
                            class="claim-view-btn"
                            data-action="view"
                            data-id="${escapeHTML(claim._id)}">
                            View
                        </button>

                        ${
                            claim.status === "Pending"
                            ? `
                                <button
                                    class="claim-approve-btn"
                                    data-action="approve"
                                    data-id="${escapeHTML(claim._id)}">
                                    Approve
                                </button>

                                <button
                                    class="claim-reject-btn"
                                    data-action="reject"
                                    data-id="${escapeHTML(claim._id)}">
                                    Reject
                                </button>
                            `
                            : ""
                        }

                    </td>

                </tr>
            `;

        }).join("");


    } catch (error) {

        console.error("Admin Claims Error:", error);

        if (table) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">Unable to load claims.</td>
                </tr>
            `;
        }

        showAppNotification(
            "Claims Error",
            error.message || "Unable to fetch claims.",
            "⚠️"
        );

    }

}


// 10. VIEW CLAIM DETAILS

function viewAdminClaim(claimId) {

    const claim = window.adminClaimsData.find(
        c => c._id === claimId
    );

    if (!claim) return;

    showClaimDetailsModal(claim);

}


// 11. REVIEW CLAIM

function reviewAdminClaim(claimId, action) {

    const claim = window.adminClaimsData.find(
        c => c._id === claimId
    );

    if (!claim || claim.status !== "Pending") return;


    // APPROVE CLAIM

    if (action === "Approved") {

        showConfirmationNotification(
            "Approve Claim?",
            "Are you sure you want to approve this claim? The item will be marked as resolved.",

            async function() {
                await submitAdminClaimReview(claimId, "Approved");
            },

            "Confirm Approval"
        );

    }


    // REJECT CLAIM

    else if (action === "Rejected") {

        showClaimRejectionModal(async function(reason) {

            await submitAdminClaimReview(
                claimId,
                "Rejected",
                reason
            );

        });

    }

}


// 12. SUBMIT CLAIM REVIEW TO BACKEND

async function submitAdminClaimReview(
    claimId,
    action,
    rejectionReason = ""
) {

    try {

        const response = await fetch(
            `${ADMIN_API}/claims/admin/${encodeURIComponent(claimId)}/review`,
            {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`
                },

                body: JSON.stringify({
                    action,
                    rejectionReason
                })
            }
        );

        const data = await response.json();

        if (response.status === 401 || response.status === 403) {
            sessionStorage.clear();
            window.location.replace("login.html");
            return;
        }

        if (!response.ok) {
            throw new Error(data.message || "Unable to review claim.");
        }


        // REFRESH CLAIMS AND DASHBOARD

        await Promise.all([
            loadAdminClaims(),
            loadAdminDashboard()
        ]);


        showAppNotification(
            "Success",
            data.message,
            "✅"
        );


    } catch (error) {

        console.error("Claim Review Error:", error);

        showAppNotification(
            "Review Error",
            error.message || "Unable to review claim.",
            "⚠️"
        );

    }

}


// 13. CLAIM TABLE BUTTON EVENTS

const adminClaimsTable = document.getElementById(
    "adminClaimsTableBody"
);

if (adminClaimsTable) {

    adminClaimsTable.addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const claimId = button.dataset.id;
        const action = button.dataset.action;


        if (action === "view") {
            viewAdminClaim(claimId);
        }

        else if (action === "approve") {
            reviewAdminClaim(claimId, "Approved");
        }

        else if (action === "reject") {
            reviewAdminClaim(claimId, "Rejected");
        }

    });

}


// 14. START ADMIN DASHBOARD

if (adminStudent && adminStudent.role === "admin" && authToken) {

    loadAdminDashboard();
    loadAdminClaims();

}
