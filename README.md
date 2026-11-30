# Assignment 10: Reading List with MongoDB and Mongoose

In this lab, I moved my Reading List application from in-memory data to a real MongoDB database using Mongoose. I also added an `Author` collection, connected books to authors by reference, added tag support and pagination, and ran the database locally with Docker Compose.

## 1. How to Install and Run

### Prerequisites
- Node.js (with native `--env-file=.env` and `--watch` support)
- Docker Desktop (or Docker Engine with Docker Compose)

### Environment Variables
Before running the server, create `server/.env` from `server/.env.example`:

```env
PORT=3000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/readinglist
```

On the client side, `client/src/api/http.js` defaults to `http://localhost:3000/api` (and optionally reads `VITE_API_URL` if set).

### Starting the Database
From the repository root folder, start the MongoDB 8 container in the background:

```powershell
docker compose up -d
```

MongoDB binds only to `127.0.0.1:27017` and stores data in the named Docker volume `mongo_data` defined in `compose.yaml` (if a tool references `docker-compose.yaml`, `compose.yaml` is the standard Docker Compose v2 filename).

### Installing Dependencies and Seeding the Database
Open a terminal in the `server/` folder:

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run seed
```

The seed script clears both collections, inserts 5 authors and 9 books across 5 genres, and closes the database connection when it finishes. It is safe to run repeatedly.

### Running the Server
In the `server/` folder:

```powershell
npm start
```

Or with automatic reload during development:

```powershell
npm run dev
```

The Express 5 server connects to MongoDB first, waits for `Author.init()` and `Book.init()` indexes to be ready, and listens on `http://localhost:3000`.

### Running the Client
Open another terminal in the `client/` folder:

```powershell
cd client
npm install
npm run dev
```

The React + Vite application starts on `http://localhost:5173`.

---

## 2. File Organization

```text
lab10/
├── compose.yaml
├── .gitignore
├── README.md
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── app.js
│       ├── db.js
│       ├── seed.js
│       ├── middleware/
│       │   └── errorHandler.js
│       ├── models/
│       │   ├── toJSON.js
│       │   ├── Author.js
│       │   └── Book.js
│       └── routes/
│           ├── authors.js
│           ├── books.js
│           └── stats.js
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── styles.css
        ├── api/
        │   ├── http.js
        │   ├── authors.js
        │   └── books.js
        └── components/
            ├── StatsBar.jsx
            ├── AuthorPanel.jsx
            ├── FilterBar.jsx
            ├── BookList.jsx
            ├── BookForm.jsx
            └── Pagination.jsx
```

---

## 3. Testing Evidence (`curl --include` and `mongosh`)

### API Testing with `curl --include`

#### 1. `200` List with combined query parameters and `X-Total-Count`
Command:
```powershell
curl.exe -s --include "http://localhost:3000/api/books?genre=fiction&read=true&sort=rating&order=desc&limit=5&page=1"
```
Output:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
X-Total-Count: 2
Content-Type: application/json; charset=utf-8
Content-Length: 774
ETag: W/"306-KZyRyYNm0dxbqYGtSfq9xQnTe7E"
Date: Mon, 30 Nov 2026 20:39:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"title":"The Left Hand of Darkness","author":{"name":"Ursula K. Le Guin","born":1929,"createdAt":"2026-11-30T20:36:41.611Z","updatedAt":"2026-11-30T20:36:41.611Z","id":"6b0dde59886867034019c8d9"},"year":1969,"genre":"fiction","read":true,"rating":5,"tags":["sci-fi","hugo","winter"],"createdAt":"2026-11-30T20:36:41.625Z","updatedAt":"2026-11-30T20:36:41.625Z","id":"6b0dde59886867034019c8e0"},{"title":"Foundation","author":{"name":"Isaac Asimov","born":1920,"createdAt":"2026-11-30T20:36:41.613Z","updatedAt":"2026-11-30T20:36:41.613Z","id":"6b0dde59886867034019c8db"},"year":1951,"genre":"fiction","read":true,"rating":4,"tags":["sci-fi","empire","classic"],"createdAt":"2026-11-30T20:36:41.625Z","updatedAt":"2026-11-30T20:36:41.625Z","id":"6b0dde59886867034019c8e3"}]
```

#### 2. `200` Single book with populated author
Command:
```powershell
curl.exe -s --include "http://localhost:3000/api/books/6b0dde59886867034019c8df"
```
Output:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 396
ETag: W/"18c-S7F7yrAg6RKBZ6KkP8sxL55kPmQ"
Date: Mon, 30 Nov 2026 20:39:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"A Wizard of Earthsea","author":{"name":"Ursula K. Le Guin","born":1929,"createdAt":"2026-11-30T20:36:41.611Z","updatedAt":"2026-11-30T20:36:41.611Z","id":"6b0dde59886867034019c8d9"},"year":1968,"genre":"fantasy","read":true,"rating":5,"tags":["magic","classic","archipelago"],"createdAt":"2026-11-30T20:36:41.625Z","updatedAt":"2026-11-30T20:36:41.625Z","id":"6b0dde59886867034019c8df"}
```

