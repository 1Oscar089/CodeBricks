import { createBadge } from './badge.js';
import '../styles/card.css';

export function createProfileCard({ name, role, badge }) {
  const badgeHtml = badge ? createBadge(badge, 'red') : '';
  return `
    <div class="mi-card">
      <h2 class="mi-card__name">${name}</h2>
      <p class="mi-card__role">${role}</p>
      ${badgeHtml}
    </div>
  `;
}