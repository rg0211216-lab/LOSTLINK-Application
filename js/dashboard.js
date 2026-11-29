
// ==================================
// LOSTLINK - DASHBOARD SYSTEM
// FULL MONGODB INTEGRATION
// ==================================


// ==================================
// 1. DASHBOARD ACCESS PROTECTION
// ==================================

const dashboardStudent = JSON.parse(
    sessionStorage.getItem("loggedInStudent") || "null"
);

const dashboardToken = sessionStorage.getItem("authToken");

if (!dashboardStudent || !dashboardToken) {

    sessionStorage.setItem("loginRequired", "true");
    window.location.replace("login.html");

}


// ==================================
// 2. LOGIN SUCCESS NOTIFICATION
// ==================================

if (sessionStorage.getItem("loginSuccess") === "true") {

    sessionStorage.removeItem("loginSuccess");

    showAppNotification(
        "Welcome to LostLink!",
        "You have logged in successfully.",
        "🎉"
    );

}


// ==================================
// 3. HTML SECURITY HELPER
// ==================================

function escapeDashboardHTML(value) {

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


// ==================================
// 4. DYNAMIC DASHBOARD INFORMATION
// ==================================

if (dashboardStudent) {

    document.getElementById("welcomeStudentName").textContent =
        dashboardStudent.fullName || "Student";

    document.getElementById("profileStudentName").textContent =
        dashboardStudent.fullName || "Student";

    document.getElementById("profileStudentEmail").textContent =
        dashboardStudent.email || "";

    document.getElementById("profileAvatar").textContent =
        (dashboardStudent.fullName || "S")
            .trim()
            .charAt(0)
            .toUpperCase();

}


// ==================================
// 5. DASHBOARD REPORT ELEMENTS
// ==================================

const recentReportsTable = document.getElementById(
    "dashboardRecentReports"
);

let dashboardStudentReports = [];


// ==================================
// 6. UPDATE REPORT STATISTICS
// ==================================

function updateReportStatistics(reports) {

    const totalReports = reports.length;

    const lostReports = reports.filter(
        report => report.itemType === "Lost"
    ).length;

    const foundReports = reports.filter(
        report => report.itemType === "Found"
    ).length;

    const resolvedReports = reports.filter(
        report => report.status === "Resolved"
    ).length;


    document.getElementById("totalReports").textContent =
        totalReports;

    document.getElementById("lostReports").textContent =
        lostReports;

    document.getElementById("foundReports").textContent =
        foundReports;

    document.getElementById("resolvedReports").textContent =
        resolvedReports;

}


// ==================================
// 7. DISPLAY RECENT REPORTS
// ==================================

function displayDashboardRecentReports() {

    if (!recentReportsTable) return;

    const latestReports = [...dashboardStudentReports]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 3);

    if (latestReports.length === 0) {

        recentReportsTable.innerHTML = `
            <tr>
                <td colspan="5">No reports submitted yet.</td>
            </tr>
        `;

        return;
    }

    recentReportsTable.innerHTML = latestReports.map(report => {

        const reportTypeClass =
            String(report.itemType).toLowerCase() === "lost"
                ? "type-lost"
                : "type-found";

        const statusClass =
            report.status === "Resolved"
                ? "status-resolved"
                : "status-pending";

        return `
            <tr>
                <td>${escapeDashboardHTML(report.itemName)}</td>

                <td>${escapeDashboardHTML(report.category)}</td>

                <td>
                    <span class="${reportTypeClass}">
                        ${escapeDashboardHTML(report.itemType)}
                    </span>
                </td>

                <td>${escapeDashboardHTML(report.itemDate)}</td>

                <td>
                    <span class="${statusClass}">
                        ${escapeDashboardHTML(report.status)}
                    </span>
                </td>
            </tr>
        `;

    }).join("");

}


// ==================================
// 8. FETCH MY REPORTS FROM MONGODB
// GET /api/reports/my
// ==================================

