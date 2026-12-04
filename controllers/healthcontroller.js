import { getSystemHealth } from '../services/health.service.js';


export const checkHealth = (req, res) => {
  const health = getSystemHealth();
  res.status(200).json(health);
};
