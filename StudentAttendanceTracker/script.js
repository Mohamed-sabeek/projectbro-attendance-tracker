// State Management
let students = [];
let nextId = 1;
const currentDate = new Date();
let selectedMonth = currentDate.getMonth(); // 0-11
let selectedYear = currentDate.getFullYear();

// DOM Elements
const addStudentForm = document.getElementById('addStudentForm');
const studentNameInput = document.getElementById('studentName');
const studentListEl = document.getElementById('studentList');
const emptyStateEl = document.getElementById('emptyState');
const rosterTableEl = document.getElementById('rosterTable');
const searchInput = document.getElementById('searchStudent');
const totalStudentsCountEl = document.getElementById('totalStudentsCount');
const averagePresentEl = document.getElementById('averagePresent');
const averageAbsentEl = document.getElementById('averageAbsent');
const currentDateEl = document.getElementById('currentDate');

// Utility: XSS Protection
const escapeHTML = (str) => {
    const p = document.createElement('p');
    p.textContent = str;
    return p.innerHTML;
};

// Utility: Date Utils
const getDaysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
const getFormattedDate = (day, month, year) => {
    const d = String(day).padStart(2, '0');
    const m = String(month + 1).padStart(2, '0');
    return `${year}-${m}-${d}`;
};

// Utility: Month Names
const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Data Persistence & Migration
const saveStudents = () => {
    localStorage.setItem('attendance_records', JSON.stringify(students));
};

const loadStudents = () => {
    const saved = localStorage.getItem('attendance_records');
    if (saved) {
        try {
            let data = JSON.parse(saved);
            // Automatic Migration
            students = data.map(s => {
                // If legacy structure exists
                if (!s.attendance) {
                    return {
                        id: s.id,
                        name: s.name,
                        attendance: {},
                        manualAdjustments: { present: s.present || 0, absent: s.absent || 0 }
                    };
                }
                return s;
            });
            if (students.length > 0) {
                nextId = Math.max(...students.map(s => s.id)) + 1;
            }
        } catch (e) {
            students = [];
        }
    }
};

// UI Rendering Logic: Dynamic Headers
const renderTableHeaders = () => {
    const days = getDaysInMonth(selectedMonth, selectedYear);
    const thead = rosterTableEl.querySelector('thead');

    let headerHtml = `
        <tr>
            <th style="min-width: 200px; text-align: left;">Student Name</th>
    `;

    for (let i = 1; i <= days; i++) {
        headerHtml += `<th class="day-col">${i}</th>`;
    }

    headerHtml += `
            <th style="min-width: 80px; text-align: center;">Total</th>
        </tr>
    `;
    thead.innerHTML = headerHtml;
};

const updateStats = () => {
    let totalPresent = 0;
    let totalClasses = 0;

    students.forEach(s => {
        const history = Object.values(s.attendance || {});
        totalPresent += history.filter(v => v === 'present').length;
        totalClasses += history.length;

        // Include manual legacy adjustments in global average
        totalPresent += s.manualAdjustments?.present || 0;
        totalClasses += (s.manualAdjustments?.present || 0) + (s.manualAdjustments?.absent || 0);
    });

    const avgPresentRate = totalClasses > 0 ? Math.round((totalPresent / totalClasses) * 100) : 0;
    const avgAbsentRate = totalClasses > 0 ? (100 - avgPresentRate) : 0;

    totalStudentsCountEl.textContent = students.length;
    averagePresentEl.textContent = `${avgPresentRate}%`;
    averageAbsentEl.textContent = `${avgAbsentRate}%`;
};

const renderStudentRow = (student) => {
    const tr = document.createElement('tr');
    tr.setAttribute('data-id', student.id);
    const days = getDaysInMonth(selectedMonth, selectedYear);

    const safeName = escapeHTML(student.name);
    let monthlyPresent = 0;

    // Start row with name
    let rowHtml = `
        <td>
            <div style="display: flex; align-items: center; gap: 0.75rem;">
                <div class="student-initial">${student.name.charAt(0).toUpperCase()}</div>
                ${safeName}
            </div>
        </td>
    `;

    // Add cells for each day
    for (let d = 1; d <= days; d++) {
        const dateKey = getFormattedDate(d, selectedMonth, selectedYear);
        const status = student.attendance[dateKey];
        let content = '';
        let cellClass = 'day-cell';

        if (status === 'present') {
            content = '<i class="fa-solid fa-check"></i>';
            cellClass += ' cell-present';
            monthlyPresent++;
        } else if (status === 'absent') {
            content = '<i class="fa-solid fa-xmark"></i>';
            cellClass += ' cell-absent';
        }

        rowHtml += `<td class="${cellClass}" data-date="${dateKey}">${content}</td>`;
    }

    // Add monthly total
    rowHtml += `<td style="text-align: center; font-weight: 800; color: var(--accent);">${monthlyPresent}</td>`;

    tr.innerHTML = rowHtml;
    return tr;
};

