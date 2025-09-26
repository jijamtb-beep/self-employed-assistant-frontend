// Файл: frontend/src/firebase.js (Исправленная и полная версия)

import { initializeApp } from "firebase/app";
// 1. Добавляем импорт getAuth - это ключевой сервис для аутентификации
import { getAuth } from "firebase/auth"; 

// Твоя конфигурация Firebase.
// ВАЖНО: Вставь сюда свой НОВЫЙ apiKey после того, как регенерируешь его!
const firebaseConfig = {
  apiKey: "AIzaSyC9mMyrGiWOKRMtuHFX2eh-L5hYZzNlmnE", // <--- ВСТАВЬ СЮДА НОВЫЙ КЛЮЧ
  authDomain: "assistentsaas.firebaseapp.com",
  projectId: "assistentsaas",
  storageBucket: "assistentsaas.appspot.com", // Я исправил опечатку, обычно тут .appspot.com
  messagingSenderId: "584949961342",
  appId: "1:584949961342:web:8d5f174373b7bef4517e2f"
};

// Инициализируем приложение Firebase
const app = initializeApp(firebaseConfig);

// 2. Инициализируем сервис аутентификации и ЭКСПОРТИРУЕМ его,
// чтобы другие компоненты (например, LoginForm) могли его использовать.
export const auth = getAuth(app);

// Аналитику я убрал, чтобы не загромождать код. Она нам пока не нужна для MVP.