#!/usr/bin/env node

const readline = require('readline');

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('========================================');
console.log('Vendor AI Engine - Database Setup');
console.log('========================================\n');

rl.question('Enter your PostgreSQL username (default: postgres): ', (username) => {
    username = username || 'postgres';

    rl.question('Enter your PostgreSQL password: ', (password) => {
        rl.question('Enter database name (default: vendor_ai_engine): ', (dbName) => {
            dbName = dbName || 'vendor_ai_engine';

            rl.question('Enter database host (default: localhost): ', (host) => {
                host = host || 'localhost';

                rl.question('Enter database port (default: 5432): ', (port) => {
                    port = port || '5432';

                    const databaseUrl = `postgresql://${username}:${password}@${host}:${port}/${dbName}?schema=public`;

                    console.log('\n========================================');
                    console.log('Your DATABASE_URL:');
                    console.log('========================================');
                    console.log(databaseUrl);
                    console.log('\nCopy this URL and update your backend/.env file');
                    console.log('\nNext steps:');
                    console.log('1. Update backend/.env with the DATABASE_URL above');
                    console.log('2. Create the database: CREATE DATABASE ' + dbName + ';');
                    console.log('3. Run: npx prisma generate && npx prisma migrate dev');
                    console.log('4. Run: npm run dev');

                    rl.close();
                });
            });
        });
    });
});