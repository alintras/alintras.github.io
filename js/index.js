function getGreeting(hour) {
    if (hour < 5)  return 'Hey there!';
    if (hour < 12) return 'Good morning!';
    if (hour < 18) return 'Hey there!';
    if (hour < 22) return 'Hey there!';
    return 'Burning the midnight oil?';
}

function getSignoff(hour) {
    if (hour < 12) return 'Welcome to my page. Have a nice day!';
    if (hour < 18) return 'Welcome to my page. Have a good rest of your day!';
    return 'Welcome to my page. Have a good evening!';
}

// CLOCK + GREETING
setInterval(() => {
    const now = new Date();
    document.getElementById("clock").textContent = now.toLocaleTimeString();
    document.getElementById("greeting").textContent = getGreeting(now.getHours());
    document.getElementById("signoff").textContent = getSignoff(now.getHours());
}, 1000);

// DETAILS TOGGLE TEXT
document.querySelectorAll(".search-help").forEach(details => {
    const summary = details.querySelector(".search-help-summary");

    details.addEventListener("toggle", () => {
        summary.textContent = details.open
            ? "[-] Try out search keywords!"
            : "[+] Try out search keywords!";
    });
});

// SEARCH EVENTS
document.getElementById("search-input").addEventListener("input", filterSite);

document.getElementById("search-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") doSearch();
});

document.getElementById("search-button").addEventListener("click", doSearch);
document.getElementById("search-clear").addEventListener("click", clearSearchInput);
document.getElementById("engine-select").addEventListener("change", saveEngine);

// THEME BUTTON
document.getElementById("theme-toggle").addEventListener("click", toggleTheme);

// LATEST UPDATE
async function fetchLatestCommit(username, repo) {
    const messageElement = document.getElementById('commit-message');
    const dateElement = document.getElementById('commit-date');

    try {
      const response = await fetch(
        `https://api.github.com/repos/${username}/${repo}/commits?per_page=100`,
        { cache: 'no-store' }
      );
      if (!response.ok) throw new Error('Network response was not ok');

      const data = await response.json();
      const lastCommit = Array.isArray(data)
        ? data.find(c => {
            const rawMsg = c?.commit?.message;
            if (!rawMsg) return false;
            const firstLine = rawMsg.split('\n')[0].trim().toLowerCase();
            return !firstLine.startsWith('mc:') && !firstLine.includes('mc-status.json');
          })
        : null;

      if (!lastCommit) {
        messageElement.textContent = 'No recent non-status commits.';
        return;
      }

      messageElement.textContent = lastCommit.commit.message.split('\n')[0];

      const commitDate = new Date(lastCommit.commit.author.date);
      dateElement.textContent = `(${commitDate.toLocaleDateString()})`;
    } catch (error) {
      console.error('Error fetching GitHub commit:', error);
      messageElement.textContent = 'Failed to load update.';
    }
}
  
fetchLatestCommit('alintras', 'alintras.github.io');

// SERVICE WORKER
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/js/service-worker.js");
}
