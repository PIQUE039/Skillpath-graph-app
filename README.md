# SkillPath — Career Skill-Gap Navigator

A fullstack app, backed by [CognoDB](https://console.cognodb.com), that answers two questions for a job
seeker: what's the shortest chain of skills between what I know and a role I want, and which roles am I
already close to qualifying for?

Built for the Wexa AI CognoDB take home assignment.

- [The use case](#the-use-case)
- [Why a graph database?](#why-a-graph-database)
- [Data model](#data-model)
- [Setup](#setup)
- [Running the app](#running-the-app)
- [The main queries](#the-main-queries)
- [Project structure](#project-structure)
- [Screenshots](#screenshots)
- [Demo](#demo)

## The use case

Job boards store requirements as flat text per posting, so they can't really answer either of the above
they're built for keyword filtering, not for reasoning about how skills connect to each other. I picked this
because it's a problem I've actually run into: it's easy to know you're "missing some skills" for a role and
much harder to know which ones, in what order, and what's the fastest way there.

## Why a graph database

Skills relate to other skills (some are prerequisites, some are just related), roles need sets of skills with
varying importance, and resources teach specific skills. That's a graph by nature, not by choice of tooling.

Two operations this app needs map onto things Cypher does natively and SQL does not:

- **Shortest path** between a skill and a target skill, through a chain of relationships of unknown length.
  Cypher does this in one clause `shortestPath(...)`. In SQL, walking a variable depth chain over a
  self referential table means a recursive CTE, and you're on your own for recursion depth, cycles, and
  reconstructing the path.
- **Multi-hop fan-out**: for every role, find which required skills a user doesn't have, then rank roles by
  gap count. That's two relationship types across three node types in one traversal several joins plus a
  GROUP BY/HAVING in SQL, and it gets worse the moment "related skills partially count toward the gap" enters
  the picture, which I considered adding and decided against for scope reasons.

Neither is impossible relationally. Both are just more natural to express and change in a graph model, which
is the actual reason CognoDB is the data layer here rather than a schema requirement bolted on afterward.

## Data model

```mermaid
graph LR
    S1((Skill)) -->|PREREQUISITE_OF| S2((Skill))
    S1 ---|RELATED_TO| S3((Skill))
    R((Role)) -->|REQUIRES importance| S1
    Res((Resource)) -->|TEACHES| S1
```

**Nodes**

| Label      | Properties                          |
|------------|--------------------------------------|
| `Skill`    | `name` (unique), `category`          |
| `Role`     | `title` (unique), `level`, `category`|
| `Resource` | `name` (unique), `type`, `url`       |

**Relationships**

| Relationship                          | Direction   | Notes                                      |
|----------------------------------------|-------------|---------------------------------------------|
| `(:Skill)-[:PREREQUISITE_OF]->(:Skill)`| directed    | learn the source before the target        |
| `(:Skill)-[:RELATED_TO {weight}]-(:Skill)` | undirected (modeled as directed, traversed both ways) | co-occurrence strength, used for path tie-breaking |
| `(:Role)-[:REQUIRES {importance}]->(:Skill)` | directed | importance is "high" or "medium" |
| `(:Resource)-[:TEACHES]->(:Skill)`     | directed    | powers the resource links in the UI          |

**Seed scale** (`backend/seed/`): 63 skills, 20 roles, 42 resources, 47 prerequisite edges, 30 related edges
comfortably inside the CognoDB free tier (c0) limits. Skill categories follow how job postings and the Stack
Overflow Developer Survey group them; resource links point to real docs and courses rather than placeholders.

## Setup

### 1. Create your CognoDB Cloud instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) free tier, no card required.
2. From the console, create a free (`c0`) instance and pick a region. Provisions in under a minute.
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and the generated password for
   user `cognodb`. The password is shown once save it immediately.

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
```

Edit `.env` and paste in your `COGNODB_URI` and `COGNODB_PASSWORD`.

### 3. Seed the database

```bash
npm run seed
```

Clears any existing SkillPath nodes (safe to re-run), sets up uniqueness constraints, then loads everything.
Prints a final count when done check it against the numbers above to confirm the load was clean before
moving on.

### 4. Configure the frontend

```bash
cd ../frontend
cp .env.example .env
npm install
```

## Running the app

```bash
cd backend && npm start        # http://localhost:4000
```

```bash
cd frontend && npm run dev     # http://localhost:5173
```

Open `http://localhost:5173`. The pill in the top right calls `GET /api/health` and turns red with a plain
explanation if CognoDB is unreachable, instead of the app just failing silently.

## The main queries

Full queries live in `backend/src/queries/cypher.js`, all parameterized through the driver no string
concatenation into Cypher anywhere.

**`SKILL_GAP_PATH`** - given a target role and the user's current skills, finds every skill the role requires
that the user doesn't have, and for each one, the shortest relationship path from any skill the user already
has. Returns the path itself so the UI can render it as a trail, not just a distance number.

**`ROLES_WITHIN_GAP`** - for every role, computes which required skills the user is missing, then keeps roles
where that count is within a chosen threshold. Powers the "roles you're already close to" view, ranked by gap
size ascending.

**`SKILL_NEIGHBORHOOD`** - one skill's local neighborhood: what it's a prerequisite for, its own prerequisites,
related skills, which roles need it, and what resources teach it. Powers the interactive graph view.

## Project structure

```
skillpath/
├── backend/
│   ├── src/
│   │   ├── server.js          Express app, health check, error handling
│   │   ├── db.js              CognoDB driver, connectivity check
│   │   ├── queries/cypher.js  All Cypher, centralized and parameterized
│   │   ├── routes/            skills.js, roles.js
│   │   └── utils.js
│   └── seed/
│       ├── seed.js            Idempotent load script
│       └── data/               skills.js, roles.js, resources.js, skillRelations.js
└── frontend/
    └── src/
        ├── App.jsx             Tabs, health pill
        ├── api/client.js       fetch wrapper, normalized errors
        └── components/         SkillGapSearch, RoleExplorer, SkillGraphView, shared state blocks
```

## Screenshots

![alt text](HomePage.png)
![alt text](Task1-SkillGapSearch.png)
![alt text](Task2-RoleExplorer.png)
![alt text](Task3-SkillGraph.png)

- Skill Gap Search, showing a path result
- Role Explorer, showing reachable roles
- Skill Graph view, showing a skill's neighborhood

## Demo

- Hosted app: https://skillpath-graph-app.vercel.app
- Screen recording: https://drive.google.com/file/d/1uRNIBX3IavO3rmeVNthEkbJr1M5W_SRJ/view?usp=sharing
