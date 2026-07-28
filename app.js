// ==========================================
// NISHSHANKA QUARRY MANAGEMENT SYSTEM
// APP.JS - LOCAL VERSION
// No API / No GitHub Database
// ==========================================

// ---------- DATA ----------
let loads = JSON.parse(localStorage.getItem("loads") || "[]");
let customers = JSON.parse(localStorage.getItem("customers") || "[]");
let vehicles = JSON.parse(localStorage.getItem("vehicles") || "[]");
let payments = JSON.parse(localStorage.getItem("payments") || "[]");


// ---------- SAVE ----------
function saveData() {
    localStorage.setItem("loads", JSON.stringify(loads));
    localStorage.setItem("customers", JSON.stringify(customers));
    localStorage.setItem("vehicles", JSON.stringify(vehicles));
    localStorage.setItem("payments", JSON.stringify(payments));
}


// ---------- HELPERS ----------
function money(value) {
    return Number(value || 0).toLocaleString("en-US");
}

function today() {
    return new Date().toISOString().split("T")[0];
}

function displayDate(date) {
    if (!date) return "-";

    const d = new Date(date + "T00:00:00");

    if (isNaN(d.getTime())) return date;

    return d.toLocaleDateString("en-US");
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function totalIncome() {
    return loads.reduce(
        (total, load) => total + Number(load.amount || 0),
        0
    );
}

function pendingAmount() {
    return payments.reduce(
        (total, payment) => {
            if (payment.status === "Pending") {
                return total + Number(payment.amount || 0);
            }
            return total;
        },
        0
    );
}


// ==========================================
// BUTTON SYSTEM
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const buttons = document.querySelectorAll(".sidebar button");

    buttons.forEach(function (button) {

        button.addEventListener("click", function () {

            const page = button.textContent.trim().toLowerCase();

            if (page === "dashboard") {
                showDashboard();
            }

            else if (page === "loads") {
                showLoads();
            }

            else if (page === "customers") {
                showCustomers();
            }

            else if (page === "vehicles") {
                showVehicles();
            }

            else if (page === "payments") {
                showPayments();
            }

            else if (page === "reports") {
                showReports();
            }

        });

    });

    showDashboard();

});


// ==========================================
// DASHBOARD
// ==========================================

function showDashboard() {

    const main = document.querySelector(".main");

    if (!main) return;

    main.innerHTML = `

        <h1>Dashboard</h1>

        <div class="cards">

            <div class="card">
                <h3>Total Loads</h3>
                <p>${loads.length}</p>
            </div>

            <div class="card">
                <h3>Total Income</h3>
                <p>Rs. ${money(totalIncome())}</p>
            </div>

            <div class="card">
                <h3>Total Customers</h3>
                <p>${customers.length}</p>
            </div>

            <div class="card">
                <h3>Pending Payments</h3>
                <p>Rs. ${money(pendingAmount())}</p>
            </div>

        </div>

        <div class="recent">

            <h2>Recent Loads</h2>

            <table>

                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Load ID</th>
                        <th>Customer</th>
                        <th>Vehicle</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                    </tr>
                </thead>

                <tbody>

                    ${
                        loads.length === 0

                        ? `
                            <tr>
                                <td colspan="6">No Loads Yet</td>
                            </tr>
                        `

                        :

                        loads.slice(-5).reverse().map(load => `

                            <tr>

                                <td>${displayDate(load.date)}</td>

                                <td>${escapeHTML(load.id)}</td>

                                <td>${escapeHTML(load.customer)}</td>

                                <td>${escapeHTML(load.vehicle)}</td>

                                <td>
                                    ${escapeHTML(load.quantity)}
                                    ${escapeHTML(load.unit || "")}
                                </td>

                                <td>
                                    Rs. ${money(load.amount)}
                                </td>

                            </tr>

                        `).join("")
                    }

                </tbody>

            </table>

        </div>
    `;
}


// ==========================================
// LOADS
// ==========================================

