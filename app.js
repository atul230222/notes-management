 /**
 * STELLARLOG - CLIENT ARCHITECTURE UTILITIES
 */
const noteForm = document.getElementById("noteForm");
const noteDate = document.getElementById("noteDate");
const noteTopic = document.getElementById("noteTopic");
const noteText = document.getElementById("noteText");
const notesContainer = document.getElementById("notesContainer");
const viewAllBtn = document.getElementById("viewAllBtn");
const filterDate = document.getElementById("filterDate");
const clearFilter = document.getElementById("clearFilter");
const applyFilterBtn = document.getElementById("applyFilterBtn");

const API_URL = "http://localhost:5001/api/notes";

// Set default fallback input value on launch to current system calendar date
document.addEventListener("DOMContentLoaded", () => {
    const today = new Date().toISOString().split('T')[0];
    if (noteDate) noteDate.value = today;
});

/**
 * REST Engine Fetcher & DOM Engine Renderer
 * @param {string} filterQuery - Target date criteria context 
 */
async function fetchAndRenderNotes(filterQuery = "") {
    try {
        // Build optimal targeted request query endpoints
        const url = filterQuery ? `${API_URL}?date=${encodeURIComponent(filterQuery)}` : API_URL;
        
        // Render immediate clear placeholder state
        notesContainer.innerHTML = `
            <div class="empty-msg">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <h3>Synchronizing</h3>
                <p>Retrieving database contents...</p>
            </div>
        `;

        const response = await fetch(url);
        const result = await response.json();

        notesContainer.innerHTML = "";

        if (!result.success || !result.data || result.data.length === 0) {
            notesContainer.innerHTML = `
                <div class="empty-msg">
                    <i class="fa-regular fa-note-sticky"></i>
                    <h3>No Notes Found</h3>
                    <p>${filterQuery ? 'No notes logged on this date.' : 'Create your first note to get started.'}</p>
                </div>
            `;
            return;
        }

        // Programmatic DOM construction nodes instead of heavy injection strings
        result.data.forEach((note) => {
            const noteEl = document.createElement("div");
            noteEl.className = "note-item";

            noteEl.innerHTML = `
                <div class="note-content">
                    <div class="note-badges">
                        <span class="note-date">
                            <i class="fa-regular fa-calendar"></i>
                            ${note.date}
                        </span>
                        <span class="note-topic">
                            <i class="fa-solid fa-bookmark"></i>
                            ${note.topic}
                        </span>
                    </div>
                    <p class="note-text">${escapeHTML(note.text)}</p>
                </div>
            `;

            // Isolated actions engine container
            const deleteBtn = document.createElement("button");
            deleteBtn.className = "btn-delete";
            deleteBtn.innerHTML = `<i class="fa-solid fa-trash"></i> Delete`;
            
            // Clean dynamic listener to decouple function hooks from global window scope
            deleteBtn.addEventListener("click", () => executeDeleteSequence(note._id, deleteBtn));
            
            noteEl.appendChild(deleteBtn);
            notesContainer.appendChild(noteEl);
        });
    } catch (error) {
        console.error("Fetch Failure: ", error);
        notesContainer.innerHTML = `
            <div class="empty-msg">
                <i class="fa-solid fa-circle-exclamation" style="color: #ef4444;"></i>
                <h3>Service Unreachable</h3>
                <p>Verify backend server runtime operation status on port 5001.</p>
            </div>
        `;
    }
}

/**
 * Form Submission Transaction Engine
 */
noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const submitBtn = noteForm.querySelector("button[type='submit']");
    const originalBtnText = submitBtn.innerHTML;

    const noteData = {
        date: noteDate.value,
        topic: noteTopic.value.trim(),
        text: noteText.value.trim(),
    };

    try {
        // Provide contextual loading feedback UI to prevent double click anomalies
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Saving...`;

        const response = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(noteData)
        });

        if (response.ok) {
            noteForm.reset();
            // Fall back nicely to standard automatic calendar dates
            noteDate.value = new Date().toISOString().split('T')[0];
            filterDate.value = "";
            await fetchAndRenderNotes();
        }
    } catch (error) {
        console.error("Write Error: ", error);
        alert("CRITICAL LOG TRANSACTION FAULT: Review server logs.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
    }
});

/**
 * Contextual Deletion Strategy Module
 * @param {string} id - Explicit Document Target Unique Identifiers
 * @param {HTMLButtonElement} buttonRef - UI Element element instance target
 */
async function executeDeleteSequence(id, buttonRef) {
    if (!confirm("Are you sure you want to permanently discard this entry?")) return;

    try {
        buttonRef.disabled = true;
        buttonRef.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i>`;

        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });

        if (response.ok) {
            // Refreshes the active DOM viewport layout without dropping user filters
            await fetchAndRenderNotes(filterDate.value);
        } else {
            alert("Removal action request denied by core server.");
            buttonRef.disabled = false;
            buttonRef.innerHTML = `<i class="fa-solid fa-trash"></i> Delete`;
        }
    } catch (error) {
        console.error("Destruction Error: ", error);
        buttonRef.disabled = false;
        buttonRef.innerHTML = `<i class="fa-solid fa-trash"></i> Delete`;
    }
}

/**
 * Defensive Text Data Sanitizer (Prevents XSS attacks if users inject script codes)
 */
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

// ==========================================================================
// DECOUPLED CONTROL ENGINE INTERFACE HOOKS
// ==========================================================================
if (applyFilterBtn) {
    applyFilterBtn.addEventListener("click", () => fetchAndRenderNotes(filterDate.value));
}

if (clearFilter) {
    clearFilter.addEventListener("click", () => {
        filterDate.value = "";
        fetchAndRenderNotes();
    });
}

if (viewAllBtn) {
    viewAllBtn.addEventListener("click", () => {
        filterDate.value = "";
        fetchAndRenderNotes();
    });
}

// Runtime Execution Start Trigger
fetchAndRenderNotes();