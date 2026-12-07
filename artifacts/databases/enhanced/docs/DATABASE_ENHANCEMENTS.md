
# Travlr Getaways – Database Enhancements

## CS 499: Computer Science Capstone

### Project Overview

Travlr Getaways is a full-stack travel application originally
developed during CS 465. The application uses MongoDB and
Mongoose to store and manage travel packages and user accounts.

The purpose of this enhancement was to improve database
integrity, reliability, security, and maintainability while
preserving existing application functionality and records.

## Technologies Used

- MongoDB 8.3.7
- Mongoose 9.10.2
- Node.js 20.20.2
- Express
- Passport.js
- Node.js Crypto
- JSON Web Tokens (JWT)
- Node.js built-in testing framework

## Database Enhancements

### 1. Trip Schema Improvements

- Enforced unique trip codes.
- Added string normalization using trim.
- Validated nonnegative prices with up to two decimal places.
- Added automatic creation and modification timestamps.
- Preserved required field validation.
- Retained indexing on trip names.
- Preserved validation during database updates.

The price field was retained as a string to maintain
compatibility with existing records and application components.

### 2. Database Index Migration

The original trip code index improved query performance but
did not prevent duplicate trip codes.

The existing index was converted into a unique index without
deleting or recreating the trips collection.

Before performing the migration, an aggregation pipeline was
used to identify existing duplicate trip codes.

```javascript
db.trips.aggregate([
    {
        $group: {
            _id: "$code",
            count: { $sum: 1 }
        }
    },
    {
        $match: {
            count: { $gt: 1 }
        }
    }
]).toArray()
```

The query returned an empty array, confirming that no
duplicate trip codes existed.

The following commands were used to migrate the existing
index in MongoDB.

#### Prepare the index for conversion

```javascript
db.runCommand({
    collMod: "trips",
    index: {
        name: "code_1",
        prepareUnique: true
    }
})
```

#### Perform a dry run

```javascript
db.runCommand({
    collMod: "trips",
    index: {
        name: "code_1",
        unique: true
    },
    dryRun: true
})
```

#### Convert the index

```javascript
db.runCommand({
    collMod: "trips",
    index: {
        name: "code_1",
        unique: true
    }
})
```

#### Verify the migration

```javascript
db.trips.getIndexes()
```

```javascript
db.trips.countDocuments()
```

The migration was completed successfully, and all six
existing trip records were preserved.

These migration commands are intended for an existing
database with a non-unique code_1 index. A new database
can create the unique index directly from the enhanced
Mongoose schema.

![Unique Index Verification](unique-index-migration.png)

### 3. User Database Security

The user schema and authentication process were enhanced
to improve the security of stored user information.

Improvements include:

- Email format validation.
- Email normalization and whitespace removal.
- Required password hashes and salts.
- PBKDF2-HMAC-SHA512 password hashing.
- Increased password hashing iterations from 1,000
  to 220,000 for new and upgraded passwords.
- Constant-time password hash comparison.
- Backward compatibility with legacy password hashes.
- Automatic password hash upgrades after successful login.
- Removal of sensitive password fields from serialized
  user documents.
- Automatic record timestamps.

Existing users can continue using their original passwords
while their stored password hashes are upgraded after
successful authentication.

### 4. Database Connection Management

Database connection management was improved by implementing:

- Environment-based database connection configuration.
- Server selection timeouts.
- Network connection timeouts.
- Disabled database operation buffering.
- Asynchronous connection handling.
- Connection and reconnection event monitoring.
- Asynchronous graceful database shutdown.
- Connection logging that avoids exposing database URIs.

### 5. Database Error Handling

Centralized API error handling was enhanced to provide
consistent responses while limiting the exposure of
internal database information.

| Error | HTTP Status |
|---|---|
| Invalid database value | 400 |
| Schema validation failure | 400 |
| Missing trip record | 404 |
| Duplicate database key | 409 |
| Database unavailable | 503 |
| Unexpected server error | 500 |

A database connection-readiness middleware was also
implemented to prevent API requests from attempting
database operations when Mongoose reports that the
database is unavailable.

## Automated Testing

An automated test suite was developed using Node.js's
built-in testing framework.

The tests use an isolated, randomly named MongoDB
database to avoid modifying existing application data.

To execute the tests, start MongoDB and run the following
command from the project directory:

```bash
node --test tests/database.test.js
```

### Test Results

| Test | Result |
|---|---|
| Valid trip creation | PASS |
| Required field validation | PASS |
| Negative price rejection | PASS |
| Invalid price format rejection | PASS |
| Duplicate trip code rejection | PASS |
| Invalid trip update rejection | PASS |
| Trip whitespace normalization | PASS |
| Automatic trip timestamps | PASS |
| Invalid email rejection | PASS |
| Email normalization | PASS |
| Duplicate email rejection | PASS |
| Correct password verification | PASS |
| Incorrect password rejection | PASS |
| Stronger password hashing | PASS |
| Legacy password compatibility | PASS |
| Sensitive JSON field protection | PASS |
| Unique trip index enforcement | PASS |
| Automatic legacy password migration | PASS |

### Final Results

- Total tests: 18
- Passed: 18
- Failed: 0
- Skipped: 0
- Pass rate: 100%
- Execution time: Approximately 1.55 seconds

![Automated Database Tests](database-tests.jpg)

## Application Integration Testing

Additional integration testing was performed to evaluate
database connectivity, availability, and recovery.

| Test Scenario | Result |
|---|---|
| Application startup | PASS |
| Retrieve existing trip records | PASS |
| Normal database operation – HTTP 200 | PASS |
| Database unavailable – HTTP 503 | PASS |
| Database recovery – HTTP 200 | PASS |
| Preservation of six existing records | PASS |

During the database outage test, MongoDB was stopped
while the application was running. The API returned a
controlled HTTP 503 response.

After MongoDB was restarted, the API successfully
returned HTTP 200 and retrieved all six existing trips.

## Design Trade-offs and Limitations

- Stronger password hashing increases computational cost.
- Synchronous password hashing can block the Node.js
  event loop under heavy workloads.
- Legacy password hashes remain unchanged until users
  successfully authenticate.
- Existing documents do not automatically receive
  historical creation timestamps.
- An unsuccessful initial database connection is not
  automatically retried by the current connection code.
- Local MongoDB testing was performed without database
  access control enabled.
- Production deployment would require additional
  authentication, access controls, and security testing.

## Conclusion

These enhancements improved database integrity, data
validation, password security, connection management,
and application reliability.

The successful migration of the existing unique index,
preservation of existing records, 18 passing automated
tests, and successful database outage and recovery tests
demonstrate the effectiveness of the implemented
enhancements.