function showLoads() {

    const main = document.querySelector(".main");

    main.innerHTML = `

        <h1>Load Management</h1>

        <div class="recent">

            <h2>Add New Load</h2>

            <input id="loadDate" type="date" value="${today()}">

            <br><br>

            <input id="loadID"
                placeholder="Load ID / Invoice Number">

            <br><br>

            <input id="loadCustomer"
                placeholder="Customer Name">

            <br><br>

            <input id="loadVehicle"
                placeholder="Vehicle Number">

            <br><br>

            <input id="loadQuantity"
                type="number"
                placeholder="Quantity">

            <br><br>

            <select id="loadUnit">

                <option value="Cubes">Cubes</option>
                <option value="Loads">Loads</option>
                <option value="Tons">Tons</option>

            </select>

            <br><br>

            <input id="loadAmount"
                type="number"
                placeholder="Amount Rs.">

            <br><br>

            <button id="saveLoadButton">
                SAVE LOAD
            </button>

        </div>


        <div class="recent">

            <h2>Load Records</h2>

            <input id="loadSearch"
                placeholder="Search Load / Customer / Vehicle">

            <br><br>

            <table>

                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Load ID</th>
                        <th>Customer</th>
                        <th>Vehicle</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody id="loadTableBody"></tbody>

            </table>

        </div>
    `;

    document
        .getElementById("saveLoadButton")
        .addEventListener("click", addLoad);

    document
        .getElementById("loadSearch")
        .addEventListener("input", renderLoadTable);

    renderLoadTable();
}


function addLoad() {

    const data = {

        date:
            document.getElementById("loadDate").value || today(),

        id:
            document.getElementById("loadID").value.trim(),

        customer:
            document.getElementById("loadCustomer").value.trim(),

        vehicle:
            document.getElementById("loadVehicle").value.trim(),

        quantity:
            document.getElementById("loadQuantity").value.trim(),

        unit:
            document.getElementById("loadUnit").value,

        amount:
            document.getElementById("loadAmount").value.trim()
    };


    if (!data.id) {
        alert("Please enter Load ID.");
        return;
    }

    if (!data.customer) {
        alert("Please enter Customer Name.");
        return;
    }

    if (!data.amount) {
        alert("Please enter Amount.");
        return;
    }


    loads.push(data);

    saveData();

    showLoads();
}


function renderLoadTable() {

    const body = document.getElementById("loadTableBody");

    if (!body) return;

    const search =
        (document.getElementById("loadSearch")?.value || "")
        .toLowerCase();


    const filtered = loads
        .map((load, index) => ({ load, index }))
        .filter(item => {

            const text = `
                ${item.load.id}
                ${item.load.customer}
                ${item.load.vehicle}
            `.toLowerCase();

            return text.includes(search);
        });


    if (filtered.length === 0) {

        body.innerHTML = `
            <tr>
                <td colspan="7">No Loads Found</td>
            </tr>
        `;

        return;
    }


    body.innerHTML = filtered.map(item => {

        const l = item.load;

        return `

            <tr>

                <td>${displayDate(l.date)}</td>

                <td>${escapeHTML(l.id)}</td>

                <td>${escapeHTML(l.customer)}</td>

                <td>${escapeHTML(l.vehicle)}</td>

                <td>
                    ${escapeHTML(l.quantity)}
                    ${escapeHTML(l.unit || "")}
                </td>

                <td>
                    Rs. ${money(l.amount)}
                </td>

                <td>

                    <button data-edit-load="${item.index}">
                        Edit
                    </button>

                    <button data-delete-load="${item.index}">
                        Delete
                    </button>

                </td>

            </tr>
        `;

    }).join("");


    body.querySelectorAll("[data-edit-load]").forEach(button => {

        button.addEventListener("click", function () {
            editLoad(Number(button.dataset.editLoad));
        });

    });


    body.querySelectorAll("[data-delete-load]").forEach(button => {

        button.addEventListener("click", function () {
            deleteLoad(Number(button.dataset.deleteLoad));
        });

    });
}


function editLoad(index) {

    const load = loads[index];

    if (!load) return;


    const id = prompt("Load ID", load.id);
    if (id === null) return;

    const customer = prompt("Customer Name", load.customer);
    if (customer === null) return;

    const vehicle = prompt("Vehicle Number", load.vehicle);
    if (vehicle === null) return;

    const quantity = prompt("Quantity", load.quantity);
    if (quantity === null) return;

    const amount = prompt("Amount Rs.", load.amount);
    if (amount === null) return;


    load.id = id.trim();
    load.customer = customer.trim();
    load.vehicle = vehicle.trim();
    load.quantity = quantity.trim();
    load.amount = amount.trim();


    saveData();

    showLoads();
}


function deleteLoad(index) {

    if (!confirm("Delete this load?")) return;

    loads.splice(index, 1);

    saveData();

    showLoads();
}


// ==========================================
// CUSTOMERS
// ==========================================

