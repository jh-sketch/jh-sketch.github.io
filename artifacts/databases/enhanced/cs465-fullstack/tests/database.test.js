
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const crypto = require('crypto');

const Trip = require('../app_api/models/travlr');
const User = require('../app_api/models/user');

// Use an isolated database for each test run
const TEST_DB = `travlr_test_${crypto.randomUUID().replace(/-/g, '')}`;

// Connect before running tests
before(async () => {
    await mongoose.connect(
        `mongodb://127.0.0.1:27017/${TEST_DB}`,
        { serverSelectionTimeoutMS: 5000 }
    );

    await Trip.init();
    await User.init();

    console.log('Connected to isolated test database');
});

// Clean up only the isolated test database
after(async () => {
    try {
        if (
            mongoose.connection.readyState === 1 &&
            mongoose.connection.name === TEST_DB
        ) {
            await mongoose.connection.dropDatabase();
        }
    } finally {
        await mongoose.disconnect();
    }
});

// Generate sample trip data
const sampleTrip = (overrides = {}) => ({
    code: 'TEST001',
    name: 'Test Vacation',
    length: '5 nights',
    start: new Date('2027-06-01'),
    resort: 'Test Resort',
    perPerson: '799.99',
    image: 'test.jpg',
    description: 'Automated database test trip',
    ...overrides
});

// Test 1: Valid trip creation
test('Valid trip creation', async () => {
    const trip = await Trip.create(sampleTrip());

    assert.ok(trip._id);
    assert.equal(trip.code, 'TEST001');
});

// Test 2: Required field validation
test('Missing required trip name is rejected', async () => {
    await assert.rejects(
        Trip.create(sampleTrip({
            code: 'TEST002',
            name: ''
        })),
        { name: 'ValidationError' }
    );
});

// Test 3: Negative price validation
test('Negative trip price is rejected', async () => {
    await assert.rejects(
        Trip.create(sampleTrip({
            code: 'TEST003',
            perPerson: '-100'
        })),
        { name: 'ValidationError' }
    );
});

// Test 4: Invalid price format
test('Invalid price format is rejected', async () => {
    await assert.rejects(
        Trip.create(sampleTrip({
            code: 'TEST004',
            perPerson: 'abc'
        })),
        { name: 'ValidationError' }
    );
});

// Test 5: Duplicate trip code
test('Duplicate trip code is rejected', async () => {
    await assert.rejects(
        Trip.create(sampleTrip()),
        { code: 11000 }
    );
});

// Test 6: Invalid trip update
test('Invalid trip update is rejected', async () => {
    await assert.rejects(
        Trip.findOneAndUpdate(
            { code: 'TEST001' },
            { perPerson: '-50' },
            { runValidators: true }
        ).exec(),
        { name: 'ValidationError' }
    );

    const trip = await Trip.findOne({
        code: 'TEST001'
    });

    assert.equal(trip.perPerson, '799.99');
});

// Test 7: String normalization
test('Trip whitespace is removed', async () => {
    const trip = await Trip.create(sampleTrip({
        code: '  TEST007  ',
        name: '  Test Resort Vacation  '
    }));

    assert.equal(trip.code, 'TEST007');
    assert.equal(trip.name, 'Test Resort Vacation');
});

// Test 8: Automatic timestamps
test('Trip timestamps are created automatically', async () => {
    const trip = await Trip.create(sampleTrip({
        code: 'TEST008'
    }));

    assert.ok(trip.createdAt instanceof Date);
    assert.ok(trip.updatedAt instanceof Date);
});

// Test 9: Invalid email validation
test('Invalid email address is rejected', async () => {
    const user = new User({
        name: 'Test User',
        email: 'invalid-email'
    });

    user.setPassword('TestPassword123!');

    await assert.rejects(
        user.save(),
        { name: 'ValidationError' }
    );
});

