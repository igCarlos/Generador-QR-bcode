let qrCanvas = null;

// Cambiar formulario según tipo
function cambiarFormulario() {
    const tipo = document.getElementById("tipo").value;
    const form = document.getElementById("formulario");

    if (tipo === "url") {
        form.innerHTML = `
            <input type="text" id="url" placeholder="https://ejemplo.com">
        `;
    }

    if (tipo === "wifi") {
        form.innerHTML = `
            <input type="text" id="ssid" placeholder="Nombre de la red (SSID)">
            <input type="password" id="password" placeholder="Contraseña">
            <select id="encryption">
                <option value="WPA">WPA/WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">Sin contraseña</option>
            </select>
        `;
    }

    if (tipo === "contacto") {
        form.innerHTML = `
            <input type="text" id="nombre" placeholder="Nombre completo">
            <input type="text" id="telefono" placeholder="Teléfono">
            <input type="email" id="email" placeholder="Correo electrónico">
            <input type="text" id="empresa" placeholder="Empresa">
        `;
    }
}

// Generar contenido según tipo
function obtenerTextoQR() {
    const tipo = document.getElementById("tipo").value;

    if (tipo === "url") {
        return document.getElementById("url").value;
    }

    if (tipo === "wifi") {
        const ssid = document.getElementById("ssid").value;
        const pass = document.getElementById("password").value;
        const enc = document.getElementById("encryption").value;

        return `WIFI:T:${enc};S:${ssid};P:${pass};;`;
    }

    if (tipo === "contacto") {
        const nombre = document.getElementById("nombre").value;
        const telefono = document.getElementById("telefono").value;
        const email = document.getElementById("email").value;
        const empresa = document.getElementById("empresa").value;

        return `BEGIN:VCARD
        VERSION:3.0
        FN:${nombre}
        TEL:${telefono}
        EMAIL:${email}
        ORG:${empresa}
        END:VCARD`;
    }
}

// Generar QR
function generarQR() {
    const texto = obtenerTextoQR();
    const colorQR = document.getElementById("colorQR").value;
    const colorFondo = document.getElementById("colorFondo").value;
    const size = parseInt(document.getElementById("sizeQR").value);
    const bordes = document.getElementById("bordesRedondeados").checked;
    const degradadoActivo = document.getElementById("usarDegradado").checked;
    const logoFile = document.getElementById("logoInput").files[0];

    const qr = qrcode(0, 'H');
    qr.addData(texto);
    qr.make();

    const cellSize = size / qr.getModuleCount();
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    // Fondo
    ctx.fillStyle = colorFondo;
    ctx.fillRect(0, 0, size, size);

    // Degradado opcional
    if (degradadoActivo) {
        const gradient = ctx.createLinearGradient(0, 0, size, size);
        gradient.addColorStop(0, colorQR);
        gradient.addColorStop(1, "#ff00ff");
        ctx.fillStyle = gradient;
    } else {
        ctx.fillStyle = colorQR;
    }

    for (let row = 0; row < qr.getModuleCount(); row++) {
        for (let col = 0; col < qr.getModuleCount(); col++) {
            if (qr.isDark(row, col)) {

                if (bordes && ctx.roundRect) {
                    ctx.beginPath();
                    ctx.roundRect(
                        col * cellSize,
                        row * cellSize,
                        cellSize,
                        cellSize,
                        4
                    );
                    ctx.fill();
                } else {
                    ctx.fillRect(
                        col * cellSize,
                        row * cellSize,
                        cellSize,
                        cellSize
                    );
                }
            }
        }
    }

    // Agregar logo si existe
    if (logoFile) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const logo = new Image();
            logo.src = event.target.result;

            logo.onload = function() {
                const logoSize = size * 0.25;
                ctx.drawImage(
                    logo,
                    (size - logoSize) / 2,
                    (size - logoSize) / 2,
                    logoSize,
                    logoSize
                );
            };
        };
        reader.readAsDataURL(logoFile);
    }

    const qrDiv = document.getElementById("qr");
    qrDiv.innerHTML = "";
    qrDiv.appendChild(canvas);

    qrCanvas = canvas;
}


// Descargar
function descargarQR() {
    if (!qrCanvas) {
        alert("Primero genera el QR");
        return;
    }

    const enlace = document.createElement("a");
    enlace.href = qrCanvas.toDataURL("image/png");
    enlace.download = "qr-pro.png";
    enlace.click();
}

// Cargar formulario inicial
cambiarFormulario();