function showCustomers() {

    const main = document.querySelector(".main");

    main.innerHTML = `

        <h1>Customer Management</h1>

        <div class="recent">

            <h2>Add Customer</h2>

            <input id="customerName"
                placeholder="Customer Name">

            <br><br>

            <input id="customerPhone"
                placeholder="Phone Number">

            <br><br>

            <input id="customerAddress"
                placeholder="Address">

            <br><br>

            <button id="saveCustomerButton">
                SAVE CUSTOMER
            </button>

        </div>


        <div class="recent">

            <h2>Customer Records</h2>

            <input id="customerSearch"
                placeholder="Search Customer">

            <br><br>

            <table>

                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Name</th>
                        <th>Phone</th>
                        <th>Address</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody id="customerTableBody"></tbody>

            </table>

        </div>
    `;


    document
        .getElementById("saveCustomerButton")
        .addEventListener("click", addCustomer);


    document
        .getElementById("customerSearch")
        .addEventListener("input", renderCustomerTable);


    renderCustomerTable();
}


function addCustomer() {

    const data = {

        date: today(),

        name:
            document.getElementById("customerName").value.trim(),

        phone:
            document.getElementById("customerPhone").value.trim(),

        address:
            document.getElementById("customerAddress").value.trim()
    };


    if (!data.name) {

        alert("Please enter Customer Name.");

        return;
    }


    customers.push(data);

    saveData();

    showCustomers();
}


function renderCustomerTable() {

    const body =
        document.getElementById("customerTableBody");

    if (!body) return;


    const search =
        (document.getElementById("customerSearch")?.value || "")
        .toLowerCase();


    const filtered = customers
        .map((customer, index) => ({
            customer,
            index
        }))
        .filter(item => {

            const text = `
                ${item.customer.name}
                ${item.customer.phone}
                ${item.customer.address}
            `.toLowerCase();

            return text.includes(search);
        });


    if (filtered.length === 0) {

        body.innerHTML = `
            <tr>
                <td colspan="5">No Customers Found</td>
            </tr>
        `;

        return;
    }


    body.innerHTML = filtered.map(item => {

        const c = item.customer;

        return `

            <tr>

                <td>${displayDate(c.date)}</td>

                <td>${escapeHTML(c.name)}</td>

                <td>${escapeHTML(c.phone)}</td>

                <td>${escapeHTML(c.address)}</td>

                <td>

                    <button data-edit-customer="${item.index}">
                        Edit
                    </button>

                    <button data-delete-customer="${item.index}">
                        Delete
                    </button>

                </td>

            </tr>
        `;

    }).join("");


    body.querySelectorAll("[data-edit-customer]").forEach(button => {

        button.addEventListener("click", function () {
            editCustomer(Number(button.dataset.editCustomer));
        });

    });


    body.querySelectorAll("[data-delete-customer]").forEach(button => {

        button.addEventListener("click", function () {
            deleteCustomer(Number(button.dataset.deleteCustomer));
        });

    });
}


function editCustomer(index) {

    const customer = customers[index];

    if (!customer) return;


    const name = prompt("Customer Name", customer.name);
    if (name === null) return;

    const phone = prompt("Phone Number", customer.phone);
    if (phone === null) return;

    const address = prompt("Address", customer.address);
    if (address === null) return;


    customer.name = name.trim();
    customer.phone = phone.trim();
    customer.address = address.trim();


    saveData();

    showCustomers();
}


function deleteCustomer(index) {

    if (!confirm("Delete this customer?")) return;

    customers.splice(index, 1);

    saveData();

    showCustomers();
}


// ==========================================
// VEHICLES
// ==========================================

function showVehicles() {

    const main = document.querySelector(".main");

    main.innerHTML = `

        <h1>Vehicle Management</h1>

        <div class="recent">

            <h2>Add Vehicle</h2>

            <input id="vehicleNumber"
                placeholder="Vehicle Number">

            <br><br>

            <input id="driverName"
                placeholder="Driver Name">

            <br><br>

            <input id="vehicleType"
                placeholder="Vehicle Type">

            <br><br>

            <button id="saveVehicleButton">
                SAVE VEHICLE
            </button>

        </div>


        <div class="recent">

            <h2>Vehicle Records</h2>

            <input id="vehicleSearch"
                placeholder="Search Vehicle / Driver">

            <br><br>

            <table>

                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Vehicle</th>
                        <th>Driver</th>
                        <th>Type</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody id="vehicleTableBody"></tbody>

            </table>

        </div>
    `;


    document
        .getElementById("saveVehicleButton")
        .addEventListener("click", addVehicle);


    document
        .getElementById("vehicleSearch")
        .addEventListener("input", renderVehicleTable);


    renderVehicleTable();
}


