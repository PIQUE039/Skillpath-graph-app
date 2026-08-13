module.exports = {
  LIST_SKILLS: `
    MATCH (s:Skill)
    RETURN s.name AS name, s.category AS category
    ORDER BY s.name
  `,

  LIST_ROLES: `
    MATCH (r:Role)
    RETURN r.title AS title, r.level AS level, r.category AS category
    ORDER BY r.title
  `,

  SKILL_GAP_PATH: `
    MATCH (target:Role {title: $targetRole})
    MATCH (target)-[:REQUIRES]->(needed:Skill)
    WHERE NOT needed.name IN $currentSkills
    UNWIND $currentSkills AS haveSkillName
    MATCH (have:Skill {name: haveSkillName})
    MATCH p = shortestPath(
      (have)-[:RELATED_TO|PREREQUISITE_OF*..6]-(needed)
    )
    WITH needed, p, length(p) AS hops
    ORDER BY hops ASC
    WITH needed, collect(p)[0] AS bestPath, min(hops) AS shortestHops
    RETURN needed.name AS missingSkill,
           shortestHops,
           [n IN nodes(bestPath) | n.name] AS pathSkillNames
    ORDER BY shortestHops ASC
  `,

  ROLES_WITHIN_GAP: `
    MATCH (r:Role)-[:REQUIRES]->(need:Skill)
    WITH r, collect(need.name) AS requiredSkills
    WITH r, requiredSkills,
         [s IN requiredSkills WHERE NOT s IN $currentSkills] AS missing
    WHERE size(missing) <= $maxGaps
    RETURN r.title AS title, r.level AS level, r.category AS category,
           size(missing) AS gapCount, missing AS missingSkills
    ORDER BY gapCount ASC, r.title ASC
  `,

  SKILL_NEIGHBORHOOD: `
    MATCH (s:Skill {name: $skillName})
    OPTIONAL MATCH (s)-[:RELATED_TO]-(related:Skill)
    OPTIONAL MATCH (s)-[:PREREQUISITE_OF]->(unlocks:Skill)
    OPTIONAL MATCH (prereq:Skill)-[:PREREQUISITE_OF]->(s)
    OPTIONAL MATCH (role:Role)-[:REQUIRES]->(s)
    OPTIONAL MATCH (resource:Resource)-[:TEACHES]->(s)
    RETURN s.name AS skill,
           collect(DISTINCT related.name) AS relatedSkills,
           collect(DISTINCT unlocks.name) AS unlocksSkills,
           collect(DISTINCT prereq.name) AS prerequisiteSkills,
           collect(DISTINCT role.title) AS requiredByRoles,
           collect(DISTINCT {name: resource.name, url: resource.url, type: resource.type}) AS resources
  `,

  RESOURCES_FOR_SKILL: `
    MATCH (res:Resource)-[:TEACHES]->(s:Skill {name: $skillName})
    RETURN res.name AS name, res.type AS type, res.url AS url
  `
};
