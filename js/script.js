
// ========================================
// LOSTLINK - BACKEND REGISTRATION SYSTEM
// ========================================

// 1. GET REGISTRATION FORM

const registerForm = document.getElementById("registerForm");


// 2. HANDLE REGISTRATION FORM SUBMISSION

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        // PREVENT PAGE RELOAD

        event.preventDefault();


        // 3. COLLECT FORM VALUES

        const fullName = document.getElementById("fullName").value.trim();

        const email = document.getElementById("studentEmail").value.trim().toLowerCase();

        const college = document.getElementById("college").value.trim();

        const studentId = document.getElementById("studentId").value.trim();

        const password = document.getElementById("registerPassword").value;

        const confirmPassword = document.getElementById("confirmPassword").value;


        // 4. CHECK PASSWORD MATCHING

        if (password !== confirmPassword) {

            showAppNotification(
                "Password Mismatch",
                "Password and Confirm Password do not match.",
                "⚠️"
            );

            return;

        }


        // 5. SEND REGISTRATION DATA TO BACKEND

        const submitButton = registerForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Creating Account...";
            }


            const response = await fetch(
                `${API_BASE_URL}/api/auth/register`,
                {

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

                }
            );


            // 6. GET BACKEND RESPONSE

            const data = await response.json();


            // 7. HANDLE REGISTRATION ERRORS

            if (!response.ok) {

                showAppNotification(
                    "Registration Failed",
                    data.message || "Unable to create your account. Please try again.",
                    "⚠️"
                );

                return;

            }


            // 8. REGISTRATION SUCCESSFUL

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
                "Unable to connect to LostLink server. Please try again.",
                "⚠️"
            );

        }

        finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Create Account";
            }

        }

    });

}
