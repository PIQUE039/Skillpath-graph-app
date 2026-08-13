const express = require('express');
const { runQuery } = require('../db');
const queries = require('../queries/cypher');
const { toNumber } = require('../utils');

const router = express.Router();

router.get('/roles', async (req, res, next) => {
  try {
    const records = await runQuery(queries.LIST_ROLES);
    const roles = records.map((r) => ({
      title: r.get('title'),
      level: r.get('level'),
      category: r.get('category')
    }));
    res.json({ roles });
  } catch (err) {
    next(err);
  }
});

router.post('/skill-gap', async (req, res, next) => {
  const { currentSkills, targetRole } = req.body;

  if (!Array.isArray(currentSkills) || currentSkills.length === 0 || !targetRole) {
    return res.status(400).json({
      error: 'Provide currentSkills (non-empty array) and targetRole (string).'
    });
  }

  try {
    const records = await runQuery(queries.SKILL_GAP_PATH, {
      currentSkills,
      targetRole
    });

    const gaps = await Promise.all(
      records.map(async (r) => {
        const missingSkill = r.get('missingSkill');
        const resourceRecords = await runQuery(queries.RESOURCES_FOR_SKILL, {
          skillName: missingSkill
        });
        return {
          missingSkill,
          hops: toNumber(r.get('shortestHops')),
          path: r.get('pathSkillNames'),
          resources: resourceRecords.map((rr) => ({
            name: rr.get('name'),
            type: rr.get('type'),
            url: rr.get('url')
          }))
        };
      })
    );

    res.json({ targetRole, currentSkills, gaps });
  } catch (err) {
    next(err);
  }
});

router.post('/role-explorer', async (req, res, next) => {
  const { currentSkills, maxGaps } = req.body;

  if (!Array.isArray(currentSkills) || currentSkills.length === 0) {
    return res.status(400).json({ error: 'Provide currentSkills as a non-empty array.' });
  }

  try {
    const records = await runQuery(queries.ROLES_WITHIN_GAP, {
      currentSkills,
      maxGaps: typeof maxGaps === 'number' ? maxGaps : 2
    });

    const roles = records.map((r) => ({
      title: r.get('title'),
      level: r.get('level'),
      category: r.get('category'),
      gapCount: toNumber(r.get('gapCount')),
      missingSkills: r.get('missingSkills')
    }));

    res.json({ currentSkills, roles });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
