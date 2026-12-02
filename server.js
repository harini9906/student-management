
const fs = require("fs").promises;
const path = require("path");
const readline = require("readline");

// Terminal input
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// JSON file location
const DATA_FILE = path.join(__dirname, "students.json");

// Get input from user
function ask(question) {
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            resolve(answer.trim());
        });
    });
}

// Read student records
async function loadStudents() {
    try {
        const data = await fs.readFile(DATA_FILE, "utf8");
        const students = JSON.parse(data);

        if (!Array.isArray(students)) {
            throw new Error("Invalid student data format.");
        }

        return students;

    } catch (error) {
        if (error.code === "ENOENT") {
            await saveStudents([]);
            return [];
        }

        throw error;
    }
}

// Save student records
async function saveStudents(students) {
    await fs.writeFile(
        DATA_FILE,
        JSON.stringify(students, null, 2),
        "utf8"
    );
}

// Validate required input
async function askRequired(question) {
    while (true) {
        const value = await ask(question);

        if (value !== "") {
            return value;
        }

        console.log("Error: This field cannot be empty!");
    }
}

// Validate age, email and phone
async function askValid(question, validator, errorMessage) {
    while (true) {
        const value = await ask(question);

        if (validator(value)) {
            return value;
        }

        console.log(errorMessage);
    }
}

// Add student
async function addStudent(students) {
    console.log("\n--- ADD STUDENT ---");

    let id;

    while (true) {
        id = await askRequired("Enter Student ID: ");

        const exists = students.some(
            student => String(student.id) === id
        );

        if (!exists) break;

        console.log("Error: Student ID already exists!");
    }

    const name = await askRequired("Enter Name: ");

    const age = Number(await askValid(
        "Enter Age: ",
        value => /^\d+$/.test(value) && Number(value) > 0,
        "Error: Enter a positive age!"
    ));

    const department = await askRequired("Enter Department: ");

    const email = await askValid(
        "Enter Email: ",
        value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        "Error: Enter a valid email!"
    );

    const phone = await askValid(
        "Enter Phone: ",
        value => /^\d{7,15}$/.test(value),
        "Error: Enter 7 to 15 digits!"
    );

    const student = {
        id,
        name,
        age,
        department,
        email,
        phone
    };

    students.push(student);

    await saveStudents(students);

    console.log("\nStudent added successfully!");
}

// View all students
function viewStudents(students) {
    console.log("\n--- ALL STUDENTS ---");

    if (students.length === 0) {
        console.log("No student records found.");
        return;
    }

    console.table(students);
    console.log("Total Students:", students.length);
}

// Search student
async function searchStudent(students) {
    console.log("\n--- SEARCH STUDENT ---");

    const id = await askRequired("Enter Student ID: ");

    const student = students.find(
        s => String(s.id) === id
    );

    if (!student) {
        console.log("Student not found!");
        return;
    }

    console.log("\nStudent Details:");
    console.table([student]);
}

// Update student
async function updateStudent(students) {
    console.log("\n--- UPDATE STUDENT ---");

    const id = await askRequired("Enter Student ID: ");

    const student = students.find(
        s => String(s.id) === id
    );

    if (!student) {
        console.log("Student not found!");
        return;
    }

    console.log("\nEnter new details.");
    console.log("Press Enter to keep the existing value.");

    const name = await ask(
        `Name [${student.name}]: `
    );

    if (name) student.name = name;

    while (true) {
        const age = await ask(
            `Age [${student.age}]: `
        );

        if (!age) break;

        if (/^\d+$/.test(age) && Number(age) > 0) {
            student.age = Number(age);
            break;
        }

        console.log("Enter a positive age!");
    }

    const department = await ask(
        `Department [${student.department}]: `
    );

    if (department) student.department = department;

    while (true) {
        const email = await ask(
            `Email [${student.email}]: `
        );

        if (!email) break;

        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            student.email = email;
            break;
        }

        console.log("Enter a valid email!");
    }

    while (true) {
        const phone = await ask(
            `Phone [${student.phone}]: `
        );

        if (!phone) break;

        if (/^\d{7,15}$/.test(phone)) {
            student.phone = phone;
            break;
        }

        console.log("Enter 7 to 15 digits!");
    }

    await saveStudents(students);

    console.log("\nStudent updated successfully!");
}

// Delete student
async function deleteStudent(students) {
    console.log("\n--- DELETE STUDENT ---");

    const id = await askRequired("Enter Student ID: ");

    const index = students.findIndex(
        s => String(s.id) === id
    );

    if (index === -1) {
        console.log("Student not found!");
        return;
    }

    console.log("\nStudent Details:");
    console.table([students[index]]);

    const confirm = await ask(
        "Are you sure you want to delete? (yes/no): "
    );

    if (confirm.toLowerCase() !== "yes") {
        console.log("Deletion cancelled.");
        return;
    }

    students.splice(index, 1);

    await saveStudents(students);

    console.log("\nStudent deleted successfully!");
}

// Main application
async function main() {
    try {
        const students = await loadStudents();

        console.log("\n====================================");
        console.log("   STUDENT RECORD MANAGEMENT SYSTEM");
        console.log("====================================");

        let running = true;

        while (running) {
            console.log("\n1. Add Student");
            console.log("2. View All Students");
            console.log("3. Search Student");
            console.log("4. Update Student");
            console.log("5. Delete Student");
            console.log("6. Exit");

            const choice = await ask("\nEnter your choice: ");

            try {
                switch (choice) {
                    case "1":
                        await addStudent(students);
                        break;

                    case "2":
                        viewStudents(students);
                        break;

                    case "3":
                        await searchStudent(students);
                        break;

                    case "4":
                        await updateStudent(students);
                        break;

                    case "5":
                        await deleteStudent(students);
                        break;

                    case "6":
                        console.log("\nThank you for using the application!");
                        running = false;
                        break;

                    default:
                        console.log("\nInvalid choice! Try again.");
                }
            } catch (error) {
                console.log("Operation failed:", error.message);
            }
        }

    } finally {
        rl.close();
    }
}

// Start application
main().catch(error => {
    console.error("Application error:", error.message);
    rl.close();
});
