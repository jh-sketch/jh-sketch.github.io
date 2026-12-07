


# Computer Science ePortfolio

Welcome to my Southern New Hampshire University Computer Science ePortfolio.

## About Me

I am completing my Bachelor of Science in Computer Science
with a concentration in Software Development at Southern
New Hampshire University.

My background includes extensive experience in automotive
technology, troubleshooting, and problem-solving. Throughout
my computer science program, I have developed skills in
full-stack development, databases, algorithms, artificial
intelligence, and secure software design.

This portfolio showcases my technical projects, the
enhancements I implemented, and my growth as a
computer science professional.


### Explore My Portfolio

[About Me](#about-me) |
[Projects](#selected-projects) |
[Code Review](#code-review)

## Code Review

### CS 499 – Computer Science Capstone


{% include youtubePlayer.html %}

This video is part of my Computer Science Capstone (CS 499) at Southern New Hampshire University. In this code review, I examine my Travlr Getaways application, a full-stack web application I developed during CS 465 Full Stack Development I. I walk through the application's existing functionality, including its structure, database connections, API routes, and authentication. I also identify areas that could be improved, particularly error handling, code organization, security, and overall reliability.

Technologies: JavaScript, Node.js, Express, Angular, MongoDB, Mongoose, and JWT Authentication.
## Selected Projects


### CS 465 – Travlr Getaways

**Software Design and Engineering Enhancement**

Travlr Getaways is a full-stack travel application developed using Node.js, Express, Angular, MongoDB, and Mongoose.

For my CS 499 Capstone, I enhanced the application by implementing centralized API error handling, improving error responses, and increasing the reliability and maintainability of the code.

**Project Artifacts:**

- [Original Travlr Getaways](https://github.com/jh-sketch/jh-sketch.github.io/tree/main/artifacts/software-engineering/original)
- [Enhanced Travlr Getaways](https://github.com/jh-sketch/jh-sketch.github.io/tree/main/artifacts/software-engineering/enhanced)
- [Software Engineering Enhancement Narrative](narratives/software-engineering.html)


### CS 370 – Pirate Intelligent Agent


**Algorithms and Data Structures Enhancement**

The Pirate Intelligent Agent was originally developed during CS 370, where I implemented deep Q-learning to train an intelligent agent to navigate a maze and locate treasure.

For my CS 499 Capstone, I enhanced the project by implementing the A* pathfinding algorithm. This enhancement allows the agent to calculate efficient routes to the treasure using a heuristic-based search algorithm.

I also added automated tests to verify the algorithm's reliability, including tests for blocked starting positions, valid movements, unreachable destinations, and successful navigation from multiple starting locations.

**Technologies and Skills:**

Python, TensorFlow, Jupyter Notebook, reinforcement learning, heuristic search, priority queues, data structures, and automated testing.

**Algorithm Comparison Results:**

| Performance Metric | DQN | A* |
| --- | --- | --- |
| Successful starting positions | 50/50 | 50/50 |
| Success rate | 100% | 100% |
| Average moves | 15.96 | 15.64 |
| Moves from top-left corner | 24 | 24 |

**Automated Testing Results:**

- Shortest path verified at 24 moves.
- Blocked starting cell correctly rejected.
- All 50 valid starting positions reach the treasure.
- Every movement validated.
- Unreachable treasure correctly handled.

All five automated tests passed.


**Project Artifacts:**

- [Original Pirate Intelligent Agent](https://github.com/jh-sketch/jh-sketch.github.io/tree/main/artifacts/algorithms-data-structures/original)
- [Enhanced Pirate Intelligent Agent](https://github.com/jh-sketch/jh-sketch.github.io/tree/main/artifacts/algorithms-data-structures/enhanced)
- [Algorithms and Data Structures Enhancement Narrative](narratives/algorithms-data-structures.html)


### CS 465 – Travlr Getaways

**Database Enhancement**

For my CS 499 Capstone, I further enhanced the Travlr Getaways application by improving database integrity, security, validation, and reliability.

These improvements demonstrate my ability to work with an existing database, perform database migrations, protect sensitive user information, and maintain compatibility with existing application functionality.

**Technologies and Skills:**

MongoDB, Mongoose, Node.js, JavaScript, database indexing, schema validation, database migration, password hashing, and automated testing.

**Key Database Enhancements:**

- Converted the existing trip code index into a unique index.
- Improved schema validation and string normalization.
- Implemented automatic record timestamps.
- Increased PBKDF2 password hashing iterations from 1,000 to 220,000.
- Implemented constant-time password comparison.
- Added automatic password hash upgrades for existing users.
- Protected sensitive user information during JSON serialization.
- Improved database connection management and recovery.

**Database Enhancement Results:**

| Performance Metric | Result |
| --- | --- |
| Automated tests passed | 18/18 |
| Existing trip records preserved | 6/6 |
| Unique index migration | Successful |
| Original PBKDF2 iterations | 1,000 |
| Enhanced PBKDF2 iterations | 220,000 |
| Database outage response | HTTP 503 |
| Database recovery response | HTTP 200 |
| Existing account compatibility | Maintained |

**Project Artifacts:**

- [Original Database Artifact](https://github.com/jh-sketch/jh-sketch.github.io/tree/main/artifacts/databases/original)
- [Enhanced Database Artifact](https://github.com/jh-sketch/jh-sketch.github.io/tree/main/artifacts/databases/enhanced)
- [Database Enhancement Narrative](narratives/databases.html)
- [Technical Documentation](https://github.com/jh-sketch/jh-sketch.github.io/blob/main/artifacts/databases/enhanced/docs/DATABASE_ENHANCEMENTS.md)





