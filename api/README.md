# Library Management System

## Project Overview

The Library Management System is a backend application designed to manage a library's book catalog using NestJS, Prisma ORM and PostgreSQL.

The project implements a relational database structure for managing books, genres, users, roles and reviews.

## Technologies Used

- NestJS
- TypeScript
- Prisma ORM 6
- PostgreSQL
- Neon PostgreSQL (database hosting)

## Database Schema

The database contains five main components:

### 1. Role Enum

Defines two user roles:
- PATRON
- LIBRARIAN

### 2. User Model

Stores user information, including name, email, password and role.

### 3. Genre Model

Stores book genres. Each genre can be associated with multiple books.

### 4. Book Model

Stores book details, including title, author, ISBN and publication date.

Each book references a genre through the `genreId` foreign key.

### 5. Review Model

Stores book reviews, including rating, comment, bookId and userId.

## Schema Decisions

The Book model references Genre through a foreign key (`genreId`) rather than embedding genre information directly inside the Book model.

This decision follows relational database normalization principles.

A single genre can be associated with many books, while each book belongs to one genre. Using a foreign key avoids repeating genre information in multiple book records and improves data consistency.

For example, if the name of a genre changes, it only needs to be updated in the Genre table rather than in every associated Book record.

Prisma implements this relationship using the `@relation` attribute.

## Database Seeding

The seed script is located at `api/prisma/seed.ts`.

It inserts:
- 4 genres: Fiction, Science, History and Technology.
- 16 books distributed across the four genres.

The script uses upsert operations to avoid creating duplicate records when executed repeatedly.

## Database Migration

The database schema is managed using Prisma Migrate.

To apply migrations:

```bash
npx prisma migrate dev --name init
```

## Running the Seed Script

From the `api` directory:

```bash
npx tsx prisma/seed.ts
```

## Running the Application

From the `api` directory:

```bash
npm install
npm run start:dev
```

## Environment Configuration

Create an `.env` file inside the `api` directory.

Configure the PostgreSQL connection using:

`DATABASE_URL`

A sample configuration is available in `api/.env.example`.

Never commit actual database credentials to version control.

## Prisma vs Document Databases

One difference I noticed when modelling with Prisma compared to a document database is how relationships are handled.

In Prisma with PostgreSQL, related data is connected using foreign keys and explicit relations. In a document database, related information can instead be embedded within documents.

Prisma's relational approach makes it easier to maintain consistency and avoid unnecessary duplication when managing related records such as books and genres.
