
// =====================================
// LOSTLINK - BACKEND REPORT SYSTEM
// =====================================

// 1. Get Report Form
const reportForm = document.getElementById("reportForm");

// 2. Get Logged-in Student
function getCurrentStudent() {

    try {

        return JSON.parse(
            sessionStorage.getItem("loggedInStudent")
        );

    } catch (error) {

        console.error("Unable to read student data:", error);
        return null;

    }

}


// 3. Auto-fill Student Details
function fillStudentDetails() {

    const currentStudent = getCurrentStudent();

    if (currentStudent) {

        document.getElementById("studentName").value =
            currentStudent.fullName || "";

        document.getElementById("email").value =
            currentStudent.email || "";

    }

}

fillStudentDetails();


// =====================================
// IMAGE PREVIEW FUNCTIONALITY
// =====================================

const itemImageInput = document.getElementById("itemImage");
const previewImage = document.getElementById("previewImage");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imageName = document.getElementById("imageName");
const removeImageButton = document.getElementById("removeImage");


// Select Image
itemImageInput.addEventListener("change", function() {

    const selectedFile = itemImageInput.files[0];

    if (!selectedFile) {
        return;
    }

    // Check image type
    if (!selectedFile.type.startsWith("image/")) {

        showAppNotification(
            "Invalid File",
            "Please select a valid image.",
            "⚠️"
        );

        itemImageInput.value = "";
        return;
    }

    // Check image size (maximum 2 MB)
    if (selectedFile.size > 2 * 1024 * 1024) {

        showAppNotification(
            "Image Too Large",
            "Please select an image smaller than 2 MB.",
            "⚠️"
        );

        itemImageInput.value = "";
        return;
    }

    // Create temporary image URL
    const imageURL = URL.createObjectURL(selectedFile);

    // Show image preview
    previewImage.src = imageURL;
    imageName.textContent = selectedFile.name;
    imagePreviewContainer.style.display = "block";

});


// Remove Selected Image
removeImageButton.addEventListener("click", function() {

    itemImageInput.value = "";
    previewImage.src = "";
    imageName.textContent = "";
    imagePreviewContainer.style.display = "none";

});


// =====================================
// CONVERT IMAGE TO BASE64
// =====================================

function convertImageToBase64(file) {

    return new Promise(function(resolve, reject) {

        const reader = new FileReader();

        reader.onload = function() {
            resolve(reader.result);
        };

        reader.onerror = function() {
            reject(new Error("Unable to read the selected image."));
        };

        reader.readAsDataURL(file);

    });

}


// =====================================
// REPORT FORM VALIDATION
// AND BACKEND SUBMISSION
// =====================================

if (reportForm) {

    reportForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        // 1. Get Form Values
        const itemNameValue =
            document.getElementById("itemName").value.trim();

        const descriptionValue =
            document.getElementById("description").value.trim();

        const phoneValue =
            document.getElementById("phone").value.trim();

        const dateValue =
            document.getElementById("itemDate").value;


        // 2. Validate Item Name
        if (itemNameValue.length < 3) {

            showAppNotification(
                "Invalid Item Name",
                "Item name must contain at least 3 characters.",
                "⚠️"
            );

            return;
        }


        // 3. Validate Description
        if (descriptionValue.length < 10) {

            showAppNotification(
                "Description Too Short",
                "Please write at least 10 characters.",
                "⚠️"
            );

            return;
        }


        // 4. Validate Phone Number
        if (!/^[0-9]{10}$/.test(phoneValue)) {

            showAppNotification(
                "Invalid Phone Number",
                "Please enter a valid 10-digit phone number.",
                "⚠️"
            );

            return;
        }


        // 5. Validate Date
        if (dateValue > new Date().toISOString().split("T")[0]) {

            showAppNotification(
                "Invalid Date",
                "Future dates are not allowed.",
                "⚠️"
            );

            return;
        }


        // 6. Get Selected Item Type
        const selectedType = document.querySelector(
            'input[name="itemType"]:checked'
        );

        if (!selectedType) {

            showAppNotification(
                "Select Item Type",
                "Please select Lost or Found.",
                "⚠️"
            );

            return;
        }


        // Convert lowercase values to Model enum format
        const itemType =
            selectedType.value === "lost" ? "Lost" : "Found";


        // 7. Get Logged-in Student and JWT Token
        const currentStudent = getCurrentStudent();

        const token = sessionStorage.getItem("authToken");

        if (!currentStudent || !token) {

            showAppNotification(
                "Login Required",
                "Please login again before submitting a report.",
                "⚠️"
            );

            return;
        }


        // 8. Get Selected Image
        const selectedFile = itemImageInput.files[0];

        // 9. Prepare Submit Button
        const submitButton = reportForm.querySelector(
            'button[type="submit"]'
        );

        const originalButtonText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";


        try {

            // 10. Convert Image to Base64
            let imageData = null;

            if (selectedFile) {

                imageData = await convertImageToBase64(selectedFile);

            }


            // 11. Prepare Report Data
            const reportData = {

                itemType: itemType,

                itemName: itemNameValue,

                category: document.getElementById("category").value,

                description: descriptionValue,

                location: document.getElementById("location").value.trim(),

                itemDate: dateValue,

                phone: phoneValue,

                image: imageData

            };


            // 12. Send Data to Backend API
            const response = await fetch(
                "http://localhost:5000/api/reports",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(reportData)

                }
            );


            // 13. Read Backend Response
            const data = await response.json();


            // 14. Handle API Errors
            if (!response.ok) {

                showAppNotification(
                    "Report Submission Failed",
                    data.message || "Unable to submit your report.",
                    "⚠️"
                );

                return;
            }


            // 15. Successful Submission
            showAppNotification(
                "Report Submitted!",
                "Your item report has been saved successfully.",
                "🎉"
            );


            // 16. Reset Form
            reportForm.reset();

            previewImage.src = "";
            imageName.textContent = "";
            imagePreviewContainer.style.display = "none";

            // Restore Student Details
            fillStudentDetails();

        }

        catch (error) {

            console.error("Report Submission Error:", error);

            showAppNotification(
                "Connection Error",
                "Unable to connect to LostLink server. Please try again.",
                "⚠️"
            );

        }

        finally {

            // Restore Submit Button
            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;

        }

    });

}
