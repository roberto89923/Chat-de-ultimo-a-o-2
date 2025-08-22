// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyD23osMYWv8pa-s2X3mJJ4BJXm_ks1W-8g",
  authDomain: "chat-de-ultimo-anio-151af.firebaseapp.com",
  projectId: "chat-de-ultimo-anio-151af",
  storageBucket: "chat-de-ultimo-anio-151af.firebasestorage.app",
  messagingSenderId: "294830112867",
  appId: "1:294830112867:web:f0994a44f2bf45ff8f7856",
  measurementId: "G-3R83PY6203"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

// Variables globales
let displayName = null;
let currentUser = null;
let photoURL = null;
let SelectedAvatar = null;

// Elementos del DOM
const userModal = document.getElementById("user-modal");
const startChatBtn = document.getElementById("start-chat-btn");
const usernameInput = document.getElementById("username-input");
const avatarOptions = document.querySelectorAll(".avatar-option");

// Ver si hay un usuario guardado en localStorage
window.addEventListener("load", () => {
  const savedUser = localStorage.getItem("chatUser");

  if (savedUser) {
    const userData = JSON.parse(savedUser);
    displayName = userData.name;
    photoURL = userData.photo;
    currentUser = userData.uid;

    userModal.style.display = "none";
    document.getElementById("chat-container").style.display = "flex";
    document.getElementById("send-btn").disabled = false;

    listenForMessages();
  }
});

// Habilitar botón solo si nombre y avatar están seleccionados
function checkStartReady() {
  if (usernameInput.value.trim() !== "" && SelectedAvatar) {
    startChatBtn.disabled = false;
  } else {
    startChatBtn.disabled = true;
  }
}

// Selección de avatar
avatarOptions.forEach(img => {
  img.addEventListener("click", () => {
    avatarOptions.forEach(i => i.classList.remove("selected"));
    img.classList.add("selected");
    SelectedAvatar = img.src;
    checkStartReady();
  });
});

// Escuchar cambios en el input de nombre
usernameInput.addEventListener("input", checkStartReady);

// Al hacer clic en "Entrar al chat"
startChatBtn.addEventListener("click", () => {
  displayName = usernameInput.value.trim();
  photoURL = SelectedAvatar || "default-avatar.png";
  currentUser = 'user_' + Math.random().toString(36).substr(2, 9);

  // Guardar usuario en localStorage
  localStorage.setItem("chatUser", JSON.stringify({
    uid: currentUser,
    name: displayName,
    photo: photoURL
  }));

  userModal.style.display = "none";
  document.getElementById("chat-container").style.display = "flex";
  document.getElementById("send-btn").disabled = false;

  listenForMessages();
});

// Enviar mensaje
document.getElementById("send-btn").addEventListener("click", sendMessage);
document.getElementById("message-input").addEventListener("keypress", e => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const input = document.getElementById("message-input");
  const text = input.value.trim();

  // No enviar mensajes vacíos
  if (text === "") return;

  db.collection("messages").add({
    text,
    uid: currentUser,
    name: displayName,
    photo: photoURL || "default-avatar.png",
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });

  input.value = "";
}

// Escuchar mensajes en tiempo real
function listenForMessages() {
  db.collection("messages")
    .orderBy("createdAt")
    .onSnapshot(snapshot => {
      const messagesDiv = document.getElementById("messages");
      messagesDiv.innerHTML = ""; 

      snapshot.forEach(doc => {
        const msg = doc.data();

        if (!msg.text || msg.text.trim() === "") return;

        const msgDiv = document.createElement("div");
        msgDiv.classList.add("message");
        msgDiv.classList.add(msg.uid === currentUser ? "mine" : "other");

        const img = document.createElement("img");
        img.src = msg.photo || "default-avatar.png";
        img.onerror = () => {
          img.src = "default-avatar.png";
        };

        const contentDiv = document.createElement("div");
        contentDiv.classList.add("message-content");

        const nameNode = document.createElement("div");
        nameNode.classList.add("message-name");
        nameNode.textContent = msg.name || "Anónimo";

        const textNode = document.createElement("div");
        textNode.textContent = msg.text;

        const timeNode = document.createElement("div");
        timeNode.classList.add("timestamp");
        if (msg.createdAt?.toDate) {
          const time = msg.createdAt.toDate();
          timeNode.textContent = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
        }

        contentDiv.appendChild(nameNode);
        contentDiv.appendChild(textNode);
        contentDiv.appendChild(timeNode);

        msgDiv.appendChild(img);
        msgDiv.appendChild(contentDiv);
        messagesDiv.appendChild(msgDiv);
      });

      // Scroll automático al final
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    });
}

// funcion para cerrar sesion / remover datos de usuario
function logoutUser() {
  localStorage.removeItem("chatUser");
  location.reload();// volver al modal de inicio
}