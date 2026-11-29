
// =========================================
// LOSTLINK - ITEM DETAILS SYSTEM
// MONGODB INTEGRATION
// =========================================


// =========================================
// 1. GET ITEM ID FROM URL
// =========================================

const urlParams = new URLSearchParams(window.location.search);
const itemId = urlParams.get("id");

const detailsContainer = document.querySelector(".details_container");


// =========================================
// 2. HTML SECURITY HELPER
// =========================================

function escapeDetailsHTML(value) {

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
// 3. FETCH SINGLE REPORT FROM MONGODB
// =========================================

async function fetchItemDetails() {

    try {

        if (!itemId) {
            throw new Error("Item ID is missing.");
        }

        const response = await fetch(
            `${API_BASE_URL}/api/reports/${encodeURIComponent(itemId)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load item details.");
        }

        displayItemDetails(data.report);

    } catch (error) {

        console.error("Item Details Error:", error);

        if (detailsContainer) {

            detailsContainer.innerHTML = `
                <div class="explore_empty">
                    <h3>Item Not Found</h3>
                    <p>${escapeDetailsHTML(error.message)}</p>
                    <a href="explore.html">Back to Explore</a>
                </div>
            `;

        }

    }

}


// =========================================
// 4. DISPLAY ITEM INFORMATION
// =========================================

function displayItemDetails(selectedReport) {

    if (!selectedReport) {
        throw new Error("Item details were not found.");
    }

    const itemType = String(selectedReport.itemType || "").toLowerCase();


    // =========================================
    // ITEM IMAGE
    // =========================================

    const detailsMainImage = document.getElementById("detailsMainImage");
    const detailsEmoji = document.getElementById("detailsEmoji");

    if (selectedReport.image && detailsMainImage) {

        detailsMainImage.innerHTML = `
            <span class="details_status ${escapeDetailsHTML(itemType)}_status" id="detailsStatus">
                ${escapeDetailsHTML(itemType.toUpperCase())} ITEM
            </span>

            <img
                src="${escapeDetailsHTML(selectedReport.image)}"
                alt="${escapeDetailsHTML(selectedReport.itemName)}"
                style="width:100%; height:100%; object-fit:cover; border-radius:15px;"
            >
        `;

    } else if (detailsEmoji) {

        detailsEmoji.textContent = "📦";

    }


    // =========================================
    // ITEM INFORMATION
    // =========================================

    document.getElementById("detailsCategory").textContent =
        String(selectedReport.category || "").toUpperCase();

    document.getElementById("detailsItemName").textContent =
        selectedReport.itemName || "";

    document.getElementById("detailsDescription").textContent =
        selectedReport.description || "";

    document.getElementById("detailsLocation").textContent =
        selectedReport.location || "";

    document.getElementById("detailsDate").textContent =
        selectedReport.itemDate || "";

    document.getElementById("detailsCategoryInfo").textContent =
        selectedReport.category || "";

    document.getElementById("detailsReportId").textContent =
        "LL-" + selectedReport._id;


    // =========================================
    // 5. STUDENT CONTACT INFORMATION
    // =========================================

    document.getElementById("detailsStudentName").textContent =
        selectedReport.studentName || "";

    document.getElementById("detailsAvatar").textContent =
        (selectedReport.studentName || "S").trim().charAt(0).toUpperCase();

    document.getElementById("detailsEmail").textContent =
        "✉️ " + (selectedReport.email || "Not provided");

    document.getElementById("detailsPhone").textContent =
        "📞 " + (selectedReport.phone || "Not provided");


    // CONTACT BUTTON

    const contactButton = document.getElementById("contactButton");

    if (selectedReport.email && contactButton) {

        contactButton.href =
            "mailto:" + encodeURIComponent(selectedReport.email);

    } else if (contactButton) {

        contactButton.style.display = "none";

    }


    // =========================================
    // 6. CLAIM ITEM SYSTEM
    // =========================================

    const claimSection = document.getElementById("claimSection");
    const claimItemButton = document.getElementById("claimItemButton");

    const claimModal = document.getElementById("claimModal");
    const claimForm = document.getElementById("claimForm");

    const closeClaimModal = document.getElementById("closeClaimModal");
    const cancelClaim = document.getElementById("cancelClaim");


    // SHOW CLAIM SECTION ONLY FOR FOUND ITEMS

    if (itemType === "found") {

        if (claimSection) {
            claimSection.style.display = "block";
        }

    } else {

        if (claimSection) {
            claimSection.style.display = "none";
        }

        return;

    }


    // GET LOGGED-IN STUDENT

    function getLoggedInStudent() {

        try {

            return JSON.parse(
                sessionStorage.getItem("loggedInStudent") || "null"
            );

        } catch (error) {

            return null;

        }

    }


    // =========================================
    // 7. OPEN CLAIM MODAL WITH BACKEND CHECK
    // =========================================

    claimItemButton?.addEventListener("click", async function() {

        const currentStudent = getLoggedInStudent();
        const authToken = sessionStorage.getItem("authToken");


        // CHECK LOGIN

        if (!currentStudent || !authToken) {

            showLoginRequired();
            return;

        }


        // PREVENT CLAIMING OWN ITEM

        if (
            currentStudent.email?.toLowerCase() ===
            selectedReport.email?.toLowerCase()
        ) {

            showAppNotification(
                "Cannot Claim Your Own Item",
                "You cannot submit a claim request for an item reported by you.",
                "⚠️"
            );

            return;

        }


        claimItemButton.disabled = true;


        try {

            // CHECK PENDING CLAIM FROM BACKEND

            const response = await fetch(
                `${API_BASE_URL}/api/claims/check/${encodeURIComponent(selectedReport._id)}`,
                {
                    method: "GET",

                    headers: {
                        "Authorization": `Bearer ${authToken}`
                    }
                }
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message || "Unable to check claim status."
                );

            }


            // PREVENT DUPLICATE CLAIM

            if (data.hasPendingClaim) {

                showAppNotification(
                    "Claim Already Submitted",
                    "You already have a pending claim for this item.",
                    "⏳"
                );

                return;

            }


            // AUTO-FILL STUDENT INFORMATION

            document.getElementById("claimStudentName").value =
                currentStudent.fullName || "";

            document.getElementById("claimStudentEmail").value =
                currentStudent.email || "";


            // OPEN CLAIM MODAL

            claimModal?.classList.add("active");


        } catch (error) {

            console.error("Claim Check Error:", error);

            showAppNotification(
                "Unable to Check Claim",
                error.message || "Please try again.",
                "⚠️"
            );

        } finally {

            claimItemButton.disabled = false;

        }

    });


    // =========================================
    // 8. CLOSE CLAIM MODAL
    // =========================================

    function closeClaimRequestModal() {

        claimModal?.classList.remove("active");

    }


    closeClaimModal?.addEventListener(
        "click",
        closeClaimRequestModal
    );

    cancelClaim?.addEventListener(
        "click",
        closeClaimRequestModal
    );


    // CLOSE MODAL WHEN CLICKING OUTSIDE

    claimModal?.addEventListener("click", function(event) {

        if (event.target === claimModal) {
            closeClaimRequestModal();
        }

    });


    // =========================================
    // 9. SUBMIT CLAIM REQUEST TO BACKEND
    // =========================================

    claimForm?.addEventListener("submit", async function(event) {

        event.preventDefault();

        const currentStudent = getLoggedInStudent();
        const authToken = sessionStorage.getItem("authToken");


        if (!currentStudent || !authToken) {

            closeClaimRequestModal();
            showLoginRequired();
            return;

        }


        // GET FORM VALUES

        const phone = document.getElementById(
            "claimStudentPhone"
        ).value.trim();

        const explanation = document.getElementById(
            "claimExplanation"
        ).value.trim();


        // PHONE VALIDATION

        if (!/^[0-9]{10}$/.test(phone)) {

            showAppNotification(
                "Invalid Phone Number",
                "Please enter a valid 10-digit phone number.",
                "⚠️"
            );

            return;

        }


        // EXPLANATION VALIDATION

        if (explanation.length < 20) {

            showAppNotification(
                "More Details Required",
                "Please explain why this item belongs to you in at least 20 characters.",
                "⚠️"
            );

            return;

        }


        // PREVENT CLAIMING OWN ITEM

        if (
            currentStudent.email?.toLowerCase() ===
            selectedReport.email?.toLowerCase()
        ) {

            showAppNotification(
                "Invalid Claim",
                "You cannot claim your own reported item.",
                "⚠️"
            );

            closeClaimRequestModal();
            return;

        }


        // SUBMIT CLAIM TO MONGODB BACKEND

        const submitButton = claimForm.querySelector(
            'button[type="submit"]'
        );


        try {

            if (submitButton) {

                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";

            }


            const response = await fetch(
                `${API_BASE_URL}/api/claims`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${authToken}`
                    },

                    body: JSON.stringify({
                        reportId: selectedReport._id,
                        phone: phone,
                        explanation: explanation
                    })

                }
            );


            const data = await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message || "Unable to submit claim request."
                );

            }


            // RESET AND CLOSE FORM

            claimForm.reset();
            closeClaimRequestModal();


            // SUCCESS NOTIFICATION

            showAppNotification(
                "Claim Submitted Successfully!",
                "Your claim request has been sent to the item reporter. You can check its status later.",
                "🎉"
            );


        } catch (error) {

            console.error("Claim Submission Error:", error);

            showAppNotification(
                "Unable to Submit Claim",
                error.message || "Your claim could not be submitted. Please try again.",
                "⚠️"
            );

        } finally {

            if (submitButton) {

                submitButton.disabled = false;
                submitButton.textContent = "Submit Claim";

            }

        }

    });

}


// =========================================
// 10. INITIALIZE ITEM DETAILS PAGE
// =========================================

fetchItemDetails();
