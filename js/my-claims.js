
 // =========================================
 // LOSTLINK - MY CLAIMS PAGE
 // FULL MONGODB INTEGRATION
 // =========================================


 // =========================================
 // 1. AUTHENTICATION
 // =========================================

const currentStudent = JSON.parse(
    sessionStorage.getItem("loggedInStudent") || "null"
);

const claimsToken = sessionStorage.getItem("authToken");

const CLAIMS_API = `${API_BASE_URL}/api/claims`;

const claimsGrid = document.getElementById("myClaimsGrid");


if (!currentStudent || !claimsToken) {

    sessionStorage.setItem("loginRequired", "true");
    window.location.replace("login.html");

}


// =========================================
// 2. HTML SECURITY HELPER
// =========================================

function escapeClaimText(value) {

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


// =========================================
// 3. FORMAT DATE
// =========================================

function formatClaimDate(date) {

    if (!date) return "Date not available";

    const parsedDate = new Date(date);

    if (isNaN(parsedDate.getTime())) {
        return "Date not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// =========================================
// 4. UPDATE CLAIM STATISTICS
// =========================================

function updateMyClaimStats(claims) {

    const total = claims.length;

    const pending = claims.filter(
        claim => claim.status === "Pending"
    ).length;

    const approved = claims.filter(
        claim => claim.status === "Approved"
    ).length;

    const rejected = claims.filter(
        claim => claim.status === "Rejected"
    ).length;


    const totalElement = document.getElementById("myTotalClaims");
    const pendingElement = document.getElementById("myPendingClaims");
    const approvedElement = document.getElementById("myApprovedClaims");
    const rejectedElement = document.getElementById("myRejectedClaims");


    if (totalElement) totalElement.textContent = total;

    if (pendingElement) pendingElement.textContent = pending;

    if (approvedElement) approvedElement.textContent = approved;

    if (rejectedElement) rejectedElement.textContent = rejected;

}


// =========================================
// 5. DISPLAY CLAIM CARDS
// =========================================

function displayMyClaims(claims) {

    if (!claimsGrid) return;

    updateMyClaimStats(claims);

    if (claims.length === 0) {

        claimsGrid.innerHTML = `
            <div class="my-claims-empty">

                <span>📭</span>

                <h3>No Claim Requests Yet</h3>

                <p>Your submitted claim requests will appear here.</p>

                <a href="explore.html">
                    Explore Found Items →
                </a>

            </div>
        `;

        return;

    }


    // Latest claims first

    const sortedClaims = [...claims].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );


    claimsGrid.innerHTML = sortedClaims.map(function(claim) {

        const status = claim.status || "Pending";

        let statusClass = "pending";

        if (status === "Approved") {
            statusClass = "approved";
        } else if (status === "Rejected") {
            statusClass = "rejected";
        }


        return `

            <div class="my-claim-card">

                <div class="my-claim-card-top">

                    <span class="my-claim-status ${statusClass}">
                        ${escapeClaimText(status)}
                    </span>

                    <span class="my-claim-date">
                        ${formatClaimDate(claim.createdAt)}
                    </span>

                </div>


                <div class="my-claim-card-content">

                    <p class="my-claim-label">
                        ITEM CLAIMED
                    </p>

                    <h3>
                        ${escapeClaimText(claim.itemName)}
                    </h3>


                    <div class="my-claim-info">

                        <p>
                            <strong>Reported by:</strong>
                            ${escapeClaimText(claim.reporterName)}
                        </p>

                        <p>
                            <strong>Your Contact:</strong>
                            ${escapeClaimText(claim.claimantPhone)}
                        </p>

                    </div>


                    <div class="my-claim-explanation">

                        <h4>Your Explanation</h4>

                        <p>
                            ${escapeClaimText(claim.explanation)}
                        </p>

                    </div>


                    ${
                        status === "Rejected" && claim.rejectionReason

                        ? `
                            <div class="my-claim-explanation">
                                <h4>Rejection Reason</h4>
                                <p>
                                    ${escapeClaimText(claim.rejectionReason)}
                                </p>
                            </div>
                        `

                        : ""
                    }


                    <div class="my-claim-footer">

                        <span>
                            Claim ID: ${escapeClaimText(claim._id)}
                        </span>

                        <span>
                            ${escapeClaimText(status)}
                        </span>

                    </div>

                </div>

            </div>

        `;

    }).join("");

}


// =========================================
// 6. FETCH MY CLAIMS FROM MONGODB
// GET /api/claims/my
// =========================================

async function fetchMyClaims() {

    if (!claimsGrid) return;

    claimsGrid.innerHTML = `
        <div class="my-claims-empty">

            <span>⏳</span>

            <h3>Loading Your Claims...</h3>

            <p>Please wait while we fetch your requests.</p>

        </div>
    `;


    try {

        const response = await fetch(
            `${CLAIMS_API}/my`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${claimsToken}`
                }
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.message || "Unable to load your claims."
            );

        }


        const myClaims = data.claims || [];

        displayMyClaims(myClaims);


    } catch (error) {

        console.error("My Claims Error:", error);

        claimsGrid.innerHTML = `
            <div class="my-claims-empty">

                <span>⚠️</span>

                <h3>Unable to Load Claims</h3>

                <p>
                    ${escapeClaimText(error.message)}
                </p>

                <button
                    type="button"
                    id="retryMyClaims">
                    Try Again
                </button>

            </div>
        `;

    }

}


// =========================================
// 7. RETRY BUTTON
// =========================================

claimsGrid?.addEventListener("click", function(event) {

    const retryButton = event.target.closest("#retryMyClaims");

    if (retryButton) {
        fetchMyClaims();
    }

});


// =========================================
// 8. INITIALIZE MY CLAIMS PAGE
// =========================================

if (currentStudent && claimsToken) {

    fetchMyClaims();

}
