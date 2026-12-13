const tableBody = document.getElementById("tableBody");
const search = document.getElementById("search");
const statusFilter = document.getElementById("statusFilter");
const wardFilter = document.getElementById("wardFilter");
const recordCount = document.getElementById("recordCount");

const totalFaults = document.getElementById("totalFaults");
const pendingFaults = document.getElementById("pendingFaults");
const progressFaults = document.getElementById("progressFaults");
const repairedFaults = document.getElementById("repairedFaults");

const popup = document.getElementById("popup");
const details = document.getElementById("details");
const closeBtn = document.getElementById("close");

let faults = [];

// Small helper: safely lower-case a field that might be null/undefined
// (F017 has no fault_type on purpose, so this stops a crash on that record)
function safe(value) {
    return (value ?? "").toString().toLowerCase();
}

// Small helper: show a readable fallback instead of "null"/"undefined"
function display(value, fallback = "Not Available") {
    return (value === null || value === undefined || value === "") ? fallback : value;
}

// Escape HTML special characters before inserting JSON values into markup
function escapeHTML(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// Load JSON Data
tableBody.innerHTML = `
    <tr>
        <td colspan="7">⏳ Loading Data...</td>
    </tr>
`;

fetch("data.json")
.then(response => {
    if (!response.ok) {
        throw new Error("Network response was not OK");
    }
    return response.json();
})
.then(data => {

    faults = data;

    updateDashboard();

    displayData(faults);

})
.catch(error => {

    console.error("Failed to load data.json:", error);

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">❌ Failed to Load Data. Please refresh the page.</td>
        </tr>
    `;

    recordCount.innerHTML = "Unable to show record count";

});


// Dashboard Cards

function updateDashboard(){

    totalFaults.textContent = faults.length;

    pendingFaults.textContent =
    faults.filter(f => f.status === "Pending").length;

    progressFaults.textContent =
    faults.filter(f => f.status === "In Progress").length;

    repairedFaults.textContent =
    faults.filter(f => f.status === "Repaired").length;

}


// Status icon + text so status is never shown by colour alone
function statusLabel(status){

    if (status === "Pending") return "⏳ Pending";
    if (status === "In Progress") return "🔧 In Progress";
    if (status === "Repaired") return "✅ Repaired";
    return status ?? "Unknown";

}


// Display Table

function displayData(data){

    tableBody.innerHTML = "";

    recordCount.innerHTML =
    `Showing ${data.length} of ${faults.length} Records`;

    if (data.length === 0){

        tableBody.innerHTML = `
        <tr>
        <td colspan="7">
        No Records Found. Try a different search or filter.
        </td>
        </tr>
        `;

        return;
    }

    let rowsHTML = "";

    data.forEach(item => {

        let statusClass = "";

        if (item.status === "Pending")
            statusClass = "pending-text";

        else if (item.status === "In Progress")
            statusClass = "progress-text";

        else if (item.status === "Repaired")
            statusClass = "repaired-text";

        const safeFaultId = escapeHTML(item.fault_id ?? "");

        rowsHTML += `

        <tr>

        <td data-label="Fault ID">${escapeHTML(display(item.fault_id))}</td>

        <td data-label="Pole ID">${escapeHTML(display(item.pole_id))}</td>

        <td data-label="Ward">${escapeHTML(display(item.ward))}</td>

        <td data-label="Street">${escapeHTML(display(item.street))}</td>

        <td data-label="Fault Type">${escapeHTML(display(item.fault_type))}</td>

        <td data-label="Status" class="${statusClass}">
        ${escapeHTML(statusLabel(item.status))}
        </td>

        <td data-label="Action">

        <button
        type="button"
        onclick="viewDetails('${safeFaultId}')">

        View

        </button>

        </td>

        </tr>

        `;

    });

    tableBody.innerHTML = rowsHTML;

}

// ===============================
// SEARCH & FILTER
// ===============================

// Search while typing
search.addEventListener("input", filterData);

// Status Filter
statusFilter.addEventListener("change", filterData);

// Ward Filter
wardFilter.addEventListener("change", filterData);


// Main Filter Function

function filterData() {

    let keyword = search.value.toLowerCase().trim();

    let status = statusFilter.value;

    let ward = wardFilter.value;

    let filtered = faults.filter(item => {

        let matchSearch =

            safe(item.fault_id).includes(keyword) ||

            safe(item.pole_id).includes(keyword) ||

            safe(item.street).includes(keyword) ||

            safe(item.fault_type).includes(keyword);

        let matchStatus =

            status === "" ||

            item.status === status;

        let matchWard =

            ward === "" ||

            item.ward === ward;

        return matchSearch && matchStatus && matchWard;

    });

    displayData(filtered);

}


// Reset Filters

function resetFilters(){

    search.value = "";

    statusFilter.value = "";

    wardFilter.value = "";

    displayData(faults);

}


// Optional Keyboard Shortcut
// Press ESC to close open popup first, or clear search when popup is closed

document.addEventListener("keydown", function(e){

    if (e.key === "Escape"){

        if (popup.style.display === "block") {
            popup.style.display = "none";
        } else {
            resetFilters();
        }

    }

});


// ======================================
// VIEW DETAILS POPUP
// ======================================

function viewDetails(faultId){

    let item = faults.find(f => f.fault_id === faultId);

    if (!item){
        return;
    }

    // Calculate Days Outstanding.
    // If the fault is already repaired, this is the number of days it
    // TOOK to repair (reported -> repaired). If it's still open, it's
    // the number of days it has been outstanding (reported -> today).
    let reported = new Date(item.reported_date);
    let daysOutstanding = 0;
    let daysLabel = "Days Outstanding";

    if (Number.isNaN(reported.getTime())) {
        daysOutstanding = "N/A";
    } else if (item.status === "Repaired" && item.repaired_date) {

        let repaired = new Date(item.repaired_date);
        daysOutstanding = Number.isNaN(repaired.getTime())
            ? "N/A"
            : Math.max(0, Math.floor((repaired - reported) / (1000 * 60 * 60 * 24)));
        daysLabel = "Days Taken to Repair";

    } else {

        let today = new Date();
        daysOutstanding = Math.max(0, Math.floor((today - reported) / (1000 * 60 * 60 * 24)));
        daysLabel = "Days Outstanding";

    }

    // Related Complaints (same pole or same street, excluding this record).
    // Guarded against missing pole_id/street so two records that both
    // happen to be missing a field are never wrongly matched to each other.
    let related = faults.filter(f =>

        f.fault_id !== item.fault_id &&

        (
            (item.pole_id && f.pole_id === item.pole_id) ||

            (item.street && f.street === item.street)
        )

    );

    let relatedHTML = "";

    if (related.length === 0){

        relatedHTML =
        "<p><b>No Related Complaints Found</b></p>";

    } else {

        relatedHTML = "<ul>";

        related.forEach(r => {

            relatedHTML +=
            `<li>${escapeHTML(display(r.fault_id))} - ${escapeHTML(display(r.street))}</li>`;

        });

        relatedHTML += "</ul>";

    }

    details.innerHTML =

    `
    <div class="days">

        ${escapeHTML(daysLabel)}

        <br>

        ${daysOutstanding === "N/A" ? "N/A" : `${daysOutstanding} Days`}

    </div>

    <div class="detail">

        <p><b>Fault ID :</b> ${escapeHTML(display(item.fault_id))}</p>

        <p><b>Pole ID :</b> ${escapeHTML(display(item.pole_id))}</p>

        <p><b>Ward :</b> ${escapeHTML(display(item.ward))}</p>

        <p><b>Street :</b> ${escapeHTML(display(item.street))}</p>

        <p><b>Reported Date :</b> ${escapeHTML(display(item.reported_date))}</p>

        <p><b>Fault Type :</b> ${escapeHTML(display(item.fault_type))}</p>

        <p><b>Status :</b> ${escapeHTML(statusLabel(item.status))}</p>

        <p><b>Repair Date :</b>
        ${escapeHTML(display(item.repaired_date, "Not Repaired Yet"))}
        </p>

        <hr>

        <h3>Related Complaints</h3>

        ${relatedHTML}

    </div>

    `;

    popup.style.display = "block";

    // Move focus into the popup for keyboard/screen-reader users
    closeBtn.focus();

}



// ======================================
// CLOSE POPUP
// ======================================

closeBtn.onclick = function(){

    popup.style.display = "none";

}

closeBtn.addEventListener("keydown", function(e){

    if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        popup.style.display = "none";
    }

});


// Close when clicking outside popup

window.onclick = function(event){

    if (event.target === popup){

        popup.style.display = "none";

    }

}