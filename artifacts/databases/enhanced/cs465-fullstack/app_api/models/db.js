const mongoose = require('mongoose');
const host = process.env.DB_HOST || '127.0.0.1';
const dbURI = process.env.MONGODB_URI || `mongodb://${host}/travlr`;

const readLine = require('readline');

// Disable buffering of database operations
mongoose.set('bufferCommands', false);

// Build the connection string and set the connection timeout.
// timeout is in milliseconds.
// Establish the database connection
const connect = async () => {
    try {
        await mongoose.connect(dbURI, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 10000
        });
    } catch (err) {
        console.error('Initial database connection failed:', err.name);
    }
};



// Monitor connection events
mongoose.connection.on('connected', () => {
    console.log('Mongoose connected successfully');
});

mongoose.connection.on('error', err => {
    console.error('Mongoose connection error:', err.name);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});

mongoose.connection.on('reconnected', () => {
    console.log('Mongoose reconnected successfully');
});

// Windows specific listener
if (process.platform === 'win32') {
  const rl = readLine.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  rl.on('SIGINT', () => {
    process.emit('SIGINT');
  });
}



// Event listeners for shutdowns
// Configure for graceful shutdown
const gracefulShutdown = async (msg) => {
    try {
        await mongoose.connection.close();
        console.log(`Mongoose disconnected through ${msg}`);
    } catch (err) {
        console.error('Database shutdown error:', err.name);
        throw err;
    }
};

// Called when nodemon restarts
process.once('SIGUSR2', async () => {
    try {
        await gracefulShutdown('nodemon restart');
        process.kill(process.pid, 'SIGUSR2');
    } catch (err) {
        process.exit(1);
    }
});


// Called on app termination
process.once('SIGINT', async () => {
    try {
        await gracefulShutdown('app termination');
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
});



// Called on hosting platform termination
process.once('SIGTERM', async () => {
    try {
        await gracefulShutdown('server shutdown');
        process.exit(0);
    } catch (err) {
        process.exit(1);
    }
});

// Import the mongoose schema
require('./travlr');

// Make initial connection
connect();

module.exports = mongoose;