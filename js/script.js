
// ========================================
// LOSTLINK - BACKEND REGISTRATION SYSTEM
// ========================================

// 1. Get Registration Form
const registerForm = document.getElementById("registerForm");

// 2. Handle Registration Form Submission
if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        // Prevent page reload
        event.preventDefault();

        // 3. Collect Form Values
        const fullName = document.getElementById("fullName").value.trim();

        const email = document.getElementById("studentEmail").value.trim().toLowerCase();

        const college = document.getElementById("college").value.trim();

        const studentId = document.getElementById("studentId").value.trim();

        const password = document.getElementById("registerPassword").value;

        const confirmPassword = document.getElementById("confirmPassword").value;


        // 4. Check Password Matching
        if (password !== confirmPassword) {

            showAppNotification(
                "Password Mismatch",
                "Password and Confirm Password do not match.",
                "⚠️"
            );

            return;
        }


        // 5. Send Registration Data to Backend
        try {

            const response = await fetch("http://localhost:5000/api/auth/register", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    fullName,
                    email,
                    college,
                    studentId,
                    password
                })

            });


            // 6. Get Backend Response
            const data = await response.json();


            // 7. Handle Registration Errors
            if (!response.ok) {

                showAppNotification(
                    "Registration Failed",
                    data.message || "Unable to create your account. Please try again.",
                    "⚠️"
                );

                return;
            }


            // 8. Registration Successful
            registerForm.reset();

            showAppNotification(
                "Account Created!",
                "Your LostLink account has been created successfully. You can now login.",
                "🎉"
            );

        }

        catch (error) {

            console.error("Registration Error:", error);

            showAppNotification(
                "Connection Error",
                "Unable to connect to LostLink server. Please make sure the backend is running.",
                "⚠️"
            );

        }

    });

}
