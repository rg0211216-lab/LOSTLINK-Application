
// =====================================
// LOSTLINK - BACKEND REPORT SYSTEM
// =====================================


// 1. GET REPORT FORM

const reportForm = document.getElementById("reportForm");


// 2. GET LOGGED-IN STUDENT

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


// 3. AUTO-FILL STUDENT DETAILS

function fillStudentDetails() {

    const currentStudent = getCurrentStudent();

    if (currentStudent) {

        const studentName = document.getElementById("studentName");
        const email = document.getElementById("email");

        if (studentName) {
            studentName.value = currentStudent.fullName || "";
        }

        if (email) {
            email.value = currentStudent.email || "";
        }

    }

}

fillStudentDetails();


// =====================================
// 4. IMAGE PREVIEW ELEMENTS
// =====================================

const itemImageInput = document.getElementById("itemImage");
const previewImage = document.getElementById("previewImage");
const imagePreviewContainer = document.getElementById("imagePreviewContainer");
const imageName = document.getElementById("imageName");
const removeImageButton = document.getElementById("removeImage");

let previewImageURL = null;


// =====================================
// 5. IMAGE PREVIEW FUNCTIONALITY
// =====================================

// SELECT IMAGE

if (itemImageInput) {

    itemImageInput.addEventListener("change", function() {

        const selectedFile = itemImageInput.files[0];

        if (!selectedFile) return;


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


        // Remove previous preview URL

        if (previewImageURL) {
            URL.revokeObjectURL(previewImageURL);
        }


        // Create temporary image URL

        previewImageURL = URL.createObjectURL(selectedFile);


        // Show image preview

        if (previewImage) {
            previewImage.src = previewImageURL;
        }

        if (imageName) {
            imageName.textContent = selectedFile.name;
        }

        if (imagePreviewContainer) {
            imagePreviewContainer.style.display = "block";
        }

    });

}


// REMOVE SELECTED IMAGE

if (removeImageButton) {

    removeImageButton.addEventListener("click", function() {

        if (itemImageInput) {
            itemImageInput.value = "";
        }

        if (previewImageURL) {
            URL.revokeObjectURL(previewImageURL);
            previewImageURL = null;
        }

        if (previewImage) {
            previewImage.src = "";
        }

        if (imageName) {
            imageName.textContent = "";
        }

        if (imagePreviewContainer) {
            imagePreviewContainer.style.display = "none";
        }

    });

}


// =====================================
// 6. CONVERT IMAGE TO BASE64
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
// 7. REPORT FORM VALIDATION
// AND BACKEND SUBMISSION
// =====================================

if (reportForm) {

    reportForm.addEventListener("submit", async function(event) {

        event.preventDefault();


        // 1. GET FORM VALUES

        const itemNameValue =
            document.getElementById("itemName").value.trim();

        const descriptionValue =
            document.getElementById("description").value.trim();

        const phoneValue =
            document.getElementById("phone").value.trim();

        const dateValue =
            document.getElementById("itemDate").value;


        // 2. VALIDATE ITEM NAME

        if (itemNameValue.length < 3) {

            showAppNotification(
                "Invalid Item Name",
                "Item name must contain at least 3 characters.",
                "⚠️"
            );

            return;

        }


        // 3. VALIDATE DESCRIPTION

        if (descriptionValue.length < 10) {

            showAppNotification(
                "Description Too Short",
                "Please write at least 10 characters.",
                "⚠️"
            );

            return;

        }


        // 4. VALIDATE PHONE NUMBER

        if (!/^[0-9]{10}$/.test(phoneValue)) {

            showAppNotification(
                "Invalid Phone Number",
                "Please enter a valid 10-digit phone number.",
                "⚠️"
            );

            return;

        }


        // 5. VALIDATE DATE

        if (!dateValue) {

            showAppNotification(
                "Select Date",
                "Please select the item date.",
                "⚠️"
            );

            return;

        }

        if (dateValue > new Date().toISOString().split("T")[0]) {

            showAppNotification(
                "Invalid Date",
                "Future dates are not allowed.",
                "⚠️"
            );

            return;

        }


        // 6. GET SELECTED ITEM TYPE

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


        const itemType =
            selectedType.value === "lost" ? "Lost" : "Found";


        // 7. GET LOGGED-IN STUDENT AND TOKEN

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


        // 8. GET SELECTED IMAGE

        const selectedFile = itemImageInput
            ? itemImageInput.files[0]
            : null;


        // 9. PREPARE SUBMIT BUTTON

        const submitButton = reportForm.querySelector(
            'button[type="submit"]'
        );

        if (!submitButton) return;

        const originalButtonText = submitButton.textContent;

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";


        try {

            // 10. CONVERT IMAGE TO BASE64

            let imageData = null;

            if (selectedFile) {

                imageData = await convertImageToBase64(selectedFile);

            }


            // 11. PREPARE REPORT DATA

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


            // 12. SEND DATA TO LIVE BACKEND

            const response = await fetch(
                `${API_BASE_URL}/api/reports`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify(reportData)

                }
            );


            // 13. READ BACKEND RESPONSE

            const data = await response.json();


            // 14. HANDLE API ERRORS

            if (!response.ok) {

                throw new Error(
                    data.message || "Unable to submit your report."
                );

            }


            // 15. SUCCESS NOTIFICATION

            showAppNotification(
                "Report Submitted!",
                "Your item report has been saved successfully.",
                "🎉"
            );


            // 16. RESET FORM

            reportForm.reset();


            // Clear image preview

            if (previewImageURL) {
                URL.revokeObjectURL(previewImageURL);
                previewImageURL = null;
            }

            if (previewImage) {
                previewImage.src = "";
            }

            if (imageName) {
                imageName.textContent = "";
            }

            if (imagePreviewContainer) {
                imagePreviewContainer.style.display = "none";
            }


            // Restore student details

            fillStudentDetails();

        }

        catch (error) {

            console.error("Report Submission Error:", error);

            showAppNotification(
                "Report Submission Failed",
                error.message || "Unable to connect to LostLink server.",
                "⚠️"
            );

        }

        finally {

            // RESTORE SUBMIT BUTTON

            submitButton.disabled = false;
            submitButton.textContent = originalButtonText;

        }

    });

}
