import { createBadge } from './badge.js';
import '../styles/card.css';

// "badge" ahora recibe directamente el string HTML (ej: '<span class="...">...</span>')
// Le ponemos = '' por defecto por si no se envía nada
export function createProfileCard({ name, role, badge = '' }) {
  return `
    <div class="mi-card">
      <h2 class="mi-card__name">${name}</h2>
      <p class="mi-card__role">${role}</p>
      ${badge}
    </div>
  `;
}
