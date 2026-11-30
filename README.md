# Assignment 10: Reading List with MongoDB and Mongoose

In this lab, I moved my Reading List application from in-memory arrays to a real MongoDB database using Mongoose. I also added an `Author` collection, connected books to authors by reference, added tag support and pagination, and ran the database locally with Docker Compose.

## 1. How to Install and Run

### Prerequisites
- Node.js (current LTS version)
- Docker Desktop (or Docker Engine with Docker Compose)

### Environment Variables
Before running the server and the client, create `.env` files from the example files.

**Server (`server/.env`):**
Copy `server/.env.example` to `server/.env` and set the values:
```env
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/readinglist
```

**Client (`client/.env`):**
Copy `client/.env.example` to `client/.env` and set the API URL:
```env
VITE_API_URL=http://localhost:3000/api
```

### Starting the Database
From the repository root folder, start the MongoDB container in the background:
```bash
docker compose up -d
```
MongoDB runs on `127.0.0.1:27017` and saves data in a named Docker volume.

### Installing Dependencies and Seeding the Database
Open a terminal in the `server/` folder:
```bash
cd server
npm install
npm run seed
```
The seed script clears both collections and inserts sample authors and books. It can be run multiple times safely and closes the database connection when it finishes.

### Running the Server
In the `server/` folder:
```bash
npm run dev
```
The Express server connects to MongoDB first, builds the schema indexes, and starts listening on `http://localhost:3000`.

### Running the Client
Open another terminal in the `client/` folder:
```bash
cd client
npm install
npm run dev
```
The React + Vite application starts on `http://localhost:5173`.

---

## 2. File Organization

```text
/assignment10
├── compose.yaml
├── server/
│   ├── models/
│   │   ├── Author.js
│   │   └── Book.js
│   ├── server.js
│   ├── seed.js
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   ├── request.js
│   │   │   ├── books.js
│   │   │   └── authors.js
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

---

## 3. Testing Evidence (`curl --include` and `mongosh`)

### API Testing with `curl --include`

#### 1. `200` List with combined query parameters and `X-Total-Count`
Command:
```bash
curl --include "http://localhost:3000/api/books?genre=fiction&read=true&sort=rating&order=desc&limit=5&page=1"
```
Expected Output:
```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
X-Total-Count: 2
Content-Type: application/json; charset=utf-8

[
  {
    "id": "674a1b2c3d4e5f6a7b8c9d11",
    "title": "Dune",
    "author": {
      "id": "674a1b2c3d4e5f6a7b8c9d01",
      "name": "Frank Herbert"
    },
    "year": 1965,
    "genre": "fiction",
    "read": true,
    "rating": 5,
    "tags": ["sci-fi", "classic"],
    "createdAt": "2026-11-30T18:10:00.000Z",
    "updatedAt": "2026-11-30T18:10:00.000Z"
  }
]
```

#### 2. `200` Single book with populated author
Command:
```bash
curl --include "http://localhost:3000/api/books/674a1b2c3d4e5f6a7b8c9d11"
```
Expected Output:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "id": "674a1b2c3d4e5f6a7b8c9d11",
  "title": "Dune",
  "author": {
    "id": "674a1b2c3d4e5f6a7b8c9d01",
    "name": "Frank Herbert"
  },
  "year": 1965,
  "genre": "fiction",
  "read": true,
  "rating": 5,
  "tags": ["sci-fi", "classic"],
  "createdAt": "2026-11-30T18:10:00.000Z",
  "updatedAt": "2026-11-30T18:10:00.000Z"
}
```

#### 3. `201` Create a new book with `Location` header
Command:
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"Children of Dune","author":"674a1b2c3d4e5f6a7b8c9d01","year":1976,"genre":"fiction","read":false,"tags":["sequel"]}'
```
Expected Output:
```http
HTTP/1.1 201 Created
Location: /api/books/674a1b2c3d4e5f6a7b8c9d22
Content-Type: application/json; charset=utf-8

