// Файл: frontend/src/components/ProtectedRoute.js

import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ token, children }) {
  if (!token) {
    // Если токена нет, перенаправляем на страницу входа
    return <Navigate to="/login" replace />;
  }

  // Если токен есть, показываем дочерний компонент (в нашем случае - MainLayout)
  return children;
}

export default ProtectedRoute;