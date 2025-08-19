const form = document.getElementById("issueForm");
const tableBody = document.getElementById("issuesTable");

// Load issues
async function loadIssues() {
  const res = await fetch("/api/issues");
  const issues = await res.json();
  tableBody.innerHTML = "";
  issues.forEach(issue => {
    tableBody.innerHTML += `
      <tr>
        <td>${issue.id}</td>
        <td>${issue.title}</td>
        <td>${issue.priority}</td>
        <td>${issue.status}</td>
        <td>
          ${issue.status === "Open" ? `<button onclick="resolveIssue(${issue.id})">Resolve</button>` : "✔️"}
        </td>
      </tr>
    `;
  });
}

// Add issue
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value;
  const description = document.getElementById("description").value;
  const priority = document.getElementById("priority").value;

  await fetch("/api/issues", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, description, priority })
  });

  form.reset();
  loadIssues();
});

// Resolve issue
async function resolveIssue(id) {
  await fetch(`/api/issues/${id}`, { method: "PUT" });
  loadIssues();
}

// Initial load
loadIssues();
