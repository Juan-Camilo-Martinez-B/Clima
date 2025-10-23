// Entorno de desarrollo
export const environment = {
  production: false,
  weatherApi: {
    baseUrl: 'https://api.openweathermap.org/data/2.5',
    apiKey: 'cf3f4897b08153f92f163a6267d0467a', // IMPORTANTE: En producción, mover a variables de entorno del servidor
    defaultUnits: 'metric',
    defaultLang: 'es'
  },
  cache: {
    enabled: true,
    ttl: 300000 // 5 minutos en milisegundos
  },
  logging: {
    enabled: true,
    level: 'debug' // 'debug' | 'info' | 'warn' | 'error'
  }
};