// Test 10: Email normalization
test('Email is normalized before storage', async () => {
    const user = new User({
        name: 'Test User',
        email: '  TEST@EXAMPLE.COM  '
    });

    user.setPassword('TestPassword123!');
    await user.save();

    assert.equal(user.email, 'test@example.com');
});

// Test 11: Duplicate email validation
test('Duplicate email address is rejected', async () => {
    const user = new User({
        name: 'Duplicate User',
        email: 'TEST@EXAMPLE.COM'
    });

    user.setPassword('TestPassword123!');

    await assert.rejects(
        user.save(),
        { code: 11000 }
    );
});

// Test 12: Correct password verification
test('Correct password is accepted', async () => {
    const user = await User.findOne({
        email: 'test@example.com'
    });

    assert.equal(
        user.validPassword('TestPassword123!'),
        true
    );
});

// Test 13: Incorrect password verification
test('Incorrect password is rejected', async () => {
    const user = await User.findOne({
        email: 'test@example.com'
    });

    assert.equal(
        user.validPassword('WrongPassword'),
        false
    );
});

// Test 14: Enhanced hashing configuration
test('New passwords use stronger hashing', async () => {
    const user = await User.findOne({
        email: 'test@example.com'
    });

    assert.equal(user.passwordIterations, 220000);
    assert.notEqual(user.hash, 'TestPassword123!');
    assert.equal(user.hash.length, 128);
    assert.equal(user.salt.length, 32);
});

// Test 15: Legacy password compatibility
test('Legacy passwords remain compatible', async () => {
    const salt = crypto.randomBytes(16).toString('hex');

    const hash = crypto.pbkdf2Sync(
        'LegacyPassword123!',
        salt,
        1000,
        64,
        'sha512'
    ).toString('hex');

    const user = await User.create({
        name: 'Legacy User',
        email: 'legacy@example.com',
        salt,
        hash
    });

    assert.equal(
        user.validPassword('LegacyPassword123!'),
        true
    );
});

// Test 16: Sensitive user information protection
test('Sensitive user fields are excluded from JSON', async () => {
    const user = await User.findOne({
        email: 'test@example.com'
    });

    const json = user.toJSON();

    assert.equal(json.hash, undefined);
    assert.equal(json.salt, undefined);
    assert.equal(json.passwordIterations, undefined);
});

// Test 17: Unique trip index verification
test('Trip code index enforces uniqueness', async () => {
    const indexes = await Trip.collection.indexes();

    const codeIndex = indexes.find(
        index => index.key.code === 1
    );

    assert.ok(codeIndex);
    assert.equal(codeIndex.unique, true);
});

// Test 18: Automatic legacy password hash upgrade
test('Legacy password is automatically upgraded during login', async () => {
    const passport = require('passport');
    require('../app_api/config/passport');

    const email = 'migration@example.com';
    const password = 'MigrationTest123!';
    const salt = crypto.randomBytes(16).toString('hex');

    const hash = crypto.pbkdf2Sync(
        password,
        salt,
        1000,
        64,
        'sha512'
    ).toString('hex');

    // Create a user with the original hashing configuration
    await User.create({
        name: 'Migration Test User',
        email,
        salt,
        hash
    });

    // Authenticate through the actual Passport strategy
    const authenticatedUser = await new Promise((resolve, reject) => {
        const req = {
            body: {
                email,
                password
            }
        };

        passport.authenticate('local', (err, user) => {
            if (err) {
                return reject(err);
            }

            resolve(user);
        })(req, {}, reject);
    });

    assert.ok(authenticatedUser);

    // Retrieve the updated user from MongoDB
    const upgradedUser = await User.findOne({ email });

    assert.equal(upgradedUser.passwordIterations, 220000);
    assert.notEqual(upgradedUser.hash, hash);
    assert.notEqual(upgradedUser.salt, salt);
    assert.equal(upgradedUser.validPassword(password), true);

    console.log('Legacy password migration verified successfully');
});
