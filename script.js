
javascript
let db;
const request = indexedDB.open("cecytemDB", 1);

request.onupgradeneeded = e =>{
  db = e.target.result;
  db.createObjectStore("justificantes", { keyPath:"id", autoIncrement:true });
};
request.onsuccess = e =>{ db = e.target.result; };

function guardarJustificante() {
    let nombre = document.getElementById("nombre").value;
    let motivo = document.getElementById("motivo").value;
    let fecha = document.getElementById("fecha").value;
    let archivoInput = document.getElementById("archivo");

    if (nombre === "" || motivo === "" || fecha === "" || archivoInput.files.length === 0) {
        alert("Completa todos los campos 🧾");
        return;
    }

    let archivo = archivoInput.files[0].name;

    let justificantes = JSON.parse(localStorage.getItem("justificantes")) || [];

    justificantes.push({
        nombre: nombre,
        motivo: motivo,
        fecha: fecha,
        archivo: archivo
    });

    localStorage.setItem("justificantes", JSON.stringify(justificantes));

    alert("Justificante enviado correctamente 📩");

    // Limpiar formulario
    document.getElementById("nombre").value = "";
    document.getElementById("motivo").value = "";
    document.getElementById("fecha").value = "";
    document.getElementById("archivo").value = "";
}

function cargarTabla(filtro=""){
  const tabla = document.getElementById("tablaJustificantes");
  if(!tabla) return;
  tabla.innerHTML = `<tr><th>Alumno</th><th>Motivo</th><th>Fecha</th><th>Acción</th></tr>`;
  const tx = db.transaction("justificantes","readonly");
  tx.objectStore("justificantes").openCursor().onsuccess = e =>{
    const c = e.target.result;
    if(c){
      const j = c.value;
      if(j.nombre.toLowerCase().includes(filtro.toLowerCase())){
        tabla.innerHTML += `<tr><td>${j.nombre}</td><td>${j.motivo}</td><td>${j.fecha}</td><td><button onclick='borrar(${c.key})'>🗑</button></td></tr>`;
      }
      c.continue();
    }
  }
}

function borrar(id){
  const tx = db.transaction("justificantes","readwrite");
  tx.objectStore("justificantes").delete(id);
  setTimeout(()=>cargarTabla(),200);
}

function buscar(){
  const q = document.getElementById("buscar").value;
  cargarTabla(q);
}

function loginAdmin(){
    let pass = document.getElementById("pass").value;

    if(pass === "admin123"){
        localStorage.setItem("admin", "true");
        alert("Bienvenido admin 😎");
        window.location.href = "ver-justificantes.html";
    } else {
        alert("Contraseña incorrecta ❌");
    }
}


window.onload = ()=> setTimeout(()=>cargarTabla(),500);

async function descargarPDF(){
  const { jsPDF } = window.jspdf; const doc = new jsPDF(); let y=10;
  doc.text("Reporte CECYTEM",10,y); y+=10;
  const tx = db.transaction("justificantes","readonly");
  tx.objectStore("justificantes").openCursor().onsuccess = e=>{
    const c=e.target.result; if(c){ const j=c.value; doc.text(`${j.nombre} - ${j.motivo} - ${j.fecha}`,10,y); y+=8; c.continue(); } else doc.save("reporte.pdf"); }
}

document.getElementById("formJustificante")?.addEventListener("submit", function(e){
    e.preventDefault();

    let alumno = document.getElementById("alumno").value;
    let motivo = document.getElementById("motivo").value;
    let fecha = document.getElementById("fecha").value;
    let archivo = document.getElementById("archivo").files[0].name;

    let datos = JSON.parse(localStorage.getItem("justificantes")) || [];

    datos.push({
        alumno: alumno,
        motivo: motivo,
        fecha: fecha,
        archivo: archivo
    });

    localStorage.setItem("justificantes", JSON.stringify(datos));

    alert("Justificante enviado correctamente 📩");
    this.reset();
});
function buscar(){
    let texto = document.getElementById("buscar").value.toLowerCase();
    let datos = JSON.parse(localStorage.getItem("justificantes")) || [];
    let tabla = document.getElementById("tablaJustificantes");

    tabla.innerHTML = "<tr><th>Alumno</th><th>Motivo</th><th>Fecha</th><th>Archivo</th></tr>";

    datos.filter(j => j.nombre.toLowerCase().includes(texto))
         .forEach(j => {
            let fila = tabla.insertRow();
            fila.insertCell(0).innerText = j.nombre;
            fila.insertCell(1).innerText = j.motivo;
            fila.insertCell(2).innerText = j.fecha;
            fila.insertCell(3).innerText = j.archivo;
         });
}

function mostrarTodos(){
    location.reload();
}
