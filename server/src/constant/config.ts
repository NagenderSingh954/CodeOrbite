const allowedOrigins = process.env.CORS_ORIGIN?.split(',').map(origin => origin.trim()) ?? ["http://localhost:5173"];


const corsOptions = {
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
};

export {corsOptions,allowedOrigins}