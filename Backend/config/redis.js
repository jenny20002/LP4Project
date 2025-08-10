import { createClient } from 'redis';

const client = createClient({
    username: 'default',
    password: 'Kc0gV8E2pN3gwJXlnVHr3MZ2pEexrcAs',
    socket: {
        host: 'redis-12688.c44.us-east-1-2.ec2.redns.redis-cloud.com',
        port: 12688,
        
    }
});

client.on('connect', () => console.log('✅ Redis conectado'));
client.on('error', (err) => console.error('❌ Redis error:', err));

await client.connect();

export default client;
