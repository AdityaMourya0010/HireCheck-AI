import { createClient } from 'redis';
import dotenv from 'dotenv';
dotenv.config();

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: process.env.REDIS_HOST,
        port: parseInt(process.env.REDIS_PORT),
        tls: false
    }
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

await redisClient.connect();
console.log('Redis Connected');

export default redisClient;