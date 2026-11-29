
// =====================================
// LOSTLINK - ADMIN AUTHENTICATION GUARD
// =====================================

// 1. Get logged-in user
const loggedInStudent = sessionStorage.getItem("loggedInStudent");

// 2. Check whether user is logged in
if (!loggedInStudent) {

    sessionStorage.setItem("loginRequired", "true");

    window.location.replace("login.html");

} else {

    try {

        // 3. Convert stored JSON into object
        const student = JSON.parse(loggedInStudent);

        // 4. Check admin role
        if (student.role !== "admin") {

            showAppNotification(
                "Access Denied",
                "You are not authorized to access the Admin Panel.",
                "⚠️"
            );

            window.location.replace("dashboard.html");

        } else {

            // 5. Display admin name
            const adminName = document.getElementById("adminName");

            if (adminName) {
                adminName.textContent = student.fullName;
            }

        }

    } catch (error) {

        console.error("Admin Authentication Error:", error);

        sessionStorage.clear();

        window.location.replace("login.html");

    }

}