const injectAdvancedUI = () => {
    const parentHeader = document.querySelector('.panel-header');
    if (!parentHeader) return;

    // 1. Ensure Header Title is isolated
    const headerTitle = parentHeader.querySelector('h2');

    // 2. Create Left Controls (Date Selectors)
    let leftControls = document.getElementById('leftControls');
    if (!leftControls) {
        leftControls = document.createElement('div');
        leftControls.id = 'leftControls';
        leftControls.style.display = 'flex';
        leftControls.style.gap = '0.5rem';
        // Insert before the search input's parent, which is the search-wrapper
        const searchWrapper = parentHeader.querySelector('.search-wrapper');
        if (searchWrapper) {
            parentHeader.insertBefore(leftControls, searchWrapper);
        } else {
            // Fallback if searchWrapper isn't found (e.g., on first render)
            parentHeader.appendChild(leftControls);
        }
    }

    // Move Month/Year selectors into leftControls if they exist
    if (!document.getElementById('monthSelect')) {
        const monthSelect = document.createElement('select');
        monthSelect.id = 'monthSelect';
        monthSelect.className = 'btn btn-sm btn-warning';
        monthSelect.style.textTransform = 'none';
        monthNames.forEach((name, idx) => {
            const opt = new Date(0, idx).toLocaleString('en-US', { month: 'short' });
            monthSelect.innerHTML += `<option value="${idx}" ${idx === selectedMonth ? 'selected' : ''}>${opt}</option>`;
        });
        leftControls.appendChild(monthSelect);
        monthSelect.onchange = (e) => { selectedMonth = parseInt(e.target.value); renderApp(); };
    }

    if (!document.getElementById('yearSelect')) {
        const yearSelect = document.createElement('select');
        yearSelect.id = 'yearSelect';
        yearSelect.className = 'btn btn-sm btn-warning';
        yearNames().forEach(year => {
            yearSelect.innerHTML += `<option value="${year}" ${year === selectedYear ? 'selected' : ''}>${year}</option>`;
        });
        leftControls.appendChild(yearSelect);
        yearSelect.onchange = (e) => { selectedYear = parseInt(e.target.value); renderApp(); };
    }

    // 3. Create Right Controls (Search + Buttons)
    let rightControls = document.querySelector('.header-controls');
    if (!rightControls) {
        rightControls = document.createElement('div');
        rightControls.className = 'header-controls';
        rightControls.style.display = 'flex';
        rightControls.style.gap = '0.5rem';
        rightControls.style.marginLeft = 'auto'; // Push to the right
        parentHeader.appendChild(rightControls);
    }

    // 4. Move Search Bar into Right Controls
    const searchWrapper = searchInput.parentElement;
    if (searchWrapper && searchWrapper.parentElement !== rightControls) {
        rightControls.appendChild(searchWrapper);
    }

    // 5. Clear All Button
    if (!document.getElementById('btnClearAll')) {
        const clearBtn = document.createElement('button');
        clearBtn.id = 'btnClearAll';
        clearBtn.className = 'btn btn-sm btn-accent';
        clearBtn.innerHTML = '<i class="fa-solid fa-broom"></i> Clear';
        clearBtn.onclick = () => {
            if (confirm('Wipe all records permanently?')) {
                students = [];
                saveStudents();
                renderApp();
            }
        };
        rightControls.appendChild(clearBtn);
    }

    // 6. Add Student Toggle Button
    if (!document.getElementById('btnToggleAdd')) {
        const addBtn = document.createElement('button');
        addBtn.id = 'btnToggleAdd';
        addBtn.className = 'btn btn-sm btn-primary';
        addBtn.innerHTML = '<i class="fa-solid fa-user-plus"></i> Add Student';
        addBtn.onclick = () => {
            const leftPanel = document.querySelector('.left-panel');
            leftPanel.classList.toggle('show');
            if (leftPanel.classList.contains('show')) {
                studentNameInput.focus();
            }
        };
        rightControls.appendChild(addBtn);
    }

    // 7. Export CSV Button
    if (!document.getElementById('btnExportCSV')) {
        const exportBtn = document.createElement('button');
        exportBtn.id = 'btnExportCSV';
        exportBtn.className = 'btn btn-sm btn-success';
        exportBtn.style.background = '#22c55e';
        exportBtn.style.color = '#fff';
        exportBtn.innerHTML = '<i class="fa-solid fa-file-csv"></i> Export CSV';
        exportBtn.onclick = generateCSV;
        const toggleBtn = document.getElementById('btnToggleAdd');
        rightControls.insertBefore(exportBtn, toggleBtn);
    }

    // 8. Grid CSS Injection (ensure it's updated for sticky column)
    if (!document.getElementById('gridStyles')) {
        const style = document.createElement('style');
        style.id = 'gridStyles';
        style.textContent = `
            .panel-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; }
            .day-col { padding: 0.5rem !important; text-align: center !important; font-size: 0.8rem !important; min-width: 40px; }
            .day-cell { 
                cursor: pointer; text-align: center; border: 1px solid var(--border-color) !important; 
                padding: 0.5rem !important; transition: var(--transition);
                font-size: 1.1rem;
            }
            .day-cell:hover { background: rgba(255,255,255,0.1) !important; }
            .cell-present { background: var(--success) !important; color: #000; }
            .cell-absent { background: var(--danger) !important; color: #fff; }
            select.btn { border-radius: 8px; appearance: none; padding-right: 2rem; background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e"); background-repeat: no-repeat; background-position: right 0.5rem center; background-size: 1em; }
        `;
        document.head.appendChild(style);
    }
};

