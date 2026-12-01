(() => {
  const $ = id => document.getElementById(id);
  const loginView = $("login-view"), appView = $("app-view");
  const codeInput = $("access-code"), secretWrap = $("admin-secret-wrap");
  let sessionToken = null;

  codeInput.addEventListener("input", () => {
    secretWrap.classList.toggle("hidden", codeInput.value.trim().toUpperCase() !== "ADMIN");
  });

  $("login-form").addEventListener("submit", async event => {
    event.preventDefault();
    const button = $("login-button"), message = $("login-message");
    button.disabled = true; message.textContent = "Memeriksa akses...";
    try {
      const result = await window.RunningCoachAPI.login(
        codeInput.value.trim(),
        $("admin-secret").value
      );
      sessionToken = result.token;
      await showDashboard(result.user);
    } catch (error) {
      message.textContent = error.message || "Tidak dapat masuk.";
    } finally {
      button.disabled = false;
    }
  });

  async function showDashboard(user) {
    const dashboard = await window.RunningCoachAPI.dashboard(sessionToken);
    loginView.classList.add("hidden");
    appView.classList.remove("hidden");
    $("user-label").textContent = user.display_name + " · " + user.role;
    $("welcome-title").textContent = user.role === "ADMIN" ? "Coach Dashboard" : "Athlete Dashboard";
    $("welcome-subtitle").textContent = "Selamat datang, " + user.display_name + ".";
    const tiles = user.role === "ADMIN"
      ? [
          ["Athlete Management", "Kelola profil atlet dan kode akses."],
          ["Training Planner", "Susun dan terbitkan program latihan."],
          ["Performance Analysis", "Tinjau PB, tes, pace, dan zona latihan."],
          ["Training Monitoring", "Pantau laporan harian, mingguan, RPE, HR, dan load."]
        ]
      : [
          ["My Training Program", "Lihat program resmi yang telah disetujui coach."],
          ["Daily Training Report", "Catat latihan aktual, durasi, jarak, dan pace."],
          ["RPE & Heart Rate", "Laporkan RPE dan heart rate latihan."],
          ["Weekly Progress", "Tinjau ringkasan perkembangan mingguan."]
        ];
    $("dashboard-content").innerHTML =
      '<div class="notice">' + escapeHtml(dashboard.message) + '</div>' +
      tiles.map(([title, desc]) => '<article class="tile"><h3>' + title +
        '</h3><p>' + desc + '</p></article>').join("");
  }

  $("logout-button").addEventListener("click", async () => {
    try { if (sessionToken) await window.RunningCoachAPI.logout(sessionToken); } catch (_) {}
    sessionToken = null;
    appView.classList.add("hidden"); loginView.classList.remove("hidden");
    $("login-form").reset(); secretWrap.classList.add("hidden"); $("login-message").textContent = "";
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
})();
