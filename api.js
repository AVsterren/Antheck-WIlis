(function () {
  const config = window.RUNNING_COACH_CONFIG || {};
  async function request(payload) {
    if (!config.API_URL || config.API_URL.includes("PASTE_GAS")) {
      throw new Error("API belum dikonfigurasi. Isi API_URL pada assets/js/config.js.");
    }
    // text/plain menghindari preflight OPTIONS pada banyak konfigurasi browser.
    // Jika respons tetap diblokir CORS/redirect GAS, pasang gateway API dan ubah API_URL.
    const response = await fetch(config.API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow"
    });
    if (!response.ok) throw new Error("Server mengembalikan HTTP " + response.status);
    const data = await response.json();
    if (!data || data.ok !== true) throw new Error(data && data.error ? data.error : "Permintaan gagal.");
    return data;
  }
  window.RunningCoachAPI = {
    login: (code, secret) => request({ action: "login", code, secret: secret || "" }),
    logout: token => request({ action: "logout", token }),
    dashboard: token => request({ action: "dashboard", token })
  };
})();
