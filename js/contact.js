
/* =========================================
   LOSTLINK - CONTACT FORM (BACKEND)
========================================= */

const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        // 1. GET FORM VALUES

        const name = document.getElementById("contactName").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const subject = document.getElementById("contactSubject").value.trim();
        const message = document.getElementById("contactMessage").value.trim();


        // 2. BASIC VALIDATION

        if (!name || !email || !subject || !message) {

            showAppNotification(
                "Missing Information",
                "Please fill in all the fields.",
                "⚠️"
            );

            return;
        }

        if (message.length < 10) {

            showAppNotification(
                "Message Too Short",
                "Please write at least 10 characters in your message.",
                "⚠️"
            );

            return;
        }


        // 3. PREVENT MULTIPLE SUBMISSIONS

        const submitButton = contactForm.querySelector("button[type='submit']");

        if (!submitButton) return;

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";


        try {

            // 4. SEND MESSAGE TO LIVE BACKEND

            const response = await fetch(
                `${API_BASE_URL}/api/contact`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name,
                        email,
                        subject,
                        message
                    })
                }
            );

            const data = await response.json();


            // 5. CHECK RESPONSE

            if (!response.ok) {
                throw new Error(data.message || "Failed to submit message.");
            }


            // 6. RESET FORM

            contactForm.reset();


            // 7. SUCCESS NOTIFICATION

            showAppNotification(
                "Message Submitted!",
                "Thank you for contacting LostLink. Your message has been saved successfully.",
                "✅"
            );


        } catch (error) {

            console.error("Contact Form Error:", error);

            showAppNotification(
                "Submission Failed",
                error.message || "Unable to send your message. Please try again.",
                "❌"
            );


        } finally {

            // 8. ENABLE BUTTON AGAIN

            submitButton.disabled = false;
            submitButton.textContent = "Send Message →";

        }

    });

}
