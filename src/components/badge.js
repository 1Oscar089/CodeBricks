import '../styles/badge.css';

export function createBadge(text, color = 'blue') {
  if (!text) return '';
  return `<span class="mi-badge mi-badge--${color}">${text}</span>`;
}