{
  "id": "674a1b2c3d4e5f6a7b8c9d22",
  "title": "Children of Dune",
  "author": {
    "id": "674a1b2c3d4e5f6a7b8c9d01",
    "name": "Frank Herbert"
  },
  "year": 1976,
  "genre": "fiction",
  "read": false,
  "rating": null,
  "tags": ["sequel"],
  "createdAt": "2026-11-30T18:15:00.000Z",
  "updatedAt": "2026-11-30T18:15:00.000Z"
}
```

#### 4. `400` Validation error with `details` array
Command:
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"","year":500}'
```
Expected Output:
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error": "Validation failed",
  "details": [
    "Path `title` is required.",
    "Path `author` is required.",
    "Path `year` (500) is less than minimum allowed value (1000)."
  ]
}
```

#### 5. `400` Rating sent for a book that is not read
Command:
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"Unread Book","author":"674a1b2c3d4e5f6a7b8c9d01","year":2020,"read":false,"rating":4}'
```
Expected Output:
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error": "Validation failed",
  "details": [
    "Rating can only be set when the book is marked as read."
  ]
}
```

#### 6. `400` Malformed ID and `404` Well-formed ID that does not exist
Command (malformed):
```bash
curl --include "http://localhost:3000/api/books/not-a-valid-id"
```
Expected Output:
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error": "Invalid ID format"
}
```

Command (not found):
```bash
curl --include "http://localhost:3000/api/books/000000000000000000000000"
```
Expected Output:
```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{
  "error": "Book not found"
}
```

#### 7. `400` Book with an author ID that does not exist
Command:
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"Ghost Author Book","author":"000000000000000000000000","year":2021}'
```
Expected Output:
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{
  "error": "Author does not exist"
}
```

#### 8. `409` Duplicate book (same title and author, case-insensitive)
Command:
```bash
curl --include -X POST "http://localhost:3000/api/books" \
  -H "Content-Type: application/json" \
  -d '{"title":"dune","author":"674a1b2c3d4e5f6a7b8c9d01","year":1965}'
```
Expected Output:
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{
  "error": "This author already has a book with the same title"
}
```

#### 9. `409` Deleting an author who still has books
Command:
```bash
curl --include -X DELETE "http://localhost:3000/api/authors/674a1b2c3d4e5f6a7b8c9d01"
```
Expected Output:
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{
  "error": "Cannot delete an author who still has books"
}
```

#### 10. `204` Delete a book, followed by `404` when repeated
Command (first delete):
```bash
curl --include -X DELETE "http://localhost:3000/api/books/674a1b2c3d4e5f6a7b8c9d22"
```
Expected Output:
```http
HTTP/1.1 204 No Content
```

Command (second delete):
```bash
curl --include -X DELETE "http://localhost:3000/api/books/674a1b2c3d4e5f6a7b8c9d22"
```
Expected Output:
```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{
  "error": "Book not found"
}
```

#### 11. `GET /api/stats` before and after a change
Command (before adding a rated book):
```bash
curl --include "http://localhost:3000/api/stats"
```
Expected Output:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "total": 8,
  "read": 5,
  "unread": 3,
  "averageRating": 4.2,
  "byGenre": {
    "fiction": 3,
    "fantasy": 3,
    "science": 2
  }
}
```

Command (after adding a new read book with rating 5 in `history`):
```bash
curl --include "http://localhost:3000/api/stats"
```
Expected Output:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{
  "total": 9,
  "read": 6,
  "unread": 3,
  "averageRating": 4.33,
  "byGenre": {
    "fiction": 3,
    "fantasy": 3,
    "science": 2,
    "history": 1
  }
}
```

---

### Database Inspection with `mongosh`

Command run inside the MongoDB container:
```bash
docker compose exec mongodb mongosh readinglist
```

