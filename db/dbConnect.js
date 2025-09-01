import fp from "fastify-plugin";
import mongoose from "mongoose";
import { configDotenv } from "dotenv";
configDotenv();


        console.log(process.env.MONGO_URI)


const dbConnect = fp(async (fastify, opts) => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        fastify.decorate("mongoose", mongoose);
        fastify.log.info(`Connected:-------->MongoDB connected successfully!!!`);


    } catch (error) {

        fastify.log.error(`Error: ============>${error}`);
        process.exit(1);

    }

});
export default dbConnect;