#### 3. `201` Create a new book with `Location` header and normalized tags
Command:
```powershell
curl.exe -s --include -X POST "http://localhost:3000/api/books" -H "Content-Type: application/json" -d "{\"title\":\"Pale Blue Dot\",\"author\":\"6b0dde59886867034019c8da\",\"year\":1994,\"genre\":\"science\",\"read\":false,\"tags\":[\"SPACE\",\"  astronomy \"]}"
```
Output:
```http
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Location: /api/books/6b0ddee995a0846e20e709c0
Content-Type: application/json; charset=utf-8
Content-Length: 374
ETag: W/"176-ee6nwvI5r6tCdqiAnH0jPpba/Ug"
Date: Mon, 30 Nov 2026 20:39:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Pale Blue Dot","author":{"name":"Carl Sagan","born":1934,"createdAt":"2026-11-30T20:36:41.613Z","updatedAt":"2026-11-30T20:36:41.613Z","id":"6b0dde59886867034019c8da"},"year":1994,"genre":"science","read":false,"rating":null,"tags":["space","astronomy"],"createdAt":"2026-11-30T20:39:05.803Z","updatedAt":"2026-11-30T20:39:05.803Z","id":"6b0ddee995a0846e20e709c0"}
```

#### 4. `400` Validation error with `details` array
Command:
```powershell
curl.exe -s --include -X POST "http://localhost:3000/api/books" -H "Content-Type: application/json" -d "{\"title\":\"\",\"year\":500}"
```
Output:
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 116
ETag: W/"74-rxIxhSnSqSZGHOphCxtSB2nPxwk"
Date: Mon, 30 Nov 2026 20:39:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Validation failed","details":["Author is required","Book title is required","Year must be at least 1000"]}
```

#### 5. `400` Rating sent for a book that is not read
Command:
```powershell
curl.exe -s --include -X POST "http://localhost:3000/api/books" -H "Content-Type: application/json" -d "{\"title\":\"Unread Rated\",\"author\":\"6b0dde59886867034019c8da\",\"year\":2020,\"read\":false,\"rating\":4}"
```
Output:
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 84
ETag: W/"54-rfTvojZ+qRZKmTwoeGc3cQWpHpQ"
Date: Mon, 30 Nov 2026 20:39:05 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Validation failed","details":["Rating is only allowed when read is true"]}
```