function addVehicle() {

    const data = {

        date: today(),

        number:
            document.getElementById("vehicleNumber").value.trim(),

        driver:
            document.getElementById("driverName").value.trim(),

        type:
            document.getElementById("vehicleType").value.trim()
    };


    if (!data.number) {

        alert("Please enter Vehicle Number.");

        return;
    }


    vehicles.push(data);

    saveData();

    showVehicles();
}


function renderVehicleTable() {

    const body =
        document.getElementById("vehicleTableBody");

    if (!body) return;


    const search =
        (document.getElementById("vehicleSearch")?.value || "")
        .toLowerCase();


    const filtered = vehicles
        .map((vehicle, index) => ({
            vehicle,
            index
        }))
        .filter(item => {

            const text = `
                ${item.vehicle.number}
                ${item.vehicle.driver}
                ${item.vehicle.type}
            `.toLowerCase();

            return text.includes(search);
        });


    if (filtered.length === 0) {

        body.innerHTML = `
            <tr>
                <td colspan="5">No Vehicles Found</td>
            </tr>
        `;

        return;
    }


    body.innerHTML = filtered.map(item => {

        const v = item.vehicle;

        return `

            <tr>

                <td>${displayDate(v.date)}</td>

                <td>${escapeHTML(v.number)}</td>

                <td>${escapeHTML(v.driver)}</td>

                <td>${escapeHTML(v.type)}</td>

                <td>

                    <button data-edit-vehicle="${item.index}">
                        Edit
                    </button>

                    <button data-delete-vehicle="${item.index}">
                        Delete
                    </button>

                </td>

            </tr>
        `;

    }).join("");


    body.querySelectorAll("[data-edit-vehicle]").forEach(button => {

        button.addEventListener("click", function () {
            editVehicle(Number(button.dataset.editVehicle));
        });

    });


    body.querySelectorAll("[data-delete-vehicle]").forEach(button => {

        button.addEventListener("click", function () {
            deleteVehicle(Number(button.dataset.deleteVehicle));
        });

    });
}


function editVehicle(index) {

    const vehicle = vehicles[index];

    if (!vehicle) return;


    const number = prompt("Vehicle Number", vehicle.number);
    if (number === null) return;

    const driver = prompt("Driver Name", vehicle.driver);
    if (driver === null) return;

    const type = prompt("Vehicle Type", vehicle.type);
    if (type === null) return;


    vehicle.number = number.trim();
    vehicle.driver = driver.trim();
    vehicle.type = type.trim();


    saveData();

    showVehicles();
}


function deleteVehicle(index) {

    if (!confirm("Delete this vehicle?")) return;

    vehicles.splice(index, 1);

    saveData();

    showVehicles();
}


// ==========================================
// PAYMENTS
// ==========================================

function showPayments() {

    const main = document.querySelector(".main");

    main.innerHTML = `

        <h1>Payment Management</h1>

        <div class="recent">

            <h2>Add Payment</h2>

            <input id="paymentCustomer"
                placeholder="Customer Name">

            <br><br>

            <input id="paymentAmount"
                type="number"
                placeholder="Amount Rs.">

            <br><br>

            <select id="paymentStatus">

                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>

            </select>

            <br><br>

            <button id="savePaymentButton">
                SAVE PAYMENT
            </button>

        </div>


        <div class="recent">

            <h2>Payment Records</h2>

            <input id="paymentSearch"
                placeholder="Search Customer / Status">

            <br><br>

            <table>

                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Customer</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody id="paymentTableBody"></tbody>

            </table>

        </div>
    `;


    document
        .getElementById("savePaymentButton")
        .addEventListener("click", addPayment);


    document
        .getElementById("paymentSearch")
        .addEventListener("input", renderPaymentTable);


    renderPaymentTable();
}


function addPayment() {

    const data = {

        date: today(),

        customer:
            document.getElementById("paymentCustomer").value.trim(),

        amount:
            document.getElementById("paymentAmount").value.trim(),

        status:
            document.getElementById("paymentStatus").value
    };


    if (!data.customer) {

        alert("Please enter Customer Name.");

        return;
    }


    if (!data.amount) {

        alert("Please enter Amount.");

        return;
    }


    payments.push(data);

    saveData();

    showPayments();
}


