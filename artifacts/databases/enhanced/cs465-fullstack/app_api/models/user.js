
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

// Password hashing configuration
const LEGACY_ITERATIONS = 1000;
const PASSWORD_ITERATIONS = 220000;
const KEY_LENGTH = 64;
const DIGEST = 'sha512';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
    ]
},



  name: {
    type: String,
    required: true,
    trim: true
    },

   hash: {
        type: String,
        required: true
    },

    salt: {
        type: String,
        required: true
    },
     passwordIterations: {
        type: Number,
        enum: [LEGACY_ITERATIONS, PASSWORD_ITERATIONS]
    }
}, {
    timestamps: true,
    toJSON: {
        transform: function(doc, ret) {
            delete ret.hash;
            delete ret.salt;
            delete ret.passwordIterations;
            return ret;
        }
    }
});

// Method to set the password on this record.
userSchema.methods.setPassword = function(password) {
    this.salt = crypto.randomBytes(16).toString('hex');
    this.passwordIterations = PASSWORD_ITERATIONS;

    this.hash = crypto.pbkdf2Sync(
        password,
        this.salt,
        this.passwordIterations,
        KEY_LENGTH,
        DIGEST
    ).toString('hex');
};

// Verify the entered password
userSchema.methods.validPassword = function(password) {
    if (
        typeof password !== 'string' ||
        !this.salt ||
        !this.hash
    ) {
        return false;
    }

    // Preserve compatibility with existing user records
    const iterations =
        this.passwordIterations || LEGACY_ITERATIONS;

    if (![LEGACY_ITERATIONS, PASSWORD_ITERATIONS].includes(iterations)) {
        return false;
    }

    const suppliedHash = crypto.pbkdf2Sync(
        password,
        this.salt,
        iterations,
        KEY_LENGTH,
        DIGEST
    );

    const storedHash = Buffer.from(this.hash, 'hex');

    if (storedHash.length !== suppliedHash.length) {
        return false;
    }

    return crypto.timingSafeEqual(
        storedHash,
        suppliedHash
    );
};

// Method to generate a JSON Web Token for the current record
userSchema.methods.generateJWT = function() {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            name: this.name
        },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
    );
};
const User = mongoose.model('users', userSchema);
module.exports = User;