/**
 * Generates and triggers a download for a CSV report of the currently selected month.
 * Follows professional standards: UTF-8, escaped names, and Excel-compatible formatting.
 */
const generateCSV = () => {
    const days = getDaysInMonth(selectedMonth, selectedYear);
    const rows = [];

    // 1. Generate Header Row: Student Name, 1, 2, ..., Total
    const header = ['Student Name'];
    for (let i = 1; i <= days; i++) header.push(i);
    header.push('Present Count');
    rows.push(header.join(','));

    // 2. Generate Student Rows
    students.forEach(student => {
        const rowData = [];

        // Escape name for CSV (handles commas/quotes)
        const escapedName = `"${student.name.replace(/"/g, '""')}"`;
        rowData.push(escapedName);

        let monthlyPresentCount = 0;

        // Add status for each day (P/A/Empty)
        for (let d = 1; d <= days; d++) {
            const dateKey = getFormattedDate(d, selectedMonth, selectedYear);
            const status = student.attendance[dateKey];

            if (status === 'present') {
                rowData.push('P');
                monthlyPresentCount++;
            } else if (status === 'absent') {
                rowData.push('A');
            } else {
                rowData.push('');
            }
        }

        rowData.push(monthlyPresentCount);
        rows.push(rowData.join(','));
    });

    // 3. Create and trigger download
    const csvContent = "\ufeff" + rows.join("\n"); // Add BOM for Excel UTF-8 support
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    const fileName = `Attendance_${selectedYear}_${String(selectedMonth + 1).padStart(2, '0')}.csv`;

    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

const yearNames = () => {
    const years = [];
    for (let y = currentDate.getFullYear() - 2; y <= currentDate.getFullYear() + 2; y++) years.push(y);
    return years;
};

const renderApp = () => {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredStudents = students.filter(s => s.name.toLowerCase().includes(searchTerm));

    studentListEl.innerHTML = '';
    renderTableHeaders();

    if (filteredStudents.length === 0) {
        rosterTableEl.style.display = 'none';
        emptyStateEl.style.display = 'block';
    } else {
        rosterTableEl.style.display = 'table';
        emptyStateEl.style.display = 'none';
        filteredStudents.forEach(student => {
            studentListEl.appendChild(renderStudentRow(student));
        });
    }

    currentDateEl.textContent = `${monthNames[selectedMonth]} ${selectedYear}`;
    updateStats();
    injectAdvancedUI();
};

// Actions
const addStudent = (name) => {
    const trimmedName = name.trim();
    if (students.some(s => s.name.toLowerCase() === trimmedName.toLowerCase())) {
        alert('Student already exists.');
        return;
    }
    const newStudent = { id: nextId++, name: trimmedName, attendance: {}, manualAdjustments: { present: 0, absent: 0 } };
    students.push(newStudent);
    saveStudents();
    renderApp();
    // Hide form after successful add
    document.querySelector('.left-panel').classList.remove('show');
};

// CYCLE STATUS: null -> present -> absent -> null
const cycleAttendance = (studentId, dateKey) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return;

    const current = student.attendance[dateKey];
    if (!current) student.attendance[dateKey] = 'present';
    else if (current === 'present') student.attendance[dateKey] = 'absent';
    else delete student.attendance[dateKey];

    saveStudents();
    renderApp();
};

// Event Listeners
addStudentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (studentNameInput.value) {
        addStudent(studentNameInput.value);
        studentNameInput.value = '';
    }
});

// MODAL CONTROLS: Cancel button and Backdrop click
document.addEventListener('click', (e) => {
    const leftPanel = document.querySelector('.left-panel');
    if (e.target.id === 'btnCancelAdd' || e.target === leftPanel) {
        leftPanel.classList.remove('show');
    }
});

searchInput.addEventListener('input', renderApp);

// EVENT DELEGATION: Grid Interaction
studentListEl.addEventListener('click', (e) => {
    const td = e.target.closest('td');
    if (!td || !td.classList.contains('day-cell')) return;

    const tr = td.closest('tr');
    const id = parseInt(tr.getAttribute('data-id'));
    const dateKey = td.getAttribute('data-date');

    cycleAttendance(id, dateKey);
});

// Init
const init = () => {
    loadStudents();
    renderApp();
};

document.addEventListener('DOMContentLoaded', init);