#### 6. `400` Malformed ID and `404` Well-formed ID that does not exist
Command (malformed):
```powershell
curl.exe -s --include "http://localhost:3000/api/books/not-a-valid-id"
```
Output:
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 27
ETag: W/"1b-goxCJhkaRe4RNY94h7BDI5WMAnE"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid book id"}
```

Command (not found):
```powershell
curl.exe -s --include "http://localhost:3000/api/books/000000000000000000000000"
```
Output:
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

#### 7. `400` Book with an author ID that does not exist
Command:
```powershell
curl.exe -s --include -X POST "http://localhost:3000/api/books" -H "Content-Type: application/json" -d "{\"title\":\"Ghost Author Book\",\"author\":\"000000000000000000000000\",\"year\":2021}"
```
Output:
```http
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 65
ETag: W/"41-r79dySe7iCVqpV8Ok11EgH53RM0"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Validation failed","details":["Author does not exist"]}
```

#### 8. `409` Duplicate book (same title and author, case-insensitive)
Command:
```powershell
curl.exe -s --include -X POST "http://localhost:3000/api/books" -H "Content-Type: application/json" -d "{\"title\":\"pale blue dot\",\"author\":\"6b0dde59886867034019c8da\",\"year\":1994}"
```
Output:
```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 65
ETag: W/"41-ekqDV7kSdjoB6SJrN9YVFbwSX1U"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"A book with this title already exists for this author"}
```

#### 9. `409` Deleting an author who still has books
Command:
```powershell
curl.exe -s --include -X DELETE "http://localhost:3000/api/authors/6b0dde59886867034019c8da"
```
Output:
```http
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 52
ETag: W/"34-sA2rfV9J/iAqtLgMqzA+u0nAru8"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Cannot delete author with existing books"}
```

#### 10. `200` Partial update with `PATCH` and full replace with `PUT`
Command (`PATCH` setting `read: true` and `rating: 5`):
```powershell
curl.exe -s --include -X PATCH "http://localhost:3000/api/books/6b0ddee995a0846e20e709c0" -H "Content-Type: application/json" -d "{\"read\":true,\"rating\":5}"
```
Output:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 370
ETag: W/"172-rf/J/scz2YK3RYZ+q/SOftZ8h/A"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Pale Blue Dot","author":{"name":"Carl Sagan","born":1934,"createdAt":"2026-11-30T20:36:41.613Z","updatedAt":"2026-11-30T20:36:41.613Z","id":"6b0dde59886867034019c8da"},"year":1994,"genre":"science","read":true,"rating":5,"tags":["space","astronomy"],"createdAt":"2026-11-30T20:39:05.803Z","updatedAt":"2026-11-30T20:39:06.348Z","id":"6b0ddee995a0846e20e709c0"}
```

Command (`PUT` omitting `tags`, resetting it to `[]`):
```powershell
curl.exe -s --include -X PUT "http://localhost:3000/api/books/6b0ddee995a0846e20e709c0" -H "Content-Type: application/json" -d "{\"title\":\"Pale Blue Dot\",\"author\":\"6b0dde59886867034019c8da\",\"year\":1994,\"genre\":\"science\",\"read\":true,\"rating\":5}"
```
Output:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 351
ETag: W/"15f-KIAMwVv8f5ySVQjy8FWnKOuxyKw"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Pale Blue Dot","author":{"name":"Carl Sagan","born":1934,"createdAt":"2026-11-30T20:36:41.613Z","updatedAt":"2026-11-30T20:36:41.613Z","id":"6b0dde59886867034019c8da"},"year":1994,"genre":"science","read":true,"rating":5,"tags":[],"createdAt":"2026-11-30T20:39:05.803Z","updatedAt":"2026-11-30T20:39:06.391Z","id":"6b0ddee995a0846e20e709c0"}
```

#### 11. `204` Delete a book, followed by `404` when repeated
Command (first delete):
```powershell
curl.exe -s --include -X DELETE "http://localhost:3000/api/books/6b0ddee995a0846e20e709c0"
```
Output:
```http
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5
```

Command (second delete):
```powershell
curl.exe -s --include -X DELETE "http://localhost:3000/api/books/6b0ddee995a0846e20e709c0"
```
Output:
```http
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 26
ETag: W/"1a-9K7Ys+5Z9m3qczPTmMk82VGBL7g"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book not found"}
```

#### 12. `GET /api/stats` before and after deleting the added book
Command (before delete, 10 books including *Pale Blue Dot* rated 5):
```powershell
curl.exe -s --include "http://localhost:3000/api/stats"
```
Output:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 129
ETag: W/"81-7hejI+8LwfXcfqlRRgAY0MwlGPE"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":10,"read":6,"unread":4,"averageRating":4.67,"byGenre":{"fantasy":1,"fiction":4,"science":3,"history":1,"non-fiction":1}}
```

