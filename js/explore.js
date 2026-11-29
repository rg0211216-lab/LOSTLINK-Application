
// =====================================
// LOSTLINK - EXPLORE ITEMS
// MONGODB BACKEND INTEGRATION
// =====================================


// 1. GET HTML ELEMENTS

const exploreGrid = document.getElementById("exploreGrid");
const itemCount = document.getElementById("itemCount");

const searchInput = document.getElementById("searchInput");

const filterButtons = document.querySelectorAll(".filter_btn");
const categoryButtons = document.querySelectorAll(".category_btn");


// 2. FILTER STATES

let exploreReports = [];

let selectedType = "all";
let selectedCategory = "all";
let searchText = "";


// 3. HTML SECURITY HELPER

function escapeExploreHTML(value) {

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


// 4. FETCH REPORTS FROM LIVE BACKEND

async function fetchExploreReports() {

    if (!exploreGrid) return;

    try {

        exploreGrid.innerHTML = `
            <div class="explore_empty">
                <h3>Loading Items...</h3>
                <p>Please wait while we load reports.</p>
            </div>
        `;

        const response = await fetch(
            `${API_BASE_URL}/api/reports`
        );

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.message || "Unable to fetch reports."
            );

        }


        // Store reports received from MongoDB

        exploreReports = data.reports || [];


        // Apply filters and display reports

        applyExploreFilters();

    }

    catch (error) {

        console.error("Explore Reports Error:", error);

        if (itemCount) {
            itemCount.textContent = "0 Items";
        }

        exploreGrid.innerHTML = `
            <div class="explore_empty">
                <h3>Unable to Load Items</h3>
                <p>Please check your internet connection and try again.</p>
            </div>
        `;

    }

}


// 5. DISPLAY REPORTS

function displayExploreItems(reports) {

    if (!exploreGrid) return;

    if (itemCount) {
        itemCount.textContent =
            `${reports.length} ${reports.length === 1 ? "Item" : "Items"}`;
    }

    if (reports.length === 0) {

        exploreGrid.innerHTML = `
            <div class="explore_empty">
                <h3>No Items Found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        `;

        return;
    }


    // Sort latest reports first

    const sortedReports = [...reports].sort(function(a, b) {

        return new Date(b.createdAt || b.itemDate) -
               new Date(a.createdAt || a.itemDate);

    });


    exploreGrid.innerHTML = sortedReports.map(function(report) {

        // MongoDB stores Lost and Found with capital letters

        const itemType = String(report.itemType || "").toLowerCase();

        const badgeClass =
            itemType === "lost"
                ? "explore_lost"
                : "explore_found";


        // Display uploaded image or default icon

        const itemImage = report.image
            ? `<img src="${escapeExploreHTML(report.image)}" alt="Item image">`
            : `<span class="default_item_icon">📦</span>`;


        // Format report date

        const reportDate = report.createdAt
            ? escapeExploreHTML(
                new Date(report.createdAt).toLocaleDateString("en-IN")
              )
            : escapeExploreHTML(report.itemDate);


        return `
            <div class="explore_card">

                <div class="explore_image">

                    ${itemImage}

                    <span class="${badgeClass}">
                        ${escapeExploreHTML(itemType.toUpperCase())}
                    </span>

                </div>

                <div class="explore_info">

                    <span class="item_category">
                        ${escapeExploreHTML(report.category)}
                    </span>

                    <h3>${escapeExploreHTML(report.itemName)}</h3>

                    <p>📍 ${escapeExploreHTML(report.location)}</p>

                    <p class="item_date">
                        Reported: ${reportDate}
                    </p>

                    <a href="item-details.html?id=${encodeURIComponent(report._id)}">
                        View Details →
                    </a>

                </div>

            </div>
        `;

    }).join("");

}


// 6. APPLY ALL FILTERS

function applyExploreFilters() {

    const filteredReports = exploreReports.filter(function(report) {

        // Hide resolved reports

        const isActive = report.status !== "Resolved";


        // Lost / Found filter

        const matchesType =
            selectedType === "all" ||
            String(report.itemType).toLowerCase() === selectedType;


        // Category filter

        const matchesCategory =
            selectedCategory === "all" ||
            String(report.category).toLowerCase() ===
            selectedCategory.toLowerCase();


        // Search filter

        const matchesSearch =
            String(report.itemName || "")
                .toLowerCase()
                .includes(searchText);


        return (
            isActive &&
            matchesType &&
            matchesCategory &&
            matchesSearch
        );

    });

    displayExploreItems(filteredReports);

}


// 7. LOST / FOUND FILTER BUTTONS

filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        filterButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedType = button.dataset.filter.toLowerCase();

        applyExploreFilters();

    });

});


// 8. CATEGORY FILTER BUTTONS

categoryButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        categoryButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        applyExploreFilters();

    });

});


// 9. SEARCH FUNCTIONALITY

if (searchInput) {

    searchInput.addEventListener("input", function() {

        searchText = searchInput.value.trim().toLowerCase();

        applyExploreFilters();

    });

}


// 10. INITIALIZE EXPLORE PAGE

fetchExploreReports();
