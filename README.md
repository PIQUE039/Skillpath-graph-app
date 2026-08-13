# SkillPath — Career Skill-Gap Navigator

A small full-stack application, backed by [CognoDB](https://console.cognodb.com), that helps someone figure out
the shortest path of skills between what they already know and a job role they want, and which roles are
already within reach.

Built for the Wexa AI CognoDB take-home assignment.

- [Why a graph database?](#why-a-graph-database)
- [Data model](#data-model)
- [Setup](#setup)
- [Running the app](#running-the-app)
- [The main queries, explained](#the-main-queries-explained)
- [Project structure](#project-structure)
- [Screenshots](#screenshots)
- [Demo](#demo)

## The use case

A job seeker knows some skills and wants a target role. Two questions matter:

1. **What is the shortest chain of skills** connecting something I already know to something the role needs,
   and where can I learn it?
2. **Which roles am I already close to**, ranked by how many skills separate me from being qualified?

Job boards answer neither question well, because they store requirements as flat text per posting. Answering
either one well requires walking a network of relationships between skills, not filtering rows in a table.

## Why a graph database

The core data here is inherently a graph: skills relate to other skills (some are prerequisites of others, some
are simply related), roles require sets of skills with varying importance, and resources teach specific skills.

The two product questions above map directly onto two graph operations that are native to Cypher and awkward in SQL:

- **Shortest path** between a skill node and a target skill, through a chain of `RELATED_TO` / `PREREQUISITE_OF`
  relationships of *unknown, variable length*. In Cypher this is `shortestPath((a)-[:REL*..6]-(b))`, one clause.
  In SQL, walking a variable-depth chain over a self-referential table needs a recursive CTE, and the
  recursion depth, cycle handling, and path reconstruction all have to be written by hand.
- **Multi-hop fan-out and aggregation**: for every role, find which of its required skills the user does not
  have, then filter and rank roles by that gap count. This touches two relationship types across three node
  types in one traversal. The equivalent SQL is several joins plus a `GROUP BY` and a `HAVING`, and gets worse
  as more relationship types are added (e.g. once "related skills partially count" enters the picture).

Neither operation is impossible in a relational schema. Both are native, readable, and fast to change in a
graph one, which is the actual argument for choosing CognoDB here rather than a schema requirement bolted on
after the fact.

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
| `(:Skill)-[:PREREQUISITE_OF]->(:Skill)`| directed    | "learn the source before the target"        |
| `(:Skill)-[:RELATED_TO {weight}]-(:Skill)` | undirected (modeled as directed, traversed both ways) | co-occurrence strength, used for path tie-breaking |
| `(:Role)-[:REQUIRES {importance}]->(:Skill)` | directed | `importance` is `"high"` or `"medium"` |
| `(:Resource)-[:TEACHES]->(:Skill)`     | directed    | powers the resource links in the UI          |

**Seed scale** (`backend/seed/`): 63 skills, 20 roles, 42 resources, 47 prerequisite edges, 30 related edges,
comfortably inside the CognoDB free-tier (c0) limits. All seed data is a curated, realistic set (skill
categories matching how job postings and the Stack Overflow Developer Survey group skills; resource links are
real official docs and courses), not synthetic filler.

## Setup

### 1. Create your CognoDB Cloud instance

1. Sign up at [console.cognodb.com/signup](https://console.cognodb.com/signup) (free tier, no card required).
2. From the console, create a free (`c0`) instance and pick a region. It provisions in under a minute.
3. Copy the connection URI (`bolt+s://<instance-id>.databases.cognodb.cloud`) and the generated password for
   user `cognodb`. **The password is shown once** — save it now.

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
# edit .env and paste in your COGNODB_URI and COGNODB_PASSWORD
npm install
```

### 3. Seed the database

```bash
npm run seed
```

This clears any existing SkillPath nodes (safe to re-run), creates uniqueness constraints, then loads all
skills, roles, resources, and relationships via parameterized `UNWIND` writes. It prints a final count of
everything it created — check that against the numbers in [Seed scale](#data-model) above to confirm the load
was clean before moving on.

### 4. Configure the frontend

```bash
cd ../frontend
cp .env.example .env
npm install
```

## Running the app

```bash
# terminal 1
cd backend && npm start        # http://localhost:4000

# terminal 2
cd frontend && npm run dev     # http://localhost:5173
```

Open `http://localhost:5173`. The pill in the top right calls `GET /api/health` and turns red with a plain
explanation if CognoDB is unreachable, rather than the app silently failing.

## The main queries, explained

Full queries live in `backend/src/queries/cypher.js`; every one is parameterized.

**`SKILL_GAP_PATH`** — given a target role and the user's current skills, finds every skill the role requires
that the user does not have, and for each one, the shortest relationship path from *any* skill the user already
has. Returns the path itself so the UI can render it as a trail, not just a distance number.

**`ROLES_WITHIN_GAP`** — for every role, computes which of its required skills the user is missing, then keeps
only roles where that count is within the user's chosen threshold. Powers the "roles you're already close to"
view, ranked by gap size ascending.

**`SKILL_NEIGHBORHOOD`** — one skill's local neighborhood: what it's a prerequisite for, what its prerequisites
are, what's related to it, which roles need it, and what resources teach it. Powers the interactive graph view.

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

_Add screenshots here after running the app against your seeded CognoDB instance:_

- Skill Gap Search, showing a path result
- Role Explorer, showing reachable roles
- Skill Graph view, showing a skill's neighborhood

## Demo

- Hosted app: _add your deployed URL here_
- Screen recording: _add your recording link here_