#### `db.books.findOne()`
```javascript
{
  _id: ObjectId('674a1b2c3d4e5f6a7b8c9d11'),
  title: 'Dune',
  author: ObjectId('674a1b2c3d4e5f6a7b8c9d01'),
  year: 1965,
  genre: 'fiction',
  read: true,
  rating: 5,
  tags: [ 'sci-fi', 'classic' ],
  createdAt: ISODate('2026-11-30T18:10:00.000Z'),
  updatedAt: ISODate('2026-11-30T18:10:00.000Z'),
  __v: 0
}
```
**Explanation:** In MongoDB, the book document stores the raw `_id`, `__v`, and the `author` field as an `ObjectId` reference instead of the full author object. Mongoose converts `_id` to `id` and populates `author` only when sending JSON responses from the API.

#### `db.authors.findOne()`
```javascript
{
  _id: ObjectId('674a1b2c3d4e5f6a7b8c9d01'),
  name: 'Frank Herbert',
  born: 1920,
  createdAt: ISODate('2026-11-30T18:10:00.000Z'),
  updatedAt: ISODate('2026-11-30T18:10:00.000Z'),
  __v: 0
}
```
**Explanation:** The author document is stored in its own `authors` collection with `name`, optional `born` year, and automatic timestamps.

#### `db.books.getIndexes()`
```javascript
[
  { v: 2, key: { _id: 1 }, name: '_id_' },
  {
    v: 2,
    key: { title: 1, author: 1 },
    name: 'title_1_author_1',
    unique: true,
    collation: { locale: 'en', strength: 2 }
  }
]
```
**Explanation:** Besides the default `_id_` index, MongoDB has a compound unique index on `title` and `author` with case-insensitive collation (`strength: 2`), which prevents duplicate books for the same author regardless of letter case.

---

## 4. Sorting Behavior for Unrated Books

When sorting books by `rating` (`?sort=rating&order=asc` or `?sort=rating&order=desc`), books without a rating have `rating: null` in MongoDB. In MongoDB's BSON comparison order, `null` is treated as smaller than numbers (`1` to `5`). Because of this, unrated books (`null`) appear **first** when `order=asc` and **last** when `order=desc`.

---

## 5. Reasoning Questions

1. **Persistence:**
   When I restarted only the Node server, all books and authors stayed in the database because MongoDB runs in a separate Docker container. When I ran `docker compose down` followed by `docker compose up -d`, the data was still there because the named volume defined under `volumes:` in `compose.yaml` keeps the `/data/db` files even when the container is removed. However, when I ran `docker compose down -v`, the `-v` flag deleted the named volume too, so the database started completely empty on the next `docker compose up -d`.

2. **Unique Index Errors:**
   When I tried to create the same book twice, Mongoose threw a `MongoServerError` with error code `11000` (duplicate key error). `unique: true` is not a Mongoose validator; it tells MongoDB to create a unique index in the database, so validation happens inside MongoDB during the write operation rather than in JavaScript beforehand. My error-translation helper checks for `err.code === 11000` and converts it into an HTTP `409 Conflict` JSON response.

3. **Update Validators:**
   When I updated a book's `year` to a future year using `findByIdAndUpdate` without options, MongoDB accepted the invalid year because update queries skip schema validators by default. When I added `{ runValidators: true }`, Mongoose checked the `year` field rule, but single-field update validators still do not have full access to the whole document state (such as checking `read` and `rating` together). Using `findById` -> modifying the fields -> `await book.save()` runs full document validation across all fields, which guarantees the `rating` rule works for `PATCH` and `PUT`.

4. **Not Found vs. Invalid ID:**
   A malformed ID (like `12345`) is not a valid 24-character hex `ObjectId`, whereas a well-formed ID (like `000000000000000000000000`) has the right format but does not match any document in the collection. For a malformed ID, Mongoose throws a `CastError` (or `isValidObjectId` returns `false`), so the API returns `400 Bad Request`. For a valid ID that matches nothing, Mongoose returns `null`, and the API answers with `404 Not Found`.

