
// =====================================
// LOSTLINK - HOMEPAGE RECENT ITEMS
// MONGODB INTEGRATION
// =====================================


// =====================================
// 1. API CONFIGURATION
// =====================================

const RECENT_REPORTS_API = "http://localhost:5000/api/reports";

const recentItemsContainer = document.getElementById(
    "recentItemsContainer"
);


// =====================================
// 2. HTML SECURITY HELPER
// =====================================

function escapeRecentHTML(value) {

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
// 3. FORMAT REPORT DATE
// =====================================

function formatRecentDate(date) {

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


// =====================================
// 4. DISPLAY RECENT REPORTS
// =====================================

function displayRecentItems(reports) {

    if (!recentItemsContainer) return;


    // Sort latest reports first
    const recentReports = [...reports]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 4);


    // EMPTY STATE
    if (recentReports.length === 0) {

        recentItemsContainer.innerHTML = `
            <div class="recent-empty">

                <h3>No Recent Items</h3>

                <p>No lost or found items have been reported yet.</p>

                <a href="report.html" class="primary_btn">
                    Report an Item →
                </a>

            </div>
        `;

        return;

    }


    // GENERATE ITEM CARDS
    recentItemsContainer.innerHTML = recentReports.map(function(report) {

        const badgeClass =
            report.itemType === "Lost"
                ? "lost_badge"
                : "found_badge";


        const itemImage = report.image

            ? `
                <img
                    src="${escapeRecentHTML(report.image)}"
                    alt="${escapeRecentHTML(report.itemName)}"
                    loading="lazy">
            `

            : `<span>📦</span>`;


        return `

            <div class="item_card">

                <div class="item_image">
                    ${itemImage}
                </div>

                <div class="item_info">

                    <span class="${badgeClass}">
                        ${escapeRecentHTML(report.itemType.toUpperCase())}
                    </span>

                    <h3>
                        ${escapeRecentHTML(report.itemName)}
                    </h3>

                    <p>
                        📍 ${escapeRecentHTML(report.location)}
                    </p>

                    <p>
                        📅 ${formatRecentDate(report.itemDate)}
                    </p>

                    <a href="item-details.html?id=${encodeURIComponent(report._id)}">
                        View Details →
                    </a>

                </div>

            </div>

        `;

    }).join("");

}


// =====================================
// 5. FETCH RECENT REPORTS FROM MONGODB
// GET /api/reports
// =====================================

async function fetchRecentItems() {

    if (!recentItemsContainer) return;


    recentItemsContainer.innerHTML = `
        <p class="recent-loading">
            Loading recent items...
        </p>
    `;


    try {

        const response = await fetch(RECENT_REPORTS_API);

        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.message || "Unable to load recent items."
            );

        }


        const reports = data.reports || [];

        displayRecentItems(reports);


    } catch (error) {

        console.error("Homepage Recent Items Error:", error);

        recentItemsContainer.innerHTML = `
            <div class="recent-empty">

                <h3>Unable to Load Items</h3>

                <p>${escapeRecentHTML(error.message)}</p>

                <button
                    type="button"
                    id="retryRecentItems">
                    Try Again
                </button>

            </div>
        `;

    }

}


// =====================================
// 6. RETRY BUTTON
// =====================================

if (recentItemsContainer) {

    recentItemsContainer.addEventListener("click", function(event) {

        const retryButton = event.target.closest(
            "#retryRecentItems"
        );

        if (retryButton) {
            fetchRecentItems();
        }

    });

}


// =====================================
// 7. INITIALIZE HOMEPAGE
// =====================================

fetchRecentItems();
