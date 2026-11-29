
/* =========================================
   LOSTLINK - BACKEND LOGIN SYSTEM
========================================= */

// 1. GET LOGIN FORM
const loginForm = document.getElementById("loginForm");


// 2. HANDLE LOGIN PAGE NOTIFICATIONS

if (sessionStorage.getItem("logoutSuccess") === "true") {

    sessionStorage.removeItem("logoutSuccess");

    showAppNotification(
        "Logged Out Successfully",
        "You have been safely logged out of your LostLink account.",
        "👋"
    );
}

if (sessionStorage.getItem("loginRequired") === "true") {

    sessionStorage.removeItem("loginRequired");

    showLoginRequired();
}


// 3. LOGIN FORM SUBMISSION

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        // Get email and password
        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        try {

            // Send login request to backend
            const response = await fetch(
                "http://localhost:5000/api/auth/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            // Get backend response
            const data = await response.json();

            // Check login failure
            if (!response.ok) {

                showAppNotification(
                    "Login Failed",
                    data.message || "Invalid email or password.",
                    "⚠️"
                );

                return;
            }

            // Save JWT token
            sessionStorage.setItem("authToken", data.token);

            // Save student information
            sessionStorage.setItem(
                "loggedInStudent",
                JSON.stringify({
                    id: data.student.id,
                    fullName: data.student.fullName,
                    email: data.student.email,
                    college: data.student.college,
                    studentId: data.student.studentId,
                    role: data.student.role || "student"
                })
            );

            // Set login success flag
            sessionStorage.setItem("loginSuccess", "true");

            // Redirect to Dashboard
            // Redirect according to user role
            if (data.student.role === "admin") {
                window.location.replace("admin-dashboard.html");
            } else {
                window.location.replace("dashboard.html");
            }
        } catch (error) {

            console.error("Login Error:", error);

            showAppNotification(
                "Connection Error",
                "Unable to connect to LostLink server. Please make sure the backend is running.",
                "⚠️"
            );

        }

    });

}
