import Fastify from "fastify";
import fastifyFormbody from "@fastify/formbody";
import dbConnect from "./db/dbConnect.js";
import fastifyOauth2 from "fastify-oauth2";
import fastifyCookie from "@fastify/cookie";

import { configDotenv } from "dotenv";
import customerRoutes from "./src/routes/customer.route.js";
configDotenv();


const fastify = Fastify({
    logger: true,
});

// Register plugins
fastify.register(fastifyFormbody);
fastify.register(fastifyCookie, { secret: process.env.COOKIE_SECRET || "supersecret" });
fastify.register(dbConnect);
// Register Google OAuth2
fastify.register(fastifyOauth2, {
  name: "googleOAuth2",
  scope: ["profile", "email"],
  credentials: {
    client: {
      id: process.env.GOOGLE_CLIENT_ID,
      secret: process.env.GOOGLE_CLIENT_SECRET,
    },
    auth: fastifyOauth2.GOOGLE_CONFIGURATION,
  },
  startRedirectPath: "/api/v1/auth/google",
  callbackUri: `${process.env.BASE_URL}/api/v1/auth/google/callback`, // e.g. http://localhost:8000
});
fastify.register(customerRoutes)



fastify.get('/', function (request, reply) {
  reply.send({ 
    message: "Server is up and running",
    status: 200,
    success: true,
    error: null

   });
});


const start = async ()=>{
    try {
        await fastify.listen({ port: process.env.PORT || 8000 });
        fastify.log.info(`Fastify server running on port ${fastify.server.address().port}`);

        
    } catch (error) {
        
        fastify.log.error(`Error: ============>${error}`);
        process.exit(1);
        
    }
};
start();