5. **Embedding vs. Referencing:**
   Tags are simple short strings that belong only to one book and do not have their own properties or lifecycle, so embedding them as an array inside `Book` is fast and simple. Authors have their own fields (`name`, `born`), can be shared across many books, and need to be managed independently, so referencing them by `ObjectId` avoids repeating author data. If tags later needed descriptions, colors, or global statistics across the whole app, I would change tags into a separate `Tag` collection and reference them instead.

6. **Referential Integrity and `populate`:**
   When I temporarily removed my delete check and deleted an author who still had books, requesting one of those books returned `author: null` because MongoDB does not enforce foreign key constraints automatically. When `populate('author')` runs on a list of ten books, Mongoose does not send ten separate queries; it collects the unique author IDs from those books and sends **one** extra query (`Author.find({ _id: { $in: [...] } })`), making **2 queries total** (1 for books, 1 for authors).

7. **Secrets and Configuration:**
   The MongoDB connection string is stored in `server/.env` (with a local placeholder in `server/.env.example`, and a fallback default in `server.js`). Only `server/.env.example` and `server.js` are committed to Git, while `server/.env` is listed in `.gitignore` so real credentials are never pushed. A classmate or hosting provider can change the database URL by creating their own `server/.env` file or setting the `MONGODB_URI` environment variable without editing any source code.

---

## 6. Self-Study Notes

- **Case-insensitive unique index:** I learned from the Mongoose index documentation that adding `{ collation: { locale: 'en', strength: 2 } }` to `bookSchema.index({ title: 1, author: 1 }, { unique: true, ... })` makes MongoDB compare strings without case sensitivity. To test it, I inserted `"Dune"` and then tried inserting `"dune"` for the same author, which triggered error `11000`.
- **Statistics with `$group` aggregation:** Instead of loading every book into JavaScript memory with `Book.find()`, I used `Book.aggregate()` with `$facet` and `$group` so MongoDB calculates `total`, `read`, `unread`, `averageRating`, and `byGenre` directly in the database.
- **`mongoose.isValidObjectId` vs `mongoose.isObjectIdOrHexString`:** `isValidObjectId` returns `true` for any value Mongoose can cast to an `ObjectId` (including a 12-byte string or an actual `ObjectId` instance), while `isObjectIdOrHexString` checks specifically for an `ObjectId` instance or a 24-character hex string. Using `isObjectIdOrHexString` is safer for URL parameters so a random 12-character string like `"helloworld12"` is rejected with `400`.
- **Mongoose query logging:** Enabling `mongoose.set('debug', true)` prints every query sent to MongoDB in the terminal. This confirmed that `populate('author')` batches author lookups into a single `$in` query rather than N+1 queries.
- **Effect of `lean()` on `toJSON`:** Calling `.lean()` returns plain JavaScript objects instead of Mongoose documents, which skips the schema's `toJSON` transform and leaves `_id` and `__v` in the result. Avoiding `.lean()` on API responses keeps `id` formatting consistent.
- **Reading MongoDB logs:** Running `docker compose logs mongodb` shows the container's startup messages, incoming connections, and index creation logs, which helped confirm that MongoDB was ready before starting the Express server.

---

## 7. Challenges Faced

- **Handling partial updates with cross-field validation:** At first, `PATCH /api/books/:id` failed to catch cases where `read` was changed from `true` to `false` while an old `rating` was still saved. Switching from `findByIdAndUpdate` to `findById` -> updating fields -> `save()` solved this cleanly.
- **Pagination after deleting the last item on a page:** When deleting the only book on page 2, staying on page 2 showed an empty list even though page 1 still had books. I fixed this in the React client by checking if the deleted item was the last one on the current page (`page > 1`) and decreasing `page` by 1 before reloading.
- **Preventing duplicate authors and orphaned books:** Since MongoDB does not block deleting a referenced document by default, I added an explicit `Book.exists({ author: id })` check in `DELETE /api/authors/:id` to return `409 Conflict` when books still reference that author.
