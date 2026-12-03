/**
 * Adresse de l'API.
 * - En développement (ng serve) : proxy.conf.json redirige /api vers http://localhost:5000
 * - Avec Docker : Nginx redirige /api vers le conteneur « backend »
 */
export const API_URL = '/api';