async function fetchDashboardReports() {

    if (!recentReportsTable) return;

    recentReportsTable.innerHTML = `
        <tr>
            <td colspan="5">Loading your reports...</td>
        </tr>
    `;

    try {

        const response = await fetch(
            "http://localhost:5000/api/reports/my",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${dashboardToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Unable to load your reports."
            );

        }

        dashboardStudentReports = data.reports || [];

        updateReportStatistics(dashboardStudentReports);

        displayDashboardRecentReports();

    } catch (error) {

        console.error("Dashboard Reports Error:", error);

        document.getElementById("totalReports").textContent = "0";
        document.getElementById("lostReports").textContent = "0";
        document.getElementById("foundReports").textContent = "0";
        document.getElementById("resolvedReports").textContent = "0";

        recentReportsTable.innerHTML = `
            <tr>
                <td colspan="5">
                    Unable to load reports.
                    ${escapeDashboardHTML(error.message)}
                </td>
            </tr>
        `;

    }

}


// ==================================
// 9. CLAIM REQUEST SYSTEM - MONGODB
// ==================================

const claimRequestsContainer = document.getElementById(
    "claimRequestsContainer"
);

let dashboardClaimRequests = [];


// ==================================
// 10. UPDATE CLAIM STATISTICS
// ==================================

function updateClaimStatistics(claimRequests) {

    const pendingCount = claimRequests.filter(
        request => request.status === "Pending"
    ).length;

    const approvedCount = claimRequests.filter(
        request => request.status === "Approved"
    ).length;

    const rejectedCount = claimRequests.filter(
        request => request.status === "Rejected"
    ).length;


    document.getElementById("pendingClaimsCount").textContent =
        pendingCount;

    document.getElementById("approvedClaimsCount").textContent =
        approvedCount;

    document.getElementById("rejectedClaimsCount").textContent =
        rejectedCount;

}


// ==================================
// 11. DISPLAY RECEIVED CLAIM REQUESTS
// ==================================

function displayReceivedClaimRequests() {

    if (!claimRequestsContainer) return;

    updateClaimStatistics(dashboardClaimRequests);

    if (dashboardClaimRequests.length === 0) {

        claimRequestsContainer.innerHTML = `
            <div class="claims-empty">
                <span>📭</span>
                <h3>No Claim Requests Yet</h3>
                <p>
                    Requests for your found items will appear here.
                </p>
            </div>
        `;

        return;
    }

    const sortedClaims = [...dashboardClaimRequests].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    claimRequestsContainer.innerHTML = sortedClaims.map(request => {

        const statusClass =
            request.status === "Approved"
                ? "claim-approved"
                : request.status === "Rejected"
                    ? "claim-rejected"
                    : "claim-pending";

        const statusText = escapeDashboardHTML(request.status);

        const claimId = escapeDashboardHTML(request._id);

        return `

            <div class="claim-request-card">

                <div class="claim-request-header">

                    <h3>${escapeDashboardHTML(request.itemName)}</h3>

                    <span class="claim-request-status ${statusClass}">
                        ${statusText}
                    </span>

                </div>

                <div class="claimant-info">

                    <p>
                        <strong>Claimant:</strong>
                        ${escapeDashboardHTML(request.claimantName)}
                    </p>

                    <p>
                        <strong>Email:</strong>
                        ${escapeDashboardHTML(request.claimantEmail)}
                    </p>

                    <p>
                        <strong>Phone:</strong>
                        ${escapeDashboardHTML(request.claimantPhone)}
                    </p>

                    <p>
                        <strong>Request Date:</strong>
                        ${request.createdAt
                            ? escapeDashboardHTML(
                                new Date(request.createdAt).toLocaleDateString()
                              )
                            : "Not available"}
                    </p>

                </div>

                <div class="claim-explanation">

                    <h4>Ownership Explanation</h4>

                    <p>
                        ${escapeDashboardHTML(request.explanation)}
                    </p>

                </div>

                ${
                    request.status === "Pending"

                    ? `
                        <div class="claim-actions">

                            <button
                                type="button"
                                class="approve-claim-btn"
                                data-claim-action="approve"
                                data-claim-id="${claimId}">
                                ✓ Approve
                            </button>

                            <button
                                type="button"
                                class="reject-claim-btn"
                                data-claim-action="reject"
                                data-claim-id="${claimId}">
                                ✕ Reject
                            </button>

                        </div>
                    `

                    : `
                        <div class="claim-reviewed-message">
                            This request has been ${statusText.toLowerCase()}.
                        </div>
                    `
                }

            </div>

        `;

    }).join("");

}


// ==================================
// 12. FETCH RECEIVED CLAIMS
// ==================================

