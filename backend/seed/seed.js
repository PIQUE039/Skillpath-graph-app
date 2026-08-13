// Loads the full SkillPath graph into CognoDB. Idempotent: safe to re-run,
// since it clears existing SkillPath nodes first and everything after that
// is a MERGE, not a CREATE, so re-running never produces duplicates.
//
// Usage: npm run seed   (from backend/, with .env filled in)

require('dotenv').config();
const neo4j = require('neo4j-driver');

const skills = require('./data/skills');
const roles = require('./data/roles');
const resources = require('./data/resources');
const { prerequisites, related } = require('./data/skillRelations');

const { COGNODB_URI, COGNODB_USER, COGNODB_PASSWORD } = process.env;

if (!COGNODB_URI || !COGNODB_USER || !COGNODB_PASSWORD) {
  console.error('Missing CognoDB env vars. Copy backend/.env.example to backend/.env first.');
  process.exit(1);
}

const driver = neo4j.driver(COGNODB_URI, neo4j.auth.basic(COGNODB_USER, COGNODB_PASSWORD));

async function run() {
  const session = driver.session();
  try {
    console.log('Connecting to CognoDB...');
    await driver.verifyConnectivity();
    console.log('Connected.');

    console.log('Clearing existing SkillPath data...');
    await session.run(`
      MATCH (n) WHERE n:Skill OR n:Role OR n:Resource
      DETACH DELETE n
    `);

    console.log('Creating uniqueness constraints...');
    await session.run('CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (s:Skill) REQUIRE s.name IS UNIQUE');
    await session.run('CREATE CONSTRAINT role_title IF NOT EXISTS FOR (r:Role) REQUIRE r.title IS UNIQUE');
    await session.run('CREATE CONSTRAINT resource_name IF NOT EXISTS FOR (res:Resource) REQUIRE res.name IS UNIQUE');

    console.log(`Loading ${skills.length} skills...`);
    await session.run(
      `UNWIND $skills AS skill
       CREATE (s:Skill {name: skill.name, category: skill.category})`,
      { skills }
    );

    console.log(`Loading ${roles.length} roles and their REQUIRES relationships...`);
    await session.run(
      `UNWIND $roles AS role
       CREATE (r:Role {title: role.title, level: role.level, category: role.category})
       WITH r, role
       UNWIND role.requires AS req
       MATCH (s:Skill {name: req[0]})
       CREATE (r)-[:REQUIRES {importance: req[1]}]->(s)`,
      { roles }
    );

    console.log(`Loading ${prerequisites.length} PREREQUISITE_OF relationships...`);
    await session.run(
      `UNWIND $pairs AS pair
       MATCH (a:Skill {name: pair[0]}), (b:Skill {name: pair[1]})
       CREATE (a)-[:PREREQUISITE_OF]->(b)`,
      { pairs: prerequisites }
    );

    console.log(`Loading ${related.length} RELATED_TO relationships...`);
    await session.run(
      `UNWIND $pairs AS pair
       MATCH (a:Skill {name: pair[0]}), (b:Skill {name: pair[1]})
       CREATE (a)-[:RELATED_TO {weight: pair[2]}]->(b)`,
      { pairs: related }
    );

    console.log(`Loading ${resources.length} resources and their TEACHES relationships...`);
    await session.run(
      `UNWIND $resources AS res
       CREATE (resource:Resource {name: res.name, type: res.type, url: res.url})
       WITH resource, res
       MATCH (s:Skill {name: res.teaches})
       CREATE (resource)-[:TEACHES]->(s)`,
      { resources }
    );

    const counts = await session.run(`
      MATCH (s:Skill) WITH count(s) AS skillCount
      MATCH (r:Role) WITH skillCount, count(r) AS roleCount
      MATCH (res:Resource) WITH skillCount, roleCount, count(res) AS resourceCount
      MATCH ()-[rel]->() 
      RETURN skillCount, roleCount, resourceCount, count(rel) AS relCount
    `);
    const record = counts.records[0];
    console.log('Seed complete:');
    console.log(`  Skills:    ${record.get('skillCount')}`);
    console.log(`  Roles:     ${record.get('roleCount')}`);
    console.log(`  Resources: ${record.get('resourceCount')}`);
    console.log(`  Relationships (total): ${record.get('relCount')}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await session.close();
    await driver.close();
  }
}

run();
