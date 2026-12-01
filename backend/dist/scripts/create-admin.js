import * as readline from 'node:readline/promises';
import * as bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { UserModel } from '../src/models/User.js';
async function main() {
    await connectDatabase();
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const name = process.env.ADMIN_NAME || await rl.question('Admin name: ');
    const email = (process.env.ADMIN_EMAIL || await rl.question('Admin email: ')).trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD || await rl.question('Admin password (min 8 chars): ');
    rl.close();
    if (!name || !email || password.length < 8)
        throw new Error('Name, email, and a password of at least 8 characters are required');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await UserModel.findOneAndUpdate({ email }, { $set: { name, email, role: 'admin', active: true, approved: true, passwordHash } }, { upsert: true, new: true });
    console.log(`Admin created or updated: ${user.email}`);
    await disconnectDatabase();
}
main().catch(async (error) => { console.error(error instanceof Error ? error.message : error); await disconnectDatabase(); process.exit(1); });