async function fetchReceivedClaimRequests() {

    if (!claimRequestsContainer) return;

    claimRequestsContainer.innerHTML = `
        <div class="claims-empty">
            <span>⏳</span>
            <h3>Loading Claim Requests...</h3>
            <p>Please wait.</p>
        </div>
    `;

    try {

        const response = await fetch(
            "http://localhost:5000/api/claims/received",
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${dashboardToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Unable to load claim requests."
            );

        }

        dashboardClaimRequests = data.claims || [];

        displayReceivedClaimRequests();

    } catch (error) {

        console.error("Received Claims Error:", error);

        claimRequestsContainer.innerHTML = `
            <div class="claims-empty">
                <span>⚠️</span>
                <h3>Unable to Load Claims</h3>
                <p>${escapeDashboardHTML(error.message)}</p>

                <button
                    type="button"
                    id="retryClaimsButton"
                    class="approve-claim-btn">
                    Try Again
                </button>
            </div>
        `;

    }

}


// ==================================
// 13. APPROVE / REJECT CLAIM REQUESTS
// ==================================

if (claimRequestsContainer) {

    claimRequestsContainer.addEventListener("click", function(event) {

        if (event.target.closest("#retryClaimsButton")) {
            fetchReceivedClaimRequests();
            return;
        }

        const actionButton = event.target.closest("[data-claim-action]");

        if (!actionButton) return;

        const action = actionButton.dataset.claimAction;
        const claimId = actionButton.dataset.claimId;

        const selectedClaim = dashboardClaimRequests.find(
            request => String(request._id) === String(claimId)
        );

        if (!selectedClaim) {

            showAppNotification(
                "Request Not Found",
                "This claim request could not be found.",
                "⚠️"
            );

            fetchReceivedClaimRequests();
            return;
        }

        if (selectedClaim.status !== "Pending") {

            showAppNotification(
                "Already Reviewed",
                "This claim request has already been reviewed.",
                "⚠️"
            );

            fetchReceivedClaimRequests();
            return;
        }

        const newStatus =
            action === "approve" ? "Approved" : "Rejected";


        showConfirmationNotification(

            action === "approve"
                ? "Approve Claim Request?"
                : "Reject Claim Request?",

            action === "approve"
                ? "Approving this request will mark the found item as Resolved and reject other pending claims for this item. Continue?"
                : "Are you sure you want to reject this claim request?",

            async function() {

                const latestClaim = dashboardClaimRequests.find(
                    request => String(request._id) === String(claimId)
                );

                if (!latestClaim || latestClaim.status !== "Pending") {

                    showAppNotification(
                        "Request Already Updated",
                        "This claim request has already been reviewed.",
                        "⚠️"
                    );

                    await fetchReceivedClaimRequests();
                    return;
                }

                const card = actionButton.closest(".claim-request-card");

                const buttons = card
                    ? card.querySelectorAll("button[data-claim-action]")
                    : [];

                buttons.forEach(button => {
                    button.disabled = true;
                });


                try {

                    const response = await fetch(
                        `http://localhost:5000/api/claims/${encodeURIComponent(claimId)}/review`,
                        {
                            method: "PATCH",

                            headers: {
                                "Content-Type": "application/json",
                                "Authorization": `Bearer ${dashboardToken}`
                            },

                            body: JSON.stringify({
                                action: newStatus
                            })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {

                        throw new Error(
                            data.message || "Unable to review claim."
                        );

                    }

                    await fetchReceivedClaimRequests();

                    // Refresh report statistics after approval
                    if (action === "approve") {
                        await fetchDashboardReports();
                    }

                    showAppNotification(
                        action === "approve"
                            ? "Claim Approved!"
                            : "Claim Rejected!",

                        action === "approve"
                            ? "The item has been marked as Resolved. Other pending claims have been rejected."
                            : "The claim request has been rejected successfully.",

                        action === "approve" ? "✅" : "❌"
                    );

                } catch (error) {

                    console.error("Claim Review Error:", error);

                    showAppNotification(
                        "Unable to Update Claim",
                        error.message || "Please try again.",
                        "⚠️"
                    );

                    await fetchReceivedClaimRequests();

                }

            },

            action === "approve" ? "Approve" : "Reject"

        );

    });

}


// ==================================
// 14. INITIALIZE DASHBOARD
// ==================================

if (dashboardStudent && dashboardToken) {

    fetchDashboardReports();

    fetchReceivedClaimRequests();

}
