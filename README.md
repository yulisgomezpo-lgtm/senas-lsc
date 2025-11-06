<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Señas LSC</title>
  <style>
    body {
      font-family: 'Segoe UI', sans-serif;
      background-color: #eaeaea;
      margin: 0;
      padding: 0;
    }
    header {
      background-color: #444;
      color: #fff;
      padding: 10px;
      text-align: center;
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      background-color: #ddd;
      padding: 5px;
    }
    nav button {
      margin: 5px;
      padding: 8px 14px;
      border: none;
      border-radius: 5px;
      background-color: #666;
      color: white;
      cursor: pointer;
    }
    nav button.active {
      background-color: #222;
    }
    main {
      padding: 20px;
    }
    .video-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 15px;
    }
    .card {
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.2);
      overflow: hidden;
      text-align: center;
      padding: 10px;
    }
    .card video {
      width: 100%;
      border-radius: 10px;
    }
    .card h3 {
      margin: 8px 0;
      font-size: 16px;
    }
    .actions {
      display: flex;
      justify-content: space-around;
      margin-top: 5px;
    }
    button {
      cursor: pointer;
    }
    .upload {
      margin: 15px 0;
      padding: 10px;
      background: #444;
      color: white;
      border: none;
      border-radius: 5px;
    }
  </style>
</head>
<body>
  <header><h1>Señas LSC</h1></header>
  <nav id="nav"></nav>
  <main>
    <h2 id="categoryTitle">Selecciona una categoría</h2>
    <input type="file" id="fileInput" accept="video/*" style="display:none" />
    <button class="upload" onclick="addVideo()">➕ Agregar video</button>
    <div class="video-grid" id="videoGrid"></div>
  </main>

  <script>
    const CLOUD_NAME = "dvxjdypl6";
    const UPLOAD_PRESET = "senas_lsc";

    const categories = [
      "Conversación básica", "Saludos", "Familia", "Colores",
      "Números", "Comida", "Animales", "Profesiones",
      "Objetos", "Sentimientos", "Acciones", "Transporte",
      "Tiempo", "Alfabeto"
    ];

    let currentCategory = null;
    let data = JSON.parse(localStorage.getItem("senasLSC") || "{}");

    const nav = document.getElementById("nav");
    const grid = document.getElementById("videoGrid");
    const title = document.getElementById("categoryTitle");
    const fileInput = document.getElementById("fileInput");

    categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.textContent = cat;
      btn.onclick = () => loadCategory(cat, btn);
      nav.appendChild(btn);
    });

    function loadCategory(cat, btn) {
      document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      currentCategory = cat;
      title.textContent = cat;
      render();
    }

    function render() {
      grid.innerHTML = "";
      const list = data[currentCategory] || [];
      if (list.length === 0) {
        grid.innerHTML = "<p>No hay videos en esta categoría.</p>";
        return;
      }
      list.forEach((item, i) => {
        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
          <video src="${item.url}" controls></video>
          <h3>${item.name}</h3>
          <div class="actions">
            <button onclick="renameVideo(${i})">✏️</button>
            <button onclick="deleteVideo(${i})">🗑️</button>
          </div>
        `;
        grid.appendChild(div);
      });
    }

    function addVideo() {
      if (!currentCategory) {
        alert("Primero selecciona una categoría.");
        return;
      }
      fileInput.click();
      fileInput.onchange = async e => {
        const file = e.target.files[0];
        if (!file) return;
        const name = prompt("Nombre de la seña:");
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);

        const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, {
          method: "POST",
          body: formData
        });
        const dataCloud = await res.json();

        if (!data[currentCategory]) data[currentCategory] = [];
        data[currentCategory].push({ name, url: dataCloud.secure_url });
        localStorage.setItem("senasLSC", JSON.stringify(data));
        render();
      };
    }

    function deleteVideo(index) {
      if (!confirm("¿Eliminar este video?")) return;
      data[currentCategory].splice(index, 1);
      localStorage.setItem("senasLSC", JSON.stringify(data));
      render();
    }

    function renameVideo(index) {
      const newName = prompt("Nuevo nombre:", data[currentCategory][index].name);
      if (newName) {
        data[currentCategory][index].name = newName;
        localStorage.setItem("senasLSC", JSON.stringify(data));
        render();
      }
    }
  </script>
</body>
</html>