Command (after delete, back to 9 seeded books):
```powershell
curl.exe -s --include "http://localhost:3000/api/stats"
```
Output:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count,Location
Content-Type: application/json; charset=utf-8
Content-Length: 127
ETag: W/"7f-/IGD605Sk3DjawsL8lTQaNHzrXQ"
Date: Mon, 30 Nov 2026 20:39:06 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":9,"read":5,"unread":4,"averageRating":4.6,"byGenre":{"fantasy":1,"fiction":4,"science":2,"history":1,"non-fiction":1}}
```

---

### Database Inspection with `mongosh`

Command run inside the MongoDB container:
```powershell
docker compose exec mongo mongosh readinglist --quiet --eval "printjson(db.books.findOne()); printjson(db.authors.findOne()); printjson(db.books.getIndexes());"
```

#### `db.books.findOne()`
```javascript
{
  _id: ObjectId('6b0dde59886867034019c8df'),
  title: 'A Wizard of Earthsea',
  author: ObjectId('6b0dde59886867034019c8d9'),
  year: 1968,
  genre: 'fantasy',
  read: true,
  rating: 5,
  tags: [
    'magic',
    'classic',
    'archipelago'
  ],
  __v: 0,
  createdAt: ISODate('2026-11-30T20:36:41.625Z'),
  updatedAt: ISODate('2026-11-30T20:36:41.625Z')
}
```
**Explanation:** Inside MongoDB, the book document stores the BSON `_id`, Mongoose's `__v`, automatic `createdAt`/`updatedAt` timestamps, embedded `tags`, and the `author` field as an `ObjectId` reference rather than a nested author object. When the API sends JSON, our shared `toJSON` transform renames `_id` to string `id` and removes `_id` and `__v`.

#### `db.authors.findOne()`
```javascript
{
  _id: ObjectId('6b0dde59886867034019c8d9'),
  name: 'Ursula K. Le Guin',
  born: 1929,
  __v: 0,
  createdAt: ISODate('2026-11-30T20:36:41.611Z'),
  updatedAt: ISODate('2026-11-30T20:36:41.611Z')
}
```
**Explanation:** Authors are stored in their own `authors` collection with `_id`, `name`, optional `born`, `__v`, and timestamps.

#### `db.books.getIndexes()`
```javascript
[
  {
    v: 2,
    key: {
      _id: 1
    },
    name: '_id_'
  },
  {
    v: 2,
    key: {
      author: 1,
      title: 1
    },
    name: 'author_1_title_1',
    background: true,
    unique: true,
    collation: {
      locale: 'en',
      caseLevel: false,
      caseFirst: 'off',
      strength: 2,
      numericOrdering: false,
      alternate: 'non-ignorable',
      maxVariable: 'punct',
      normalization: false,
      backwards: false,
      version: '57.1'
    }
  }
]
```
**Explanation:** Besides the default `_id_` primary index, MongoDB created the compound unique index `author_1_title_1` with `{ locale: 'en', strength: 2 }` collation, which enforces case-insensitive uniqueness of `title` per `author` in the database.

---

## 4. Sorting Behavior for Unrated Books

When sorting books by `rating` (`?sort=rating&order=asc` or `?sort=rating&order=desc`), books without a rating have `rating: null` in MongoDB. In MongoDB's BSON comparison order, `null` is smaller than numbers (`1` to `5`). Because of this, unrated books (`null`) appear **first** when `order=asc` and **last** when `order=desc`.

---

## 5. Reasoning Questions

1. **Persistence:**
   When I restarted only the Node server, all books and authors stayed in the database because MongoDB runs inside its own Docker container. When I stopped and started the container again with `docker compose down` and `docker compose up -d`, the data was still there because the named volume `mongo_data` in `compose.yaml` saves `/data/db` even after the container is removed. Only `docker compose down -v` deletes the volume too, which makes the database start empty again.

2. **Unique Index Errors:**
   When I tried to add the same book twice for the same author, MongoDB threw an error with code `11000` (duplicate key error). I learned that `unique: true` is not a normal Mongoose validator; it creates a unique index inside MongoDB, so the database checks it during the write operation. In `server/src/middleware/errorHandler.js`, `handleRouteError` catches `err?.code === 11000` and returns `409 Conflict`.

3. **Update Validators:**
   Methods like `findByIdAndUpdate` skip Mongoose schema validators by default, and even with `{ runValidators: true }`, single-field updates do not have full access to the rest of the document (`this`). Because our `Book.js` schema checks `this.read === true` when validating `rating`, I used `findById` -> change fields -> `book.markModified('rating')` -> `await book.save()` in both `PATCH` and `PUT`. This way, full validation runs across all fields every time.

4. **Not Found vs. Invalid ID:**
   A badly formatted ID like `not-a-valid-id` is not a valid 24-character hex `ObjectId`, whereas `000000000000000000000000` has the right format but does not match any record in MongoDB. For a malformed ID, our routes return `400 Bad Request` (`Invalid book id` or `CastError` in `handleRouteError`). For a valid ID that does not exist, `findById` returns `null`, so the server responds with `404 Not Found`.

5. **Embedding vs. Referencing:**
   Tags are just short lowercase strings (maximum 5 per book) that belong only to one book, so storing them directly inside the `Book` document keeps things simple and fast. Authors have their own fields (`name` and `born`) and can have many books, so referencing `Author` by `ObjectId` avoids copying the same author data into every book. If tags later needed extra fields like descriptions or colors, I would create a separate `Tag` collection and reference it by `ObjectId` instead.

6. **Referential Integrity and `populate`:**
   MongoDB does not stop you from deleting a document that another collection points to, so if an author were deleted while books still referenced their `ObjectId`, `.populate('author')` would return `author: null` for those books. To prevent this, `DELETE /api/authors/:id` checks `Book.countDocuments({ author: author._id })` first and returns `409 Conflict` if any books exist. Also, when `.populate('author')` runs on 10 books, Mongoose does not send 10 separate queries; it collects the unique author IDs and makes one `$in` query, so it only runs **2 queries total** (1 for books, 1 for authors).

7. **Secrets and Configuration:**
   `MONGODB_URI`, `PORT`, and `CLIENT_ORIGIN` are kept in `server/.env` and loaded with Node's `--env-file=.env` flag, with local defaults in `db.js`, `app.js`, and `index.js`. Only `server/.env.example` with placeholder values is committed to Git, while `.env` is ignored by `.gitignore` so real passwords or URLs are never pushed. Another student or hosting service can set their own `MONGODB_URI` or `PORT` in `.env` without changing any source code.

---

## 6. Self-Study Notes

- **Case-insensitive unique index with collation:** I learned that adding `{ collation: { locale: 'en', strength: 2 } }` to `bookSchema.index({ author: 1, title: 1 }, { unique: true, ... })` lets MongoDB treat `"Pale Blue Dot"` and `"pale blue dot"` as the same title for an author directly in the database.
- **Handling a stopped database at startup:** When I accidentally ran `npm run seed` and `npm run dev` before starting Docker Desktop, `connectDB()` in `server/src/db.js` waited only `serverSelectionTimeoutMS: 5000`, printed `connect ECONNREFUSED 127.0.0.1:27017`, and exited with code `1` before calling `app.listen()`. Seeing that fail fast showed me why checking the DB connection before starting the server is so useful.
- **Running query and count together with `Promise.all`:** In `GET /api/books`, I used `Promise.all` to run the paginated `Book.find(...)` query and `Book.countDocuments(filter)` at the same time, and exposed `X-Total-Count` and `Location` in `cors()` so the React client can read them.
- **Escaping special characters in search (`q`):** Escaping special regex characters before creating `{ $regex: ..., $options: 'i' }` prevents punctuation like `.` or `(` in a book title search from breaking the query.

---

## 7. Challenges Faced

- **Mongoose `max` validator bug with a function:** At first I wrote `max: [() => new Date().getFullYear(), ...]` in `Author.js` and `Book.js`, and `npm run seed` failed with `Born year cannot be in the future`. I learned that Mongoose's built-in `max` expects a plain number (`new Date().getFullYear()`), not a function, and changing that fixed the seed script right away.
- **Validating `read` and `rating` together on `PATCH`:** When changing `read` back to `false` on a book that already had a rating, Mongoose did not always re-check `rating` unless `book.markModified('rating')` was called. Loading the book first and calling `markModified('rating')` before `save()` solved this.
- **Pagination after deleting the last book on a page:** When I deleted the only book left on page 2, staying on page 2 showed an empty list even though page 1 still had books. In `client/src/App.jsx`, checking `books.length === 1 && filters.page > 1` moves back to the previous page automatically.