function renderPaymentTable() {

    const body =
        document.getElementById("paymentTableBody");

    if (!body) return;


    const search =
        (document.getElementById("paymentSearch")?.value || "")
        .toLowerCase();


    const filtered = payments
        .map((payment, index) => ({
            payment,
            index
        }))
        .filter(item => {

            const text = `
                ${item.payment.customer}
                ${item.payment.status}
            `.toLowerCase();

            return text.includes(search);
        });


    if (filtered.length === 0) {

        body.innerHTML = `
            <tr>
                <td colspan="5">No Payments Found</td>
            </tr>
        `;

        return;
    }


    body.innerHTML = filtered.map(item => {

        const p = item.payment;

        return `

            <tr>

                <td>${displayDate(p.date)}</td>

                <td>${escapeHTML(p.customer)}</td>

                <td>Rs. ${money(p.amount)}</td>

                <td>${escapeHTML(p.status)}</td>

                <td>

                    <button data-edit-payment="${item.index}">
                        Edit
                    </button>

                    <button data-delete-payment="${item.index}">
                        Delete
                    </button>

                </td>

            </tr>
        `;

    }).join("");


    body.querySelectorAll("[data-edit-payment]").forEach(button => {

        button.addEventListener("click", function () {
            editPayment(Number(button.dataset.editPayment));
        });

    });


    body.querySelectorAll("[data-delete-payment]").forEach(button => {

        button.addEventListener("click", function () {
            deletePayment(Number(button.dataset.deletePayment));
        });

    });
}


function editPayment(index) {

    const payment = payments[index];

    if (!payment) return;


    const customer =
        prompt("Customer Name", payment.customer);

    if (customer === null) return;


    const amount =
        prompt("Amount Rs.", payment.amount);

    if (amount === null) return;


    const status =
        prompt(
            "Type Paid or Pending",
            payment.status
        );

    if (status === null) return;


    payment.customer = customer.trim();

    payment.amount = amount.trim();

    payment.status =
        status.trim().toLowerCase() === "pending"
        ? "Pending"
        : "Paid";


    saveData();

    showPayments();
}


function deletePayment(index) {

    if (!confirm("Delete this payment?")) return;

    payments.splice(index, 1);

    saveData();

    showPayments();
}


// ==========================================
// REPORTS
// ==========================================

function showReports() {

    const now = new Date();

    const startToday = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
    );

    const startWeek = new Date(startToday);

    startWeek.setDate(startWeek.getDate() - 6);

    const startMonth = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
    );


    let todayLoads = 0;
    let todayIncome = 0;

    let weekLoads = 0;
    let weekIncome = 0;

    let monthLoads = 0;
    let monthIncome = 0;


    loads.forEach(load => {

        const date = new Date(
            (load.date || today()) + "T00:00:00"
        );

        const amount = Number(load.amount) || 0;


        if (date >= startToday) {
            todayLoads++;
            todayIncome += amount;
        }

        if (date >= startWeek) {
            weekLoads++;
            weekIncome += amount;
        }

        if (date >= startMonth) {
            monthLoads++;
            monthIncome += amount;
        }

    });


    const main = document.querySelector(".main");

    main.innerHTML = `

        <h1>Business Reports</h1>

        <div class="cards">

            <div class="card">
                <h3>Today Loads</h3>
                <p>${todayLoads}</p>
            </div>

            <div class="card">
                <h3>Today Income</h3>
                <p>Rs. ${money(todayIncome)}</p>
            </div>

            <div class="card">
                <h3>This Week Loads</h3>
                <p>${weekLoads}</p>
            </div>

            <div class="card">
                <h3>This Week Income</h3>
                <p>Rs. ${money(weekIncome)}</p>
            </div>

            <div class="card">
                <h3>This Month Loads</h3>
                <p>${monthLoads}</p>
            </div>

            <div class="card">
                <h3>This Month Income</h3>
                <p>Rs. ${money(monthIncome)}</p>
            </div>

            <div class="card">
                <h3>Pending Payments</h3>
                <p>Rs. ${money(pendingAmount())}</p>
            </div>

        </div>


        <div class="recent">

            <h2>Overall Summary</h2>

            <p>
                Total Loads:
                <strong>${loads.length}</strong>
            </p>

            <p>
                Total Customers:
                <strong>${customers.length}</strong>
            </p>

            <p>
                Total Vehicles:
                <strong>${vehicles.length}</strong>
            </p>

            <p>
                Total Income:
                <strong>Rs. ${money(totalIncome())}</strong>
            </p>

            <p>
                Pending Payments:
                <strong>Rs. ${money(pendingAmount())}</strong>
            </p>

        </div>
    `;
}
