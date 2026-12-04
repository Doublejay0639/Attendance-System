import mongoose from 'mongoose';

// mongoose.connection.readyState: 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting

export const getSystemHealth = () => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = dbState === 1 ? 'connected' : 'not_connected';

  return {
    status: 'ok',
    db: dbStatus,
    timestamp: new Date().toISOString(),
  };